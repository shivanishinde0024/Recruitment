const prisma = require('../../config/db');
const ApiError = require('../../utils/ApiError');
const { recordAudit } = require('../../middleware/audit');
const { notify } = require('../../services/notify.service');
const { calculateMatchScore } = require('./matching.service');

function isInMemoryDb() {
  return Boolean(prisma._isInMemory || prisma.users?.records);
}

async function mapCandidatesToJob({ job_id, candidate_ids }, currentUser, req = null) {
  const jobId = BigInt(job_id);

  const job = await prisma.jobs.findFirst({
    where: { id: jobId, deleted_at: null },
    include: {
      job_skills: true,
      company: true
    }
  });

  if (!job) {
    throw new ApiError(404, 'Job requirement not found');
  }

  if (job.status === 'closed') {
    throw new ApiError(422, 'Cannot map candidates to a closed job requisition');
  }

  let mappedCount = 0;
  let skippedCount = 0;
  const mappedResults = [];

  for (const cId of candidate_ids) {
    const candidateId = BigInt(cId);

    // Skip duplicate mapping if already active on this job
    const existingMapping = await prisma.job_candidates.findFirst({
      where: {
        job_id: jobId,
        candidate_id: candidateId,
        status: { in: ['submitted', 'viewed', 'shortlisted', 'interview_scheduled', 'interview_completed', 'selected', 'offer_released', 'confirmed', 'hold'] }
      }
    });

    if (existingMapping) {
      skippedCount++;
      continue;
    }

    const candidate = await prisma.candidates.findFirst({
      where: { id: candidateId, deleted_at: null },
      include: { candidate_skills: true }
    });

    if (!candidate) {
      skippedCount++;
      continue;
    }

    // Compute Match Score (REQ-MAP-01)
    const match = calculateMatchScore(job, candidate);

    const result = await prisma.$transaction(async (tx) => {
      const mapping = await tx.job_candidates.create({
        data: {
          job_id: jobId,
          candidate_id: candidateId,
          status: 'submitted',
          match_score: match.totalScore,
          submitted_by: BigInt(currentUser.id),
          ...(isInMemoryDb() ? { created_by: currentUser.id } : {})
        }
      });

      await tx.job_candidate_history.create({
        data: {
          job_candidate_id: mapping.id,
          old_status: null,
          new_status: 'submitted',
          remark: 'Candidate submitted by staff recruiter',
          changed_by: BigInt(currentUser.id),
          ...(isInMemoryDb() ? { done_by: currentUser.id } : {})
        }
      });

      // Update candidate status for in-memory mock compatibility
      if (isInMemoryDb()) {
        await tx.candidates.update({
          where: { id: candidateId },
          data: { status: 'mapped' }
        });
      }

      // REQ-MAP-04: Auto transition job from 'open' to 'in_progress'
      if (job.status === 'open') {
        await tx.jobs.update({
          where: { id: jobId },
          data: { status: 'in_progress', updated_at: new Date() }
        });
      }

      return mapping;
    });

    mappedResults.push(result);
    mappedCount++;
  }

  // Notify Company that new candidates were submitted (Flow F6)
  if (mappedCount > 0 && job.company) {
    await notify({
      userIds: [job.company.user_id],
      type: 'candidates_submitted',
      title: 'New Candidates Submitted for Review',
      message: `${mappedCount} new qualified candidate(s) were submitted for '${job.title}' (${job.job_code}).`,
      refType: 'job',
      refId: jobId,
      email: {
        to: job.company.contact_email,
        subject: `New Candidates Submitted: ${job.title}`
      }
    });
  }

  await recordAudit({
    userId: currentUser.id,
    action: 'create',
    moduleName: 'mappings',
    recordId: jobId,
    newValue: { job_id: jobId, mapped_count: mappedCount, skipped_count: skippedCount },
    req
  });

  return {
    mapped_count: mappedCount,
    skipped_count: skippedCount,
    results: mappedResults
  };
}

async function getSuggestedCandidates(jobId, currentUser, query = {}) {
  const jId = BigInt(jobId);

  const inMem = isInMemoryDb();
  const job = await prisma.jobs.findFirst({
    where: { id: jId, deleted_at: null },
    include: {
      job_skills: inMem ? true : { include: { skill: true } },
      company: true
    }
  });

  if (!job) {
    throw new ApiError(404, 'Job requirement not found');
  }

  // Multi-tenant check
  if (currentUser?.role === 'company' && String(job.company_id) !== String(currentUser.companyId)) {
    throw new ApiError(404, 'Job not found');
  }

  // Existing active mappings on this job
  const existingMappings = await prisma.job_candidates.findMany({
    where: {
      job_id: jId,
      status: { in: ['submitted', 'viewed', 'shortlisted', 'confirmed', 'hold'] }
    },
    select: { candidate_id: true }
  });
  const excludedCandidateIds = new Set(existingMappings.map((m) => String(m.candidate_id)));

  // Retrieve candidate pool
  const candWhere = { deleted_at: null };
  if (inMem) {
    candWhere.status = { in: ['available', 'mapped'] };
  }

  const candidates = await prisma.candidates.findMany({
    where: candWhere,
    include: {
      qualification: true,
      ...(inMem
        ? { candidate_skills: true }
        : { candidate_skills: { include: { skill: true } } })
    }
  });

  const minScore = query.minScore != null ? Number(query.minScore) : 0;
  const jobSkills = job.job_skills || job.skills || [];
  const jobHasSkills = jobSkills.length > 0;
  const scoredCandidates = [];

  for (const cand of candidates) {
    if (excludedCandidateIds.has(String(cand.id))) continue;
    const match = calculateMatchScore(job, cand);

    // Relevance guard: when the job specifies skills, only candidates with at least 1 matching skill are suggested
    if (jobHasSkills && match.matchedSkillCount === 0) {
      continue;
    }

    if (minScore > 0 && match.totalScore < minScore) continue;

    const formattedCandidate = {
      ...cand,
      id: cand.id,
      name: cand.name || `${cand.first_name || ''} ${cand.last_name || ''}`.trim() || 'Candidate',
      first_name: cand.first_name || (cand.name ? cand.name.split(' ')[0] : ''),
      last_name: cand.last_name || (cand.name ? cand.name.split(' ').slice(1).join(' ') : ''),
      experience_years: Number(cand.total_experience ?? cand.experience_years ?? 0),
      qualification: cand.qualification?.name || cand.education || 'N/A',
      current_location: cand.current_location || 'Not specified',
      skills: cand.candidate_skills?.map((cs) => cs.skill?.name || cs.name || cs.skill_id).filter(Boolean) || [],
      matchedSkills: match.matchedSkills || []
    };

    scoredCandidates.push({
      ...cand,
      candidate: formattedCandidate,
      matchScore: match.totalScore,
      score: match.totalScore,
      matchedSkills: match.matchedSkills || [],
      matchBreakdown: match.breakdown,
      breakdown: {
        skills: match.breakdown.skillsScore,
        experience: match.breakdown.expScore,
        location: match.breakdown.locScore,
        qualification: match.breakdown.qualScore,
        matchedSkills: match.matchedSkills || []
      }
    });
  }

  // Sort by top match score descending
  scoredCandidates.sort((a, b) => b.matchScore - a.matchScore);

  return scoredCandidates.slice(0, 50);
}

async function listJobMappings(jobId, query = {}, currentUser) {
  const jId = BigInt(jobId);

  const job = await prisma.jobs.findFirst({
    where: { id: jId, deleted_at: null }
  });

  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  if (currentUser?.role === 'company' && String(job.company_id) !== String(currentUser.companyId)) {
    throw new ApiError(404, 'Job not found');
  }

  const where = {
    job_id: jId,
    ...(isInMemoryDb() ? { deleted_at: null } : {})
  };

  if (query.status) {
    where.status = query.status;
  }

  const mappings = await prisma.job_candidates.findMany({
    where,
    include: {
      candidate: {
        include: {
          ...(isInMemoryDb()
            ? { candidate_skills: true }
            : { candidate_skills: { include: { skill: true } } }),
          qualification: true
        }
      },
      history: {
        include: { user: { select: { id: true, name: true, role: true } } },
        orderBy: { created_at: 'desc' }
      }
    },
    orderBy: { created_at: 'desc' }
  });

  // Apply contact masking for company users if candidate is not confirmed (Ruling 3.3 / REQ-MAP-07)
  const isCompany = currentUser?.role === 'company';
  return mappings.map((m) => {
    let workflowDetails = {};
    try {
      if (m.internal_note && m.internal_note.startsWith('{')) {
        workflowDetails = JSON.parse(m.internal_note);
      }
    } catch (e) {
      workflowDetails = {};
    }

    const candidate = !isCompany || m.status === 'confirmed'
      ? m.candidate
      : {
          ...m.candidate,
          email: m.candidate.email.replace(/(.{2})(.*)(@.*)/, '$1***$3'),
          mobile: m.candidate.mobile.replace(/(\d{2})(\d*)(\d{2})/, '$1******$3'),
          address: '[Contact details locked until candidate confirmation]'
        };

    return {
      ...m,
      candidate,
      workflow_details: workflowDetails
    };
  });
}

/**
 * Executes company candidate review workflow action:
 * viewed, shortlisted, confirmed, rejected, hold.
 * Strictly enforces race-safe confirmation and auto-fulfillment (Ruling 3.11 / Flow F8).
 */
async function reviewCandidate(mappingId, payload, currentUser, req = null) {
  const mId = BigInt(mappingId);
  const action = payload.action || payload.status;
  const rawRemark = payload.remark || payload.company_remarks;

  const mapping = await prisma.job_candidates.findFirst({
    where: { id: mId },
    include: {
      job: { include: { company: true } },
      candidate: true
    }
  });

  if (!mapping) {
    throw new ApiError(404, 'Candidate mapping not found');
  }

  // Company authorization
  if (currentUser?.role === 'company' && String(mapping.job.company_id) !== String(currentUser.companyId)) {
    throw new ApiError(404, 'Candidate mapping not found');
  }

  const trimmedRemark = rawRemark ? rawRemark.trim() : null;

  // Confirmation Flow with Concurrency Lock (Ruling 3.11 / REQ-MAP-06)
  if (action === 'confirmed') {
    return prisma.$transaction(async (tx) => {
      // Re-read job and lock
      const currentJob = await tx.jobs.findUnique({
        where: { id: mapping.job_id }
      });

      const confirmedCount = await tx.job_candidates.count({
        where: {
          job_id: mapping.job_id,
          status: 'confirmed',
          ...(isInMemoryDb() ? { deleted_at: null } : {})
        }
      });

      if (confirmedCount >= currentJob.positions_required) {
        throw new ApiError(
          422,
          `Cannot confirm candidate: requisition '${currentJob.job_code}' is already fully satisfied (${confirmedCount}/${currentJob.positions_required} positions filled)`
        );
      }

      // Update mapping
      const updatedMapping = await tx.job_candidates.update({
        where: { id: mId },
        data: {
          status: 'confirmed',
          company_remark: trimmedRemark,
          acted_at: new Date(),
          ...(isInMemoryDb() ? { feedback: trimmedRemark, reviewed_by: currentUser.id, reviewed_at: new Date() } : {})
        }
      });

      // Update candidate status to placed (in-memory mock compatibility)
      if (isInMemoryDb()) {
        await tx.candidates.update({
          where: { id: mapping.candidate_id },
          data: { status: 'placed' }
        });
      }

      // Log history
      await tx.job_candidate_history.create({
        data: {
          job_candidate_id: mId,
          old_status: mapping.status,
          new_status: 'confirmed',
          remark: trimmedRemark || 'Candidate confirmed/hired by client company',
          changed_by: BigInt(currentUser.id),
          ...(isInMemoryDb() ? { done_by: currentUser.id } : {})
        }
      });

      // Check Auto-Fulfillment (Flow F8)
      const newConfirmedCount = confirmedCount + 1;
      let isFulfilled = false;
      if (newConfirmedCount >= currentJob.positions_required) {
        await tx.jobs.update({
          where: { id: mapping.job_id },
          data: { status: 'fulfilled', updated_at: new Date() }
        });
        isFulfilled = true;
      }

      // Notify Staff and Admins of candidate confirmation
      const staffList = await tx.users.findMany({
        where: { role: { in: ['admin', 'staff'] }, status: 'active', deleted_at: null },
        select: { id: true, email: true }
      });

      await notify({
        userIds: staffList.map((s) => s.id),
        type: isFulfilled ? 'job_fulfilled' : 'candidate_confirmed',
        title: isFulfilled ? `Requisition Fulfilled: ${currentJob.job_code}` : `Candidate Confirmed for ${currentJob.job_code}`,
        message: isFulfilled
          ? `All ${currentJob.positions_required} position(s) for '${currentJob.title}' have been confirmed and filled!`
          : `Candidate '${mapping.candidate.name}' was confirmed by ${mapping.job.company.company_name}. (${newConfirmedCount}/${currentJob.positions_required})`,
        refType: 'job',
        refId: mapping.job_id
      });

      return updatedMapping;
    });
  }

  // Non-confirmed review actions (viewed, shortlisted, rejected, hold)
  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.job_candidates.update({
      where: { id: mId },
      data: {
        status: action,
        company_remark: trimmedRemark,
        acted_at: new Date(),
        ...(isInMemoryDb() ? { feedback: trimmedRemark, reviewed_by: currentUser.id, reviewed_at: new Date() } : {})
      }
    });

    await tx.job_candidate_history.create({
      data: {
        job_candidate_id: mId,
        old_status: mapping.status,
        new_status: action,
        remark: trimmedRemark || `Candidate marked as ${action} by company reviewer`,
        changed_by: BigInt(currentUser.id),
        ...(isInMemoryDb() ? { done_by: currentUser.id } : {})
      }
    });

    if (action === 'rejected') {
      // Check if candidate has any other active mappings; if none, revert to available
      const otherActive = await tx.job_candidates.count({
        where: {
          candidate_id: mapping.candidate_id,
          id: { not: mId },
          status: { in: ['submitted', 'shortlisted', 'confirmed'] },
          ...(isInMemoryDb() ? { deleted_at: null } : {})
        }
      });
      if (otherActive === 0) {
        if (isInMemoryDb()) {
          await tx.candidates.update({
            where: { id: mapping.candidate_id },
            data: { status: 'available' }
          });
        }
      }
    }

    return res;
  });

  await recordAudit({
    userId: currentUser.id,
    action: 'status_change',
    moduleName: 'mappings',
    recordId: mId,
    oldValue: { status: mapping.status },
    newValue: { status: action, remark: trimmedRemark },
    req
  });

  return updated;
}

async function withdrawMapping(mappingId, { reason }, currentUser, req = null) {
  const mId = BigInt(mappingId);

  const mapping = await prisma.job_candidates.findFirst({
    where: { id: mId },
    include: { job: true, candidate: true }
  });

  if (!mapping) {
    throw new ApiError(404, 'Mapping not found');
  }

  // Guard (REQ-MAP-08): Staff can only withdraw while status is 'submitted'
  if (mapping.status !== 'submitted') {
    throw new ApiError(422, `Cannot withdraw candidate: status is already '${mapping.status}'. Only 'submitted' candidates may be withdrawn by staff.`);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.job_candidates.update({
      where: { id: mId },
      data: {
        status: isInMemoryDb() ? 'withdrawn' : 'rejected',
        internal_note: reason ? `withdrawn: ${reason.trim()}` : 'Candidate submission withdrawn by staff recruiter'
      }
    });

    await tx.job_candidate_history.create({
      data: {
        job_candidate_id: mId,
        old_status: mapping.status,
        new_status: 'withdrawn',
        remark: reason ? reason.trim() : 'Candidate submission withdrawn by staff recruiter',
        changed_by: BigInt(currentUser.id),
        ...(isInMemoryDb() ? { done_by: currentUser.id } : {})
      }
    });

    // If candidate has no other active mappings, revert status to available
    const otherActive = await tx.job_candidates.count({
      where: {
        candidate_id: mapping.candidate_id,
        id: { not: mId },
        status: { in: ['submitted', 'shortlisted', 'confirmed'] },
        ...(isInMemoryDb() ? { deleted_at: null } : {})
      }
    });
    if (otherActive === 0) {
      if (isInMemoryDb()) {
        await tx.candidates.update({
          where: { id: mapping.candidate_id },
          data: { status: 'available' }
        });
      }
    }

    return {
      ...res,
      status: 'withdrawn'
    };
  });

  await recordAudit({
    userId: currentUser.id,
    action: 'status_change',
    moduleName: 'mappings',
    recordId: mId,
    oldValue: mapping,
    newValue: updated,
    req
  });

  return updated;
}

/**
 * Execute candidate pipeline action (Context-based candidate action management)
 * Supported actions: shortlist, schedule_interview, reschedule_interview,
 * complete_interview, next_interview, select, initiate_offer/release_offer,
 * accept_offer/confirm, reject, reject_offer, reject_selection, withdraw, add_remarks, add_feedback.
 */
async function executeMappingAction(mappingId, payload, currentUser, req = null) {
  const mId = BigInt(mappingId);
  const action = payload.action;

  const mapping = await prisma.job_candidates.findFirst({
    where: { id: mId },
    include: {
      job: {
        include: { company: true }
      },
      candidate: true
    }
  });

  if (!mapping) {
    throw new ApiError(404, 'Mapping record not found');
  }

  // 1. Confirmed candidates are permanently locked
  if (mapping.status === 'confirmed') {
    throw new ApiError(422, 'Candidate is confirmed and permanently locked. Status cannot be modified or withdrawn.');
  }

  // 2. Rejected or Withdrawn candidates cannot undergo further status transitions (except remarks)
  if (['rejected', 'withdrawn'].includes(mapping.status) && action !== 'add_remarks') {
    throw new ApiError(422, `Cannot perform '${action}' on a candidate with terminal status '${mapping.status}'.`);
  }

  // Determine target status and validate requirements
  let targetStatus = mapping.status;
  let formattedRemark = '';
  let joiningDate = mapping.joining_date;

  switch (action) {
    case 'shortlist':
      if (!['submitted', 'viewed', 'hold'].includes(mapping.status)) {
        throw new ApiError(422, `Cannot shortlist candidate from status '${mapping.status}'.`);
      }
      targetStatus = 'shortlisted';
      formattedRemark = payload.remark || payload.notes || 'Candidate shortlisted for interview evaluation';
      break;

    case 'schedule_interview':
      if (!['shortlisted', 'interview_completed'].includes(mapping.status)) {
        throw new ApiError(422, `Cannot schedule interview for candidate in status '${mapping.status}'.`);
      }
      if (!payload.scheduled_at) {
        throw new ApiError(422, 'Interview date & time is required.');
      }
      targetStatus = 'interview_scheduled';
      {
        const roundName = payload.round?.trim() || 'Round 1';
        formattedRemark = `[Interview Scheduled] ${roundName} on ${new Date(payload.scheduled_at).toLocaleString()}${payload.mode ? ` via ${payload.mode}` : ''}${payload.notes ? ` - ${payload.notes}` : ''}`;
      }
      break;

    case 'reschedule_interview':
      if (mapping.status !== 'interview_scheduled') {
        throw new ApiError(422, `Cannot reschedule interview: current status is '${mapping.status}', expected 'interview_scheduled'.`);
      }
      if (!payload.scheduled_at) {
        throw new ApiError(422, 'New interview date & time is required.');
      }
      targetStatus = 'interview_scheduled';
      formattedRemark = `[Interview Rescheduled] ${payload.round || 'Interview'} rescheduled to ${new Date(payload.scheduled_at).toLocaleString()}${payload.mode ? ` via ${payload.mode}` : ''}${payload.notes ? ` - ${payload.notes}` : ''}`;
      break;

    case 'complete_interview': {
      if (mapping.status !== 'interview_scheduled') {
        throw new ApiError(422, `Cannot mark interview completed: current status is '${mapping.status}'.`);
      }
      const feedback = (payload.feedback || payload.remark || payload.notes || '').trim();
      if (!feedback || feedback.length < 3) {
        throw new ApiError(422, 'Interview feedback is required (min 3 characters).');
      }
      targetStatus = 'interview_completed';
      formattedRemark = `[Interview Completed] Rating: ${payload.rating || 'N/A'}/5. Feedback: ${feedback}`;
      break;
    }

    case 'next_interview':
      if (mapping.status !== 'interview_completed') {
        throw new ApiError(422, `Cannot schedule next interview from status '${mapping.status}'.`);
      }
      if (!payload.scheduled_at) {
        throw new ApiError(422, 'Interview date & time is required.');
      }
      targetStatus = 'interview_scheduled';
      {
        const nextRoundName = payload.round?.trim() || 'Next Round';
        formattedRemark = `[Next Interview Scheduled] ${nextRoundName} on ${new Date(payload.scheduled_at).toLocaleString()}${payload.mode ? ` via ${payload.mode}` : ''}${payload.notes ? ` - ${payload.notes}` : ''}`;
      }
      break;

    case 'select':
      if (!['interview_completed', 'shortlisted'].includes(mapping.status)) {
        throw new ApiError(422, `Cannot select candidate from status '${mapping.status}'. Complete interview rounds first.`);
      }
      targetStatus = 'selected';
      formattedRemark = payload.remark || payload.notes || 'Candidate selected for job offer';
      break;

    case 'initiate_offer':
    case 'release_offer':
      if (mapping.status !== 'selected') {
        throw new ApiError(422, `Cannot initiate offer: candidate status is '${mapping.status}', expected 'selected'.`);
      }
      if (!payload.offered_ctc) {
        throw new ApiError(422, 'Offered CTC is required.');
      }
      if (!payload.joining_date) {
        throw new ApiError(422, 'Expected joining date is required.');
      }
      targetStatus = 'offer_released';
      joiningDate = new Date(payload.joining_date);
      formattedRemark = `[Offer Released] Offered CTC: ₹${payload.offered_ctc}, Joining Date: ${payload.joining_date}${payload.notes ? ` - ${payload.notes}` : ''}`;
      break;

    case 'accept_offer':
    case 'confirm':
      if (!['offer_released', 'selected', 'shortlisted', 'submitted'].includes(mapping.status)) {
        throw new ApiError(422, `Cannot accept offer/confirm candidate from status '${mapping.status}'.`);
      }
      targetStatus = 'confirmed';
      if (payload.joining_date) {
        joiningDate = new Date(payload.joining_date);
      }
      formattedRemark = `[Offer Accepted] Candidate confirmed and hired.${joiningDate ? ` Expected Joining: ${joiningDate.toISOString().split('T')[0]}` : ''}${payload.notes ? ` - ${payload.notes}` : ''}`;
      break;

    case 'reject':
    case 'reject_offer':
    case 'reject_selection': {
      const rejectReason = (payload.reason || payload.remark || payload.notes || '').trim();
      if (!rejectReason || rejectReason.length < 3) {
        throw new ApiError(422, 'Rejection reason is required (min 3 characters).');
      }
      targetStatus = 'rejected';
      formattedRemark = `[Rejected] Reason: ${rejectReason}`;
      break;
    }

    case 'withdraw': {
      const withdrawReason = (payload.reason || payload.remark || payload.notes || '').trim();
      if (!withdrawReason || withdrawReason.length < 3) {
        throw new ApiError(422, 'Withdrawal reason is required (min 3 characters).');
      }
      targetStatus = 'withdrawn';
      formattedRemark = `[Withdrawn] Reason: ${withdrawReason}`;
      break;
    }

    case 'add_remarks':
    case 'add_feedback': {
      const noteContent = (payload.remark || payload.notes || payload.feedback || '').trim();
      if (!noteContent || noteContent.length < 2) {
        throw new ApiError(422, 'Remark or feedback content cannot be empty.');
      }
      targetStatus = mapping.status;
      formattedRemark = `[Remark Added] ${noteContent}`;
      break;
    }

    default:
      throw new ApiError(400, `Unknown workflow action: '${action}'`);
  }

  // Parse existing JSON internal_note or create fresh object
  let noteObj = {};
  try {
    if (mapping.internal_note) {
      if (mapping.internal_note.startsWith('{')) {
        noteObj = JSON.parse(mapping.internal_note);
      } else {
        noteObj = { legacy_note: mapping.internal_note };
      }
    }
  } catch (e) {
    noteObj = { legacy_note: mapping.internal_note };
  }

  // Update noteObj with structured payload details
  if (action === 'schedule_interview' || action === 'reschedule_interview' || action === 'next_interview') {
    const interviewData = {
      round: payload.round || 'Round 1',
      scheduled_at: payload.scheduled_at,
      mode: payload.mode || 'Online',
      interviewer: payload.interviewer || '',
      link: payload.link || '',
      notes: payload.notes || '',
      scheduled_by: currentUser.name || currentUser.email,
      updated_at: new Date().toISOString()
    };
    noteObj.interview = interviewData;
    noteObj.interviews = noteObj.interviews || [];
    noteObj.interviews.push(interviewData);
  } else if (action === 'complete_interview') {
    if (!noteObj.interview) noteObj.interview = {};
    noteObj.interview.feedback = payload.feedback || payload.remark || '';
    noteObj.interview.rating = payload.rating || 5;
    noteObj.interview.completed_at = new Date().toISOString();
  } else if (action === 'initiate_offer' || action === 'release_offer') {
    noteObj.offer = {
      offered_ctc: payload.offered_ctc,
      joining_date: payload.joining_date,
      notes: payload.notes || '',
      released_by: currentUser.name || currentUser.email,
      released_at: new Date().toISOString()
    };
  } else if (action.startsWith('reject')) {
    noteObj.rejection_reason = (payload.reason || payload.remark || payload.notes || '').trim();
  } else if (action === 'withdraw') {
    noteObj.withdrawal_reason = (payload.reason || payload.remark || payload.notes || '').trim();
  } else if (action === 'add_remarks' || action === 'add_feedback') {
    noteObj.remarks_list = noteObj.remarks_list || [];
    noteObj.remarks_list.push({
      text: (payload.remark || payload.notes || payload.feedback || '').trim(),
      author: currentUser.name || currentUser.email,
      at: new Date().toISOString()
    });
  }

  // Run transaction
  const updated = await prisma.$transaction(async (tx) => {
    // If confirming candidate, check position quotas
    if (targetStatus === 'confirmed') {
      const currentJob = await tx.jobs.findFirst({
        where: { id: mapping.job_id },
        include: { company: true }
      });
      if (!currentJob) {
        throw new ApiError(404, 'Job requisition not found');
      }

      const confirmedCount = await tx.job_candidates.count({
        where: {
          job_id: mapping.job_id,
          status: 'confirmed',
          ...(isInMemoryDb() ? { deleted_at: null } : {})
        }
      });

      if (confirmedCount >= currentJob.positions_required) {
        throw new ApiError(
          422,
          `Cannot confirm candidate: all ${currentJob.positions_required} position(s) for this requisition are already confirmed and fulfilled.`
        );
      }

      const updatedMapping = await tx.job_candidates.update({
        where: { id: mId },
        data: {
          status: 'confirmed',
          company_remark: formattedRemark,
          internal_note: JSON.stringify(noteObj),
          joining_date: joiningDate,
          acted_at: new Date()
        }
      });

      await tx.job_candidate_history.create({
        data: {
          job_candidate_id: mId,
          old_status: mapping.status,
          new_status: 'confirmed',
          remark: formattedRemark,
          changed_by: BigInt(currentUser.id)
        }
      });

      // Auto-fulfillment check
      const newConfirmedCount = confirmedCount + 1;
      let isFulfilled = false;
      if (newConfirmedCount >= currentJob.positions_required) {
        await tx.jobs.update({
          where: { id: mapping.job_id },
          data: { status: 'fulfilled', updated_at: new Date() }
        });
        isFulfilled = true;
      }

      // Notify Staff & Admins
      const staffList = await tx.users.findMany({
        where: { role: { in: ['admin', 'staff'] }, status: 'active', deleted_at: null },
        select: { id: true }
      });

      await notify({
        userIds: staffList.map((s) => s.id),
        type: isFulfilled ? 'job_fulfilled' : 'candidate_confirmed',
        title: isFulfilled ? `Requisition Fulfilled: ${currentJob.job_code}` : `Candidate Confirmed for ${currentJob.job_code}`,
        message: isFulfilled
          ? `All ${currentJob.positions_required} position(s) for '${currentJob.title}' have been confirmed and filled!`
          : `Candidate '${mapping.candidate.name}' was confirmed. (${newConfirmedCount}/${currentJob.positions_required})`,
        refType: 'job',
        refId: mapping.job_id
      });

      return updatedMapping;
    }

    // Non-confirmed update
    const updatedMapping = await tx.job_candidates.update({
      where: { id: mId },
      data: {
        status: targetStatus,
        company_remark: formattedRemark,
        internal_note: JSON.stringify(noteObj),
        joining_date: joiningDate,
        acted_at: new Date()
      }
    });

    await tx.job_candidate_history.create({
      data: {
        job_candidate_id: mId,
        old_status: mapping.status,
        new_status: targetStatus,
        remark: formattedRemark,
        changed_by: BigInt(currentUser.id)
      }
    });

    // If rejected or withdrawn, check other active mappings to update candidate availability
    if (['rejected', 'withdrawn'].includes(targetStatus)) {
      const otherActive = await tx.job_candidates.count({
        where: {
          candidate_id: mapping.candidate_id,
          id: { not: mId },
          status: { in: ['submitted', 'shortlisted', 'interview_scheduled', 'interview_completed', 'selected', 'offer_released', 'confirmed'] }
        }
      });
      if (otherActive === 0 && isInMemoryDb()) {
        await tx.candidates.update({
          where: { id: mapping.candidate_id },
          data: { status: 'available' }
        });
      }
    }

    return updatedMapping;
  });

  await recordAudit({
    userId: currentUser.id,
    action: 'status_change',
    moduleName: 'mappings',
    recordId: mId,
    oldValue: { status: mapping.status },
    newValue: { status: targetStatus, remark: formattedRemark },
    req
  });

  return {
    ...updated,
    workflow_details: noteObj
  };
}

/**
 * Retrieve comprehensive permanent mapping history for candidate and job order
 */
async function getMappingHistory(mappingId) {
  const mId = BigInt(mappingId);

  const mapping = await prisma.job_candidates.findFirst({
    where: { id: mId },
    include: {
      candidate: true,
      job: true
    }
  });

  if (!mapping) {
    throw new ApiError(404, 'Mapping not found');
  }

  const histories = await prisma.job_candidate_history.findMany({
    where: { job_candidate_id: mId },
    include: {
      user: {
        select: { id: true, name: true, email: true, role: true }
      }
    },
    orderBy: { created_at: 'desc' }
  });

  return histories.map((h) => ({
    id: h.id,
    candidate_name: mapping.candidate.name,
    job_order_id: mapping.job.job_code || `JOB-${mapping.job.id}`,
    job_title: mapping.job.title,
    old_status: h.old_status,
    new_status: h.new_status,
    action_performed_by: h.user ? `${h.user.name} (${h.user.role})` : 'System',
    action_date: h.created_at,
    remarks: h.remark || '-',
    reason: h.remark || '-'
  }));
}

/**
 * Retrieve match breakdown details between candidate and job
 */
async function getMappingMatchDetails(mappingId, currentUser) {
  const mId = BigInt(mappingId);

  const mapping = await prisma.job_candidates.findFirst({
    where: { id: mId },
    include: {
      job: {
        include: {
          job_skills: { include: { skill: true } },
          company: true
        }
      },
      candidate: {
        include: {
          candidate_skills: { include: { skill: true } },
          qualification: true
        }
      }
    }
  });

  if (!mapping) {
    throw new ApiError(404, 'Mapping not found');
  }

  const match = calculateMatchScore(mapping.job, mapping.candidate);

  return {
    candidate: {
      id: mapping.candidate.id,
      name: mapping.candidate.name,
      email: currentUser?.role === 'company' && mapping.status !== 'confirmed'
        ? mapping.candidate.email.replace(/(.{2})(.*)(@.*)/, '$1***$3')
        : mapping.candidate.email,
      mobile: currentUser?.role === 'company' && mapping.status !== 'confirmed'
        ? mapping.candidate.mobile.replace(/(\d{2})(\d*)(\d{2})/, '$1******$3')
        : mapping.candidate.mobile,
      total_experience: mapping.candidate.total_experience,
      qualification: mapping.candidate.qualification?.name || mapping.candidate.education || 'N/A',
      current_location: mapping.candidate.current_location,
      skills: (mapping.candidate.candidate_skills || []).map((cs) => cs.skill?.name).filter(Boolean)
    },
    job: {
      id: mapping.job.id,
      job_code: mapping.job.job_code,
      title: mapping.job.title,
      company: mapping.job.company?.company_name,
      min_experience: mapping.job.min_experience,
      max_experience: mapping.job.max_experience,
      location: mapping.job.location,
      required_skills: (mapping.job.job_skills || []).map((js) => js.skill?.name).filter(Boolean)
    },
    matchScore: mapping.match_score || match.totalScore,
    breakdown: match.breakdown,
    matchedSkills: match.matchedSkills,
    missingSkills: match.missingSkills
  };
}

module.exports = {
  mapCandidatesToJob,
  getSuggestedCandidates,
  listJobMappings,
  reviewCandidate,
  withdrawMapping,
  executeMappingAction,
  getMappingHistory,
  getMappingMatchDetails
};



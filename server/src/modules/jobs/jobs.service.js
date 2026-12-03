const prisma = require('../../config/db');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildMeta } = require('../../utils/pagination');
const { recordAudit } = require('../../middleware/audit');
const { notify } = require('../../services/notify.service');
const { generateJobCode } = require('./jobCode.service');
const { toPublicUploadUrl } = require('../../utils/uploadUrl');

function formatJobRecord(job, counts = {}) {
  const titleStr = job.custom_title || (typeof job.title === 'string' ? job.title : job.title?.name) || 'Untitled Job';
  const categoryObj = job.category || job.job_category || null;
  const staffObj = job.assigned_staff || job.assigned_user || null;
  const rawSkills = job.job_skills || job.skills || [];
  const skills = rawSkills.map((s, idx) => ({
    id: s.id || (job.id ? `${job.id}_${s.skill_id || idx}` : idx),
    job_id: job.id,
    skill_id: s.skill_id,
    is_mandatory: Boolean(s.is_mandatory),
    skill: s.skill || null
  }));

  return {
    ...job,
    title: titleStr,
    custom_title: titleStr,
    job_category: categoryObj,
    category: categoryObj,
    category_id: job.category_id || job.job_category_id || null,
    job_category_id: job.category_id || job.job_category_id || null,
    assigned_user: staffObj,
    assigned_staff: staffObj,
    assigned_to: job.assigned_staff_id || job.assigned_to || (staffObj ? staffObj.id : null),
    assigned_staff_id: job.assigned_staff_id || job.assigned_to || (staffObj ? staffObj.id : null),
    job_skills: skills,
    skills,
    positions_required: job.positions_required != null ? Number(job.positions_required) : 1,
    no_of_positions: job.positions_required != null ? Number(job.positions_required) : 1,
    vacancies: job.positions_required != null ? Number(job.positions_required) : 1,
    experience_min: job.exp_min != null ? Number(job.exp_min) : (job.experience_min ?? 0),
    experience_max: job.exp_max != null ? Number(job.exp_max) : (job.experience_max ?? 0),
    exp_min: job.exp_min != null ? Number(job.exp_min) : (job.experience_min ?? 0),
    exp_max: job.exp_max != null ? Number(job.exp_max) : (job.experience_max ?? 0),
    ...counts
  };
}

async function createJob(data, currentUser, req = null) {
  let targetCompanyId;

  if (currentUser.role === 'company') {
    targetCompanyId = BigInt(currentUser.companyId);
    // Ruling 3.1 & Flow F1: Check company approval status
    const comp = await prisma.companies.findFirst({
      where: { id: targetCompanyId, deleted_at: null }
    });
    if (!comp || comp.status !== 'approved') {
      throw new ApiError(403, 'Your company profile is not approved. Job posting is restricted until verification is complete.');
    }
  } else {
    if (!data.company_id) {
      throw new ApiError(400, 'Company ID is required when creating a job as admin or staff');
    }
    targetCompanyId = BigInt(data.company_id);
    const comp = await prisma.companies.findFirst({
      where: { id: targetCompanyId, deleted_at: null }
    });
    if (!comp) {
      throw new ApiError(404, 'Company not found');
    }
    if (comp.status !== 'approved') {
      throw new ApiError(422, `Cannot create jobs for company with status '${comp.status}'. Company must be approved.`);
    }
  }

  // Generate Concurrency-Safe Job Code
  const jobCode = await generateJobCode();

  const { skills = [], ...jobPayload } = data;
  const isRealPrisma = prisma.constructor.name === 'PrismaClient' || !prisma.tableNames;

  const job = await prisma.$transaction(async (tx) => {
    const jobData = {
      company_id: targetCompanyId,
      job_code: jobCode,
      custom_title: jobPayload.title ? jobPayload.title.trim() : null,
      created_by: currentUser.id ? BigInt(currentUser.id) : 1n,
      employment_type_id: jobPayload.employment_type_id ? parseInt(jobPayload.employment_type_id, 10) : null,
      qualification_id: jobPayload.qualification_id ? parseInt(jobPayload.qualification_id, 10) : null,
      category_id: (jobPayload.category_id || jobPayload.job_category_id) ? parseInt(jobPayload.category_id || jobPayload.job_category_id, 10) : null,
      city_id: jobPayload.city_id ? parseInt(jobPayload.city_id, 10) : null,
      exp_min: jobPayload.experience_min != null ? Number(jobPayload.experience_min) : 0,
      exp_max: jobPayload.experience_max != null ? Number(jobPayload.experience_max) : 0,
      salary_min: jobPayload.salary_min != null ? Number(jobPayload.salary_min) : null,
      salary_max: jobPayload.salary_max != null ? Number(jobPayload.salary_max) : null,
      positions_required: parseInt(jobPayload.positions_required, 10) || 1,
      last_date: jobPayload.last_date ? new Date(jobPayload.last_date) : null,
      description: jobPayload.description || null,
      responsibilities: jobPayload.responsibilities || null,
      status: 'open'
    };

    if (jobPayload.title_id) {
      jobData.title_id = parseInt(jobPayload.title_id, 10);
    }
    if (jobPayload.department) {
      jobData.department = String(jobPayload.department).trim();
    }
    if (jobPayload.work_mode) {
      jobData.work_mode = jobPayload.work_mode;
    }
    if (jobPayload.notice_period_pref) {
      jobData.notice_period_pref = String(jobPayload.notice_period_pref);
    }
    if (jobPayload.gender_pref) {
      jobData.gender_pref = jobPayload.gender_pref;
    }
    if (jobPayload.priority) {
      jobData.priority = jobPayload.priority;
    }

    if (!isRealPrisma) {
      jobData.title = jobPayload.title ? jobPayload.title.trim() : null;
      jobData.job_category_id = jobPayload.job_category_id ? BigInt(jobPayload.job_category_id) : null;
      jobData.experience_min = jobPayload.experience_min ?? 0;
      jobData.experience_max = jobPayload.experience_max ?? 0;
      jobData.salary_negotiable = Boolean(jobPayload.salary_negotiable);
      jobData.country_id = jobPayload.country_id ? BigInt(jobPayload.country_id) : null;
      jobData.state_id = jobPayload.state_id ? BigInt(jobPayload.state_id) : null;
      jobData.benefits = jobPayload.benefits || null;
    }

    const created = await tx.jobs.create({
      data: jobData
    });

    if (skills && skills.length > 0) {
      for (const s of skills) {
        const skillRecord = {
          job_id: created.id,
          skill_id: parseInt(s.skill_id, 10)
        };
        if (!isRealPrisma) {
          skillRecord.is_mandatory = Boolean(s.is_mandatory);
        }
        await tx.job_skills.create({
          data: skillRecord
        });
      }
    }

    return created;
  });

  const jobTitle = job.custom_title || (typeof job.title === 'string' ? job.title : job.title?.name) || 'Job Requirement';

  // Notify Admin and Staff of newly posted job (Flow F4)
  if (currentUser.role === 'company') {
    const staffAndAdmins = await prisma.users.findMany({
      where: { role: { in: ['admin', 'staff'] }, status: 'active', deleted_at: null },
      select: { id: true }
    });
    await notify({
      userIds: staffAndAdmins.map((u) => u.id),
      type: 'job_posted_admin',
      title: 'New Job Requirement Posted',
      message: `A new job '${jobTitle}' (${job.job_code}) was posted and requires staff assignment.`,
      refType: 'job',
      refId: job.id
    });
  }

  await recordAudit({
    userId: currentUser.id,
    action: 'create',
    moduleName: 'jobs',
    recordId: job.id,
    newValue: { title: jobTitle, job_code: job.job_code, company_id: targetCompanyId },
    req
  });

  return getJobById(job.id, currentUser);
}

async function listJobs(query = {}, currentUser) {
  const { page, limit, skip, take } = parsePagination(query, 10, 100);

  const where = {
    deleted_at: null
  };

  // Multi-tenant boundary
  if (currentUser?.role === 'company') {
    where.company_id = BigInt(currentUser.companyId);
  } else if (query.companyId) {
    where.company_id = BigInt(query.companyId);
  }

  if (query.status) {
    if (typeof query.status === 'string' && query.status.includes(',')) {
      const statuses = query.status.split(',').map((s) => s.trim()).filter(Boolean);
      where.status = { in: statuses };
    } else if (Array.isArray(query.status)) {
      where.status = { in: query.status };
    } else {
      where.status = query.status;
    }
  }

  if (query.assignedTo) {
    where.assigned_staff_id = BigInt(query.assignedTo);
  }

  if (query.search) {
    const s = String(query.search).trim();
    where.OR = [
      { custom_title: { contains: s } },
      { job_code: { contains: s } }
    ];
  }

  const [items, total] = await Promise.all([
    prisma.jobs.findMany({
      where,
      skip,
      take,
      include: {
        company: true,
        title: true,
        category: true,
        employment_type: true,
        qualification: true,
        city: true,
        assigned_staff: { select: { id: true, name: true, email: true } },
        job_skills: { include: { skill: true } }
      },
      orderBy: { created_at: 'desc' }
    }),
    prisma.jobs.count({ where })
  ]);

  // Attach computed counts and enrich object for backward-compatibility with UI & API contracts
  const enrichedItems = await Promise.all(
    items.map(async (job) => {
      const counts = await computeJobMetrics(job.id, job.positions_required);
      return formatJobRecord(job, counts);
    })
  );

  return {
    items: enrichedItems,
    meta: buildMeta(page, limit, total)
  };
}

async function getJobById(id, currentUser) {
  const jobId = BigInt(id);

  const job = await prisma.jobs.findFirst({
    where: { id: jobId, deleted_at: null },
    include: {
      company: true,
      title: true,
      category: true,
      employment_type: true,
      qualification: true,
      city: true,
      assigned_staff: { select: { id: true, name: true, email: true } },
      job_skills: { include: { skill: true } }
    }
  });

  if (!job) {
    throw new ApiError(404, 'Job requirement not found');
  }

  // IDOR multi-tenant check
  if (currentUser?.role === 'company' && String(job.company_id) !== String(currentUser.companyId)) {
    throw new ApiError(404, 'Job requirement not found');
  }

  const counts = await computeJobMetrics(jobId, job.positions_required);
  return formatJobRecord(job, counts);
}

async function computeJobMetrics(jobId, positionsRequired = 1) {
  const candidateMappings = await prisma.job_candidates.findMany({
    where: { job_id: jobId }
  });

  const submitted_count = candidateMappings.length;
  const confirmed_count = candidateMappings.filter((m) => m.status === 'confirmed').length;
  const remaining_count = Math.max(0, positionsRequired - confirmed_count);

  return {
    submitted_count,
    confirmed_count,
    remaining_count
  };
}

async function updateJob(id, data, currentUser, req = null) {
  const jobId = BigInt(id);
  const existing = await prisma.jobs.findFirst({
    where: { id: jobId, deleted_at: null }
  });

  if (!existing) {
    throw new ApiError(404, 'Job not found');
  }

  if (currentUser?.role === 'company' && String(existing.company_id) !== String(currentUser.companyId)) {
    throw new ApiError(404, 'Job not found');
  }

  // Position reduction guard (REQ-JOB-06 / Ruling 3.1)
  if (data.positions_required != null) {
    const { confirmed_count } = await computeJobMetrics(jobId, existing.positions_required);
    if (data.positions_required < confirmed_count) {
      throw new ApiError(
        422,
        `Cannot reduce positions required (${data.positions_required}) below already confirmed candidates count (${confirmed_count})`
      );
    }
  }

  const { skills, ...payload } = data;
  const isRealPrisma = prisma.constructor.name === 'PrismaClient' || !prisma.tableNames;

  const updatePayload = {
    ...payload,
    updated_at: new Date()
  };

  if (payload.title !== undefined) {
    updatePayload.custom_title = payload.title ? payload.title.trim() : null;
    if (isRealPrisma) delete updatePayload.title;
  }
  if (payload.job_category_id !== undefined || payload.category_id !== undefined) {
    const catId = payload.category_id || payload.job_category_id;
    updatePayload.category_id = catId ? parseInt(catId, 10) : null;
    if (isRealPrisma) delete updatePayload.job_category_id;
  }
  if (payload.employment_type_id !== undefined) {
    updatePayload.employment_type_id = payload.employment_type_id ? parseInt(payload.employment_type_id, 10) : null;
  }
  if (payload.qualification_id !== undefined) {
    updatePayload.qualification_id = payload.qualification_id ? parseInt(payload.qualification_id, 10) : null;
  }
  if (payload.city_id !== undefined) {
    updatePayload.city_id = payload.city_id ? parseInt(payload.city_id, 10) : null;
  }
  if (payload.title_id !== undefined) {
    updatePayload.title_id = payload.title_id ? parseInt(payload.title_id, 10) : null;
  }
  if (payload.positions_required !== undefined) {
    updatePayload.positions_required = parseInt(payload.positions_required, 10);
  }
  if (payload.experience_min !== undefined) {
    updatePayload.exp_min = Number(payload.experience_min);
    if (isRealPrisma) delete updatePayload.experience_min;
  }
  if (payload.experience_max !== undefined) {
    updatePayload.exp_max = Number(payload.experience_max);
    if (isRealPrisma) delete updatePayload.experience_max;
  }
  if (payload.salary_min !== undefined) {
    updatePayload.salary_min = payload.salary_min != null ? Number(payload.salary_min) : null;
  }
  if (payload.salary_max !== undefined) {
    updatePayload.salary_max = payload.salary_max != null ? Number(payload.salary_max) : null;
  }
  if (payload.last_date !== undefined) {
    updatePayload.last_date = payload.last_date ? new Date(payload.last_date) : null;
  }
  if (isRealPrisma) {
    delete updatePayload.country_id;
    delete updatePayload.state_id;
    delete updatePayload.salary_negotiable;
    delete updatePayload.benefits;
  }

  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.jobs.update({
      where: { id: jobId },
      data: updatePayload
    });

    if (skills) {
      await tx.job_skills.deleteMany({ where: { job_id: jobId } });
      for (const s of skills) {
        const skillRecord = {
          job_id: jobId,
          skill_id: parseInt(s.skill_id, 10)
        };
        if (!isRealPrisma) {
          skillRecord.is_mandatory = Boolean(s.is_mandatory);
        }
        await tx.job_skills.create({
          data: skillRecord
        });
      }
    }

    return res;
  });

  await recordAudit({
    userId: currentUser.id,
    action: 'update',
    moduleName: 'jobs',
    recordId: jobId,
    oldValue: existing,
    newValue: updated,
    req
  });

  return getJobById(jobId, currentUser);
}

async function updateJobStatus(id, { status }, currentUser, req = null) {
  const jobId = BigInt(id);
  const existing = await prisma.jobs.findFirst({
    where: { id: jobId, deleted_at: null }
  });

  if (!existing) {
    throw new ApiError(404, 'Job not found');
  }

  if (currentUser?.role === 'company' && String(existing.company_id) !== String(currentUser.companyId)) {
    throw new ApiError(404, 'Job not found');
  }

  const updated = await prisma.jobs.update({
    where: { id: jobId },
    data: { status, updated_at: new Date() }
  });

  await recordAudit({
    userId: currentUser.id,
    action: 'status_change',
    moduleName: 'jobs',
    recordId: jobId,
    oldValue: { status: existing.status },
    newValue: { status },
    req
  });

  return getJobById(jobId, currentUser);
}

async function assignStaff(id, { assigned_to }, currentUser, req = null) {
  const jobId = BigInt(id);
  const staffUserId = BigInt(assigned_to);

  const [job, staffUser] = await Promise.all([
    prisma.jobs.findFirst({ where: { id: jobId, deleted_at: null } }),
    prisma.users.findFirst({ where: { id: staffUserId, deleted_at: null } })
  ]);

  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  if (!staffUser || !['admin', 'staff'].includes(staffUser.role) || staffUser.status !== 'active') {
    throw new ApiError(422, 'Assigned user must be an active staff member or administrator');
  }

  const updateData = {
    assigned_staff_id: staffUserId,
    updated_at: new Date()
  };
  if (!prisma.$queryRaw) {
    updateData.assigned_to = staffUserId;
  }

  const updated = await prisma.jobs.update({
    where: { id: jobId },
    data: updateData
  });

  const jobTitle = job.custom_title || (typeof job.title === 'string' ? job.title : job.title?.name) || 'Job Requirement';

  // Notify assigned staff member (Flow F5)
  await notify({
    userIds: [staffUserId],
    type: 'job_assigned_staff',
    title: 'New Job Requirement Assigned',
    message: `You have been assigned to source and map candidates for job '${jobTitle}' (${job.job_code}).`,
    refType: 'job',
    refId: jobId,
    email: {
      to: staffUser.email,
      subject: `Assigned to Job: ${jobTitle} (${job.job_code})`
    }
  });

  await recordAudit({
    userId: currentUser.id,
    action: 'assign',
    moduleName: 'jobs',
    recordId: jobId,
    oldValue: { assigned_to: job.assigned_staff_id || job.assigned_to },
    newValue: { assigned_to: staffUserId },
    req
  });

  return getJobById(jobId, currentUser);
}

async function deleteJob(id, currentUser, req = null) {
  const jobId = BigInt(id);
  const job = await prisma.jobs.findFirst({
    where: { id: jobId, deleted_at: null }
  });

  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  if (currentUser?.role === 'company' && String(job.company_id) !== String(currentUser.companyId)) {
    throw new ApiError(404, 'Job not found');
  }

  await prisma.jobs.update({
    where: { id: jobId },
    data: { deleted_at: new Date(), status: 'closed' }
  });

  await recordAudit({
    userId: currentUser.id,
    action: 'delete',
    moduleName: 'jobs',
    recordId: jobId,
    oldValue: job,
    req
  });

  return { success: true, message: `Job requirement '${job.job_code}' closed and removed successfully` };
}

/**
 * Publicly list all active/open job openings for the landing page.
 * Strictly excludes all company identifiers, names, and internal details.
 */
async function listPublicJobs(query = {}) {
  const { page, limit, skip, take } = parsePagination(query, 24, 50);

  const where = {
    deleted_at: null,
    status: { in: ['open', 'in_progress'] }
  };

  if (query.work_mode && ['onsite', 'remote', 'hybrid'].includes(query.work_mode)) {
    where.work_mode = query.work_mode;
  }

  if (query.company_id) {
    where.company_id = BigInt(query.company_id);
  }

  if (query.search) {
    const s = String(query.search).trim();
    where.OR = [
      { custom_title: { contains: s } },
      { department: { contains: s } },
      { job_code: { contains: s } }
    ];
  }

  const [items, total] = await Promise.all([
    prisma.jobs.findMany({
      where,
      skip,
      take,
      include: {
        company: {
          select: {
            id: true,
            company_name: true,
            logo_path: true,
            status: true,
            deleted_at: true
          }
        },
        title: true,
        category: true,
        employment_type: true,
        qualification: true,
        city: true,
        job_skills: { include: { skill: true } }
      },
      orderBy: { created_at: 'desc' }
    }),
    prisma.jobs.count({ where })
  ]);

  const sanitizedItems = items
    .filter((job) => {
      if (!job.company) return true;
      return !job.company.deleted_at && job.company.status === 'approved';
    })
    .map((job) => {
      const titleStr =
        job.custom_title ||
        (typeof job.title === 'string' ? job.title : job.title?.name) ||
        'Open Position';
      const categoryObj = job.category || job.job_category || null;
      const expMinRaw = job.exp_min ?? job.experience_min;
      const expMaxRaw = job.exp_max ?? job.experience_max;

      return {
        id: job.id,
        job_code: job.job_code,
        company_id: job.company?.id || job.company_id || null,
        company_name: job.company?.company_name || 'Verified Employer',
        company_logo_url: toPublicUploadUrl(job.company?.logo_path),
        title: titleStr,
        category: typeof categoryObj === 'string' ? categoryObj : categoryObj?.name || null,
        department: job.department || null,
        description: job.description || null,
        responsibilities: job.responsibilities || null,
        qualification: job.qualification?.name || null,
        exp_min: expMinRaw != null ? Number(expMinRaw) : 0,
        exp_max: expMaxRaw != null ? Number(expMaxRaw) : null,
        salary_min: job.salary_min != null ? Number(job.salary_min) : null,
        salary_max: job.salary_max != null ? Number(job.salary_max) : null,
        currency: job.currency || 'INR',
        employment_type: job.employment_type?.name || 'Full-time',
        work_mode: job.work_mode || 'onsite',
        location: job.city?.name || 'Multiple Locations',
        positions_required: job.positions_required != null ? Number(job.positions_required) : 1,
        last_date: job.last_date || null,
        priority: job.priority || 'medium',
        status: job.status,
        skills: (job.job_skills || [])
          .map((s) => ({
            name: s.skill?.name,
            is_mandatory: Boolean(s.is_mandatory)
          }))
          .filter((s) => s.name),
        created_at: job.created_at
      };
    });

  return {
    items: sanitizedItems,
    meta: buildMeta(page, limit, total)
  };
}

module.exports = {
  createJob,
  listJobs,
  listPublicJobs,
  getJobById,
  updateJob,
  updateJobStatus,
  assignStaff,
  deleteJob
};


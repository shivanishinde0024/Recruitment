'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../../services/api';
import StatusBadge from '../../../../../components/ui/StatusBadge';
import { useAuth } from '../../../../../context/AuthContext';

export default function AdminJobCandidatesMappingPage() {
  const { user: currentUser } = useAuth();
  const isStaff = currentUser?.role === 'staff';
  const params = useParams();
  const searchParams = useSearchParams();
  const jobId = params.id;
  const initialTab = searchParams.get('tab') === 'mapped' ? 'mapped' : 'suggested';

  const [job, setJob] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab); // 'suggested' | 'mapped'
  const [suggestedCandidates, setSuggestedCandidates] = useState([]);
  const [mappedCandidates, setMappedCandidates] = useState([]);
  const [selectedCandidateIds, setSelectedCandidateIds] = useState([]);

  const [loadingJob, setLoadingJob] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const [hasLoadedMapped, setHasLoadedMapped] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Dropdown & Modal State
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState(null);
  const [activeModal, setActiveModal] = useState(null); // 'action' | 'history' | 'match_details' | null
  const [modalAction, setModalAction] = useState(null);
  const [selectedMapping, setSelectedMapping] = useState(null);
  const [modalError, setModalError] = useState(null);

  // Form State for Actions
  const [modalForm, setModalForm] = useState({
    reason: '',
    remark: '',
    notes: '',
    feedback: '',
    rating: 5,
    round: 'Round 1',
    scheduled_at: '',
    mode: 'Online (Google Meet)',
    interviewer: '',
    link: '',
    offered_ctc: '',
    joining_date: ''
  });

  // History State
  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Match Details State
  const [matchDetails, setMatchDetails] = useState(null);
  const [loadingMatchDetails, setLoadingMatchDetails] = useState(false);

  // Fetch Job Details
  const fetchJob = useCallback(async () => {
    setLoadingJob(true);
    try {
      const res = await api.get(`/jobs/${jobId}`);
      if (res.data?.success) {
        setJob(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load job details');
    } finally {
      setLoadingJob(false);
    }
  }, [jobId]);

  // Fetch Suggested Candidates
  const fetchSuggested = useCallback(async (showLoading = true) => {
    if (showLoading) setLoadingList(true);
    try {
      const res = await api.get(`/jobs/${jobId}/suggested-candidates?minScore=10`);
      if (res.data?.success) {
        setSuggestedCandidates(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load suggestions:', err);
    } finally {
      if (showLoading) setLoadingList(false);
    }
  }, [jobId]);

  // Fetch Mapped Candidates
  const fetchMapped = useCallback(async (showLoading = true) => {
    if (showLoading) setLoadingList(true);
    try {
      const res = await api.get(`/mappings?job_id=${jobId}`);
      if (res.data?.success) {
        setMappedCandidates(res.data.data || []);
        setHasLoadedMapped(true);
      }
    } catch (err) {
      console.error('Failed to load mappings:', err);
    } finally {
      if (showLoading) setLoadingList(false);
    }
  }, [jobId]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  // Always keep mapped candidate pipeline count updated on mount and tab switches
  useEffect(() => {
    if (activeTab === 'suggested') {
      fetchSuggested(true);
      fetchMapped(false);
    } else {
      fetchMapped(true);
    }
  }, [activeTab, fetchSuggested, fetchMapped]);

  // Calculate viewport-relative dropdown position so it never clips inside .table-responsive or screen bounds
  const updateDropdownPos = useCallback((btn) => {
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    // A typical action dropdown has 4-6 items (~240px - 280px).
    // If space below is less than 260px and space above has more room, open upwards.
    const openUp = spaceBelow < 260 && spaceAbove > spaceBelow;
    const right = Math.max(12, window.innerWidth - rect.right);

    if (openUp) {
      // Clamped max-height ensuring it never touches top viewport border
      const maxHeight = Math.min(360, Math.max(160, spaceAbove - 24));
      setDropdownPosition({
        bottom: `${window.innerHeight - rect.top + 6}px`,
        top: 'auto',
        right: `${right}px`,
        maxHeight: `${maxHeight}px`,
        openUp: true
      });
    } else {
      // Clamped max-height ensuring it never overflows bottom of viewport
      const maxHeight = Math.min(360, Math.max(160, spaceBelow - 24));
      setDropdownPosition({
        top: `${rect.bottom + 6}px`,
        bottom: 'auto',
        right: `${right}px`,
        maxHeight: `${maxHeight}px`,
        openUp: false
      });
    }
  }, []);

  const handleToggleDropdown = (mId, e) => {
    if (openDropdownId === mId) {
      setOpenDropdownId(null);
      setDropdownPosition(null);
      return;
    }

    const btn = e?.currentTarget;
    if (btn) {
      updateDropdownPos(btn);
    }
    setOpenDropdownId(mId);
  };

  // Re-calculate dropdown position when user scrolls or resizes the window
  useEffect(() => {
    if (!openDropdownId) return;

    const handleScrollOrResize = () => {
      const activeBtn = document.getElementById(`action-btn-${openDropdownId}`);
      if (activeBtn) {
        updateDropdownPos(activeBtn);
      } else {
        setOpenDropdownId(null);
        setDropdownPosition(null);
      }
    };

    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [openDropdownId, updateDropdownPos]);

  // Handle Candidate Selection for Mapping
  const toggleSelectCandidate = (candId) => {
    setSelectedCandidateIds((prev) =>
      prev.includes(candId) ? prev.filter((id) => id !== candId) : [...prev, candId]
    );
  };

  const selectAllSuggested = () => {
    const allIds = suggestedCandidates.map((c) => c.candidate?.id || c.id);
    if (selectedCandidateIds.length === allIds.length) {
      setSelectedCandidateIds([]);
    } else {
      setSelectedCandidateIds(allIds);
    }
  };

  // Submit Candidate Mapping
  const handleMapCandidates = async () => {
    if (selectedCandidateIds.length === 0) return;
    setActionLoading(true);
    setMessage(null);
    setError(null);

    try {
      const res = await api.post('/mappings', {
        job_id: jobId,
        candidate_ids: selectedCandidateIds
      });

      if (res.data?.success) {
        setMessage(`Successfully mapped ${res.data.data.mapped_count} candidate(s).`);
        setSelectedCandidateIds([]);
        fetchSuggested();
        fetchMapped();
        fetchJob();
        setActiveTab('mapped');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to map candidates');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Contextual Action Modal
  const openActionModal = (mapping, action) => {
    setSelectedMapping(mapping);
    setModalAction(action);
    setModalError(null);
    setOpenDropdownId(null);

    const wf = mapping.workflow_details || {};
    const interview = wf.interview || {};
    const offer = wf.offer || {};

    if (action === 'next_interview') {
      // On "Move to Next Interview Round", do NOT fetch previous round data; all input fields must be blank
      setModalForm({
        reason: '',
        remark: '',
        notes: '',
        feedback: '',
        rating: 5,
        round: '',
        scheduled_at: '',
        mode: '',
        interviewer: '',
        link: '',
        offered_ctc: '',
        joining_date: ''
      });
    } else if (action === 'schedule_interview') {
      // First-time interview schedule: all fields blank
      setModalForm({
        reason: '',
        remark: '',
        notes: '',
        feedback: '',
        rating: 5,
        round: '',
        scheduled_at: '',
        mode: '',
        interviewer: '',
        link: '',
        offered_ctc: '',
        joining_date: ''
      });
    } else if (action === 'reschedule_interview') {
      // Rescheduling existing interview: keep current round info for reference
      setModalForm({
        reason: '',
        remark: '',
        notes: interview.notes || '',
        feedback: '',
        rating: 5,
        round: interview.round || '',
        scheduled_at: interview.scheduled_at ? new Date(interview.scheduled_at).toISOString().slice(0, 16) : '',
        mode: interview.mode || 'Online (Google Meet)',
        interviewer: interview.interviewer || '',
        link: interview.link || '',
        offered_ctc: '',
        joining_date: ''
      });
    } else {
      setModalForm({
        reason: '',
        remark: '',
        notes: '',
        feedback: interview.feedback || '',
        rating: interview.rating || 5,
        round: interview.round || '',
        scheduled_at: interview.scheduled_at ? new Date(interview.scheduled_at).toISOString().slice(0, 16) : '',
        mode: interview.mode || '',
        interviewer: interview.interviewer || '',
        link: interview.link || '',
        offered_ctc: offer.offered_ctc || '',
        joining_date: mapping.joining_date
          ? new Date(mapping.joining_date).toISOString().slice(0, 10)
          : offer.joining_date || ''
      });
    }

    setActiveModal('action');
  };

  // Open Mapping History Modal
  const openHistoryModal = async (mapping) => {
    setSelectedMapping(mapping);
    setOpenDropdownId(null);
    setActiveModal('history');
    setLoadingHistory(true);
    setHistoryList([]);

    try {
      const res = await api.get(`/mappings/${mapping.id}/history`);
      if (res.data?.success) {
        setHistoryList(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Open Match Details Modal
  const openMatchDetailsModal = async (mapping) => {
    setSelectedMapping(mapping);
    setOpenDropdownId(null);
    setActiveModal('match_details');
    setLoadingMatchDetails(true);
    setMatchDetails(null);

    try {
      const res = await api.get(`/mappings/${mapping.id}/match-details`);
      if (res.data?.success) {
        setMatchDetails(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load match details:', err);
    } finally {
      setLoadingMatchDetails(false);
    }
  };

  // Execute Action Submission
  const handleExecuteAction = async (e) => {
    if (e) e.preventDefault();
    if (!selectedMapping || !modalAction) return;

    setModalError(null);

    // Frontend validations
    if (['reject', 'reject_offer', 'reject_selection', 'withdraw'].includes(modalAction)) {
      if (!modalForm.reason?.trim() || modalForm.reason.trim().length < 3) {
        setModalError('Please provide a mandatory reason (minimum 3 characters).');
        return;
      }
    }

    if (['schedule_interview', 'reschedule_interview', 'next_interview'].includes(modalAction)) {
      if (!modalForm.scheduled_at) {
        setModalError('Please select interview date and time.');
        return;
      }
    }

    if (modalAction === 'complete_interview') {
      if (!modalForm.feedback?.trim() || modalForm.feedback.trim().length < 3) {
        setModalError('Please provide interview feedback (minimum 3 characters).');
        return;
      }
    }

    if (['initiate_offer', 'release_offer'].includes(modalAction)) {
      if (!modalForm.offered_ctc) {
        setModalError('Please enter offered CTC.');
        return;
      }
      if (!modalForm.joining_date) {
        setModalError('Please select expected joining date.');
        return;
      }
    }

    setActionLoading(true);

    try {
      const payload = {
        action: modalAction,
        ...modalForm
      };

      const res = await api.patch(`/mappings/${selectedMapping.id}/action`, payload);
      if (res.data?.success) {
        setMessage(`Action completed successfully for candidate.`);
        setActiveModal(null);
        fetchMapped();
        fetchJob();
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to execute candidate action.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loadingJob) {
    return (
      <div className="container-fluid p-4 text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <div className="text-muted small mt-2">Loading requisition workspace...</div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-danger">{error || 'Job not found'}</div>
        <Link href={isStaff ? '/staff/jobs' : '/admin/jobs'} className="btn btn-outline-secondary btn-sm">
          ← Back to {isStaff ? 'My Assigned Jobs' : 'Jobs'}
        </Link>
      </div>
    );
  }

  const targetPositions = Number(job.positions_required || job.no_of_positions || job.vacancies || 1);
  const confirmedCount = Number(job.confirmed_count || 0);
  const remainingPositions = Math.max(0, targetPositions - confirmedCount);
  const mappedCount = hasLoadedMapped
    ? mappedCandidates.length
    : (job.submitted_count != null ? Number(job.submitted_count) : mappedCandidates.length);

  return (
    <div className="container-fluid p-4">
      {/* Navigation Breadcrumb */}
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <Link
          href={isStaff ? '/staff/jobs' : `/admin/jobs/${jobId}`}
          className="btn btn-link btn-sm text-decoration-none p-0 text-muted"
        >
          ← Back to {isStaff ? 'My Assigned Jobs' : `Requisition (${job.job_code})`}
        </Link>
        <span className="badge bg-light text-dark border">
          {isStaff ? 'Staff Recruiter Console' : 'Administration Console'}
        </span>
      </div>

      {/* Requisition Status Card */}
      <div className="card shadow-sm border-0 mb-4 p-4">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge bg-secondary font-monospace">{job.job_code}</span>
              <h4 className="fw-bold mb-0 text-dark">{job.title}</h4>
              <StatusBadge status={job.status} />
            </div>
            <div className="text-muted small">
              <strong>Company:</strong> {job.company?.company_name || job.company?.name || 'Unknown'} &bull; <strong>Department:</strong> {job.department?.name || job.category?.name || 'General'} &bull; <strong>Location:</strong> {job.location || [job.city?.name, job.state?.name].filter(Boolean).join(', ') || 'Not specified'}
            </div>
          </div>

          {/* Positions & Pipeline stats pills */}
          <div className="d-flex gap-3 text-center flex-wrap">
            <div className="border rounded px-3 py-2 bg-light">
              <div className="text-muted extra-small text-uppercase fw-semibold">Target</div>
              <div className="fs-5 fw-bold text-dark">{targetPositions}</div>
            </div>
            <div
              className={`border rounded px-3 py-2 bg-light ${activeTab === 'mapped' ? 'border-primary shadow-sm bg-white' : ''}`}
              role="button"
              tabIndex={0}
              onClick={() => setActiveTab('mapped')}
              style={{ cursor: 'pointer' }}
              title="Click to view Mapped Pipeline candidates"
            >
              <div className="text-muted extra-small text-uppercase fw-semibold">Mapped Pipeline</div>
              <div className="fs-5 fw-bold text-primary">{mappedCount}</div>
            </div>
            <div className="border rounded px-3 py-2 bg-light">
              <div className="text-muted extra-small text-uppercase fw-semibold">Confirmed</div>
              <div className="fs-5 fw-bold text-success">{confirmedCount}</div>
            </div>
            <div className="border rounded px-3 py-2 bg-light">
              <div className="text-muted extra-small text-uppercase fw-semibold">Remaining</div>
              <div className={`fs-5 fw-bold ${remainingPositions === 0 ? 'text-muted' : 'text-danger'}`}>
                {remainingPositions}
              </div>
            </div>
          </div>
        </div>

        {remainingPositions === 0 && (
          <div className="alert alert-success mt-3 mb-0 py-2 small">
            🎉 All positions for this job requisition have been fulfilled and confirmed!
          </div>
        )}
      </div>

      {/* Notification Alerts */}
      {message && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {message}
          <button type="button" className="btn-close" onClick={() => setMessage(null)} />
        </div>
      )}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError(null)} />
        </div>
      )}

      {/* Tabs */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white border-bottom pt-3 pb-0">
          <ul className="nav nav-tabs card-header-tabs border-0">
            <li className="nav-item">
              <button
                className={`nav-link fw-semibold ${activeTab === 'suggested' ? 'active text-primary border-primary border-bottom-0' : 'text-muted'}`}
                onClick={() => setActiveTab('suggested')}
              >
                Suggested Candidates ({suggestedCandidates.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link fw-semibold ${activeTab === 'mapped' ? 'active text-primary border-primary border-bottom-0' : 'text-muted'}`}
                onClick={() => setActiveTab('mapped')}
              >
                Mapped Pipeline ({mappedCount})
              </button>
            </li>
          </ul>
        </div>

        <div className="card-body p-4">
          {/* TAB 1: SUGGESTED CANDIDATES */}
          {activeTab === 'suggested' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div>
                  <h6 className="fw-bold mb-1">Algorithmic Candidate Matches</h6>
                  <p className="text-muted small mb-0">
                    Ranked by weighted criteria: 50% Skills, 25% Experience, 15% Location, 10% Qualification.
                  </p>
                </div>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={selectAllSuggested}
                    disabled={suggestedCandidates.length === 0}
                  >
                    {selectedCandidateIds.length === suggestedCandidates.length ? 'Deselect All' : 'Select All'}
                  </button>
                  <button
                    className="btn btn-primary btn-sm px-3"
                    disabled={selectedCandidateIds.length === 0 || actionLoading || remainingPositions === 0}
                    onClick={handleMapCandidates}
                  >
                    {actionLoading ? 'Mapping...' : `Map Selected (${selectedCandidateIds.length}) to Job`}
                  </button>
                </div>
              </div>

              {loadingList ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary spinner-border-sm" role="status" />
                  <div className="text-muted small mt-2">Calculating match scores...</div>
                </div>
              ) : suggestedCandidates.length === 0 ? (
                <div className="text-center py-5 border rounded bg-light">
                  <p className="text-muted mb-2">No unmapped candidates match this job criteria.</p>
                  <Link
                    href={isStaff ? '/staff/candidates/create' : '/admin/candidates/create'}
                    className="btn btn-outline-primary btn-sm"
                  >
                    + Register New Candidate
                  </Link>
                </div>
              ) : (
                <div className="row g-3">
                  {suggestedCandidates.map((item) => {
                    const candidate = item.candidate || item;
                    const score = item.score ?? item.matchScore ?? 0;
                    const breakdown = item.breakdown ?? {
                      skills: item.matchBreakdown?.skillsScore ?? 0,
                      experience: item.matchBreakdown?.expScore ?? 0,
                      location: item.matchBreakdown?.locScore ?? 0,
                      qualification: item.matchBreakdown?.qualScore ?? 0
                    };
                    const candId = candidate.id || item.id;
                    const isSelected = selectedCandidateIds.includes(candId);
                    const scoreColor = score >= 75 ? 'success' : score >= 50 ? 'primary' : 'warning';
                    const displayName = candidate.name || `${candidate.first_name || ''} ${candidate.last_name || ''}`.trim() || 'Candidate';

                    return (
                      <div key={candId} className="col-12 col-lg-6">
                        <div
                          className={`card h-100 border p-3 cursor-pointer transition-all ${
                            isSelected ? 'border-primary bg-primary-subtle shadow-sm' : 'bg-white'
                          }`}
                          onClick={() => toggleSelectCandidate(candId)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div className="d-flex align-items-center gap-2">
                              <input
                                type="checkbox"
                                className="form-check-input mt-0"
                                checked={isSelected}
                                onChange={() => {}} // Controlled by outer card click
                              />
                              <h6 className="fw-bold mb-0 text-dark">
                                {displayName}
                              </h6>
                            </div>
                            <span className={`badge bg-${scoreColor} px-2 py-1 fs-6`}>
                              {score}% Match
                            </span>
                          </div>

                          <div className="text-muted small mb-2">
                            <div><strong>Exp:</strong> {candidate.experience_years ?? candidate.total_experience ?? 0} years &bull; <strong>Qual:</strong> {candidate.qualification?.name || candidate.qualification || candidate.education || 'N/A'}</div>
                            <div><strong>Location:</strong> {candidate.current_location || candidate.city || 'Not specified'}</div>
                          </div>

                          {/* Match breakdown */}
                          <div className="bg-light p-2 rounded small mb-2 extra-small text-muted d-flex justify-content-between">
                            <span>Skills: {breakdown?.skills || 0}%</span>
                            <span>Exp: {breakdown?.experience || 0}%</span>
                            <span>Loc: {breakdown?.location || 0}%</span>
                            <span>Qual: {breakdown?.qualification || 0}%</span>
                          </div>

                          {(() => {
                            const rawSkills = candidate.skills || candidate.candidate_skills;
                            if (!rawSkills) return null;
                            const list = Array.isArray(rawSkills)
                              ? rawSkills.map((s) => (typeof s === 'string' ? s : s?.name || s?.skill?.name || String(s))).filter(Boolean)
                              : typeof rawSkills === 'string'
                              ? rawSkills.split(',').map((s) => s.trim()).filter(Boolean)
                              : [];
                            if (list.length === 0) return null;
                            const matchedSet = new Set((item.matchedSkills || candidate.matchedSkills || breakdown?.matchedSkills || []).map(s => String(s).toLowerCase()));
                            return (
                              <div className="mt-auto pt-2 d-flex flex-wrap gap-1">
                                {list.slice(0, 6).map((skill, idx) => {
                                  const isSkillMatch = matchedSet.has(skill.toLowerCase());
                                  return (
                                    <span
                                      key={idx}
                                      className={`badge ${isSkillMatch ? 'bg-success text-white' : 'bg-light text-secondary border'}`}
                                      title={isSkillMatch ? 'Matched Job Skill' : 'Candidate Skill'}
                                    >
                                      {isSkillMatch && '✓ '}{skill}
                                    </span>
                                  );
                                })}
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MAPPED CANDIDATES PIPELINE */}
          {activeTab === 'mapped' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">Candidate Action Management Pipeline</h6>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => { fetchMapped(true); fetchJob(); }}>
                  ↻ Refresh Pipeline
                </button>
              </div>

              {loadingList ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary spinner-border-sm" role="status" />
                  <div className="text-muted small mt-2">Loading pipeline...</div>
                </div>
              ) : mappedCandidates.length === 0 ? (
                <div className="text-center py-5 border rounded bg-light">
                  <p className="text-muted mb-2">No candidates have been mapped to this job yet.</p>
                  <button className="btn btn-primary btn-sm" onClick={() => setActiveTab('suggested')}>
                    View Suggested Candidates
                  </button>
                </div>
              ) : (
                <div className="table-responsive" style={{ minHeight: '320px' }}>
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light text-muted small text-uppercase">
                      <tr>
                        <th>Candidate</th>
                        <th>Experience</th>
                        <th>Match Score</th>
                        <th>Status</th>
                        <th>Mapped Date</th>
                        <th>Remarks / Workflow Info</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mappedCandidates.map((m) => {
                        const cand = m.candidate || {};
                        const candName = cand.name || `${cand.first_name || ''} ${cand.last_name || ''}`.trim() || 'Candidate';
                        const candExp = cand.experience_years ?? cand.total_experience;
                        const wf = m.workflow_details || {};
                        const status = m.status;

                        return (
                          <tr key={m.id}>
                            <td>
                              <div className="fw-bold text-dark">
                                {candName}
                              </div>
                              <div className="text-muted small">{cand.email}</div>
                              {cand.mobile && <div className="text-muted extra-small">{cand.mobile}</div>}
                            </td>
                            <td>{candExp != null ? `${candExp} yrs` : 'N/A'}</td>
                            <td>
                              <button
                                type="button"
                                className="badge bg-info text-dark border-0 p-2 cursor-pointer"
                                onClick={() => openMatchDetailsModal(m)}
                                title="Click to view full match score breakdown"
                                style={{ cursor: 'pointer' }}
                              >
                                {m.match_score ? `${m.match_score}% Match` : 'N/A'}
                              </button>
                            </td>
                            <td>
                              <StatusBadge status={m.status} />
                            </td>
                            <td className="small text-muted">
                              {m.created_at ? new Date(m.created_at).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="small">
                              {/* Workflow summary snippet */}
                              {status === 'interview_scheduled' && wf.interview?.scheduled_at && (
                                <div className="text-primary fw-semibold extra-small">
                                  📅 {wf.interview.round}: {new Date(wf.interview.scheduled_at).toLocaleDateString()}
                                </div>
                              )}
                              {status === 'interview_completed' && wf.interview?.feedback && (
                                <div className="text-success extra-small">
                                  ⭐ {wf.interview.rating || 5}/5: &ldquo;{wf.interview.feedback.slice(0, 35)}...&rdquo;
                                </div>
                              )}
                              {status === 'offer_released' && wf.offer?.offered_ctc && (
                                <div className="text-warning-emphasis fw-semibold extra-small">
                                  💰 CTC: ₹{wf.offer.offered_ctc} (Joining: {wf.offer.joining_date})
                                </div>
                              )}
                              {status === 'confirmed' && (
                                <div className="text-success fw-semibold extra-small">
                                  🔒 Hired &amp; Confirmed{m.joining_date ? ` (Joining: ${new Date(m.joining_date).toLocaleDateString()})` : ''}
                                </div>
                              )}
                              {['rejected', 'withdrawn'].includes(status) && (wf.rejection_reason || wf.withdrawal_reason) && (
                                <div className="text-danger extra-small">
                                  Reason: {wf.rejection_reason || wf.withdrawal_reason}
                                </div>
                              )}
                              <div className="text-muted extra-small text-truncate" style={{ maxWidth: '220px' }}>
                                {m.company_remark || m.company_remarks || '-'}
                              </div>
                            </td>
                            <td className="text-end">
                              {/* CONTEXT-BASED ACTION DROPDOWN */}
                              <div className="position-relative d-inline-block text-start">
                                {status === 'confirmed' ? (
                                  <div className="btn-group btn-group-sm">
                                    <Link
                                      href={`/admin/candidates/${cand.id}`}
                                      className="btn btn-outline-secondary btn-sm"
                                      title="View Candidate Profile"
                                    >
                                      Profile
                                    </Link>
                                    <button
                                      type="button"
                                      className="btn btn-outline-success btn-sm fw-semibold"
                                      onClick={() => openHistoryModal(m)}
                                      title="Candidate is Confirmed & Locked. View Audit History"
                                    >
                                      🔒 Locked
                                    </button>
                                  </div>
                                ) : (
                                  <div className={`btn-group btn-group-sm ${dropdownPosition?.openUp && openDropdownId === m.id ? 'dropup' : ''}`}>
                                    <button
                                      id={`action-btn-${m.id}`}
                                      type="button"
                                      className="btn btn-outline-primary btn-sm dropdown-toggle fw-semibold"
                                      onClick={(e) => handleToggleDropdown(m.id, e)}
                                      aria-expanded={openDropdownId === m.id}
                                    >
                                      Actions
                                    </button>

                                    {openDropdownId === m.id && (
                                      <>
                                        {/* Invisible backdrop to dismiss dropdown */}
                                        <div
                                          className="position-fixed"
                                          style={{ inset: 0, zIndex: 1055 }}
                                          onClick={() => {
                                            setOpenDropdownId(null);
                                            setDropdownPosition(null);
                                          }}
                                        />

                                        {/* Viewport-Anchored Dropdown / Dropup Menu */}
                                        <ul
                                          className="dropdown-menu show shadow-lg border py-1"
                                          style={{
                                            position: 'fixed',
                                            top: dropdownPosition?.top || 'auto',
                                            bottom: dropdownPosition?.bottom || 'auto',
                                            right: dropdownPosition?.right || '16px',
                                            zIndex: 1060,
                                            minWidth: '220px',
                                            maxWidth: 'calc(100vw - 32px)',
                                            maxHeight: dropdownPosition?.maxHeight || '320px',
                                            overflowY: 'auto',
                                            borderRadius: '8px',
                                            boxShadow: dropdownPosition?.openUp
                                              ? '0 -8px 24px rgba(0,0,0,0.18)'
                                              : '0 8px 24px rgba(0,0,0,0.18)'
                                          }}
                                        >
                                          {/* Standard View Profile */}
                                          <li>
                                            <Link
                                              href={`/admin/candidates/${cand.id}`}
                                              className="dropdown-item small py-1"
                                              onClick={() => setOpenDropdownId(null)}
                                            >
                                              👤 View Profile
                                            </Link>
                                          </li>

                                          {/* SUBMITTED STATUS ACTIONS */}
                                          {status === 'submitted' && (
                                            <>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openMatchDetailsModal(m)}
                                                >
                                                  🎯 View Match Details
                                                </button>
                                              </li>
                                              <li><hr className="dropdown-divider my-1" /></li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-primary fw-semibold"
                                                  onClick={() => openActionModal(m, 'shortlist')}
                                                >
                                                  ⭐ Shortlist Candidate
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openActionModal(m, 'add_remarks')}
                                                >
                                                  📝 Add Remarks
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-danger"
                                                  onClick={() => openActionModal(m, 'withdraw')}
                                                >
                                                  🚫 Withdraw Candidate
                                                </button>
                                              </li>
                                            </>
                                          )}

                                          {/* SHORTLISTED STATUS ACTIONS */}
                                          {status === 'shortlisted' && (
                                            <>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openMatchDetailsModal(m)}
                                                >
                                                  🎯 View Match Details
                                                </button>
                                              </li>
                                              <li><hr className="dropdown-divider my-1" /></li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-primary fw-semibold"
                                                  onClick={() => openActionModal(m, 'schedule_interview')}
                                                >
                                                  📅 Schedule Interview
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openActionModal(m, 'add_remarks')}
                                                >
                                                  📝 Add Remarks
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-danger"
                                                  onClick={() => openActionModal(m, 'reject')}
                                                >
                                                  ❌ Reject Candidate
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-danger"
                                                  onClick={() => openActionModal(m, 'withdraw')}
                                                >
                                                  🚫 Withdraw Candidate
                                                </button>
                                              </li>
                                            </>
                                          )}

                                          {/* INTERVIEW SCHEDULED ACTIONS */}
                                          {status === 'interview_scheduled' && (
                                            <>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-primary fw-semibold"
                                                  onClick={() => openActionModal(m, 'complete_interview')}
                                                >
                                                  ✓ Mark Interview Completed
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openActionModal(m, 'reschedule_interview')}
                                                >
                                                  🔄 Reschedule Interview
                                                </button>
                                              </li>
                                              <li><hr className="dropdown-divider my-1" /></li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-danger"
                                                  onClick={() => openActionModal(m, 'reject')}
                                                >
                                                  ❌ Reject Candidate
                                                </button>
                                              </li>
                                            </>
                                          )}

                                          {/* INTERVIEW COMPLETED ACTIONS */}
                                          {status === 'interview_completed' && (
                                            <>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openActionModal(m, 'view_feedback')}
                                                >
                                                  📋 View Interview Feedback
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openActionModal(m, 'complete_interview')}
                                                >
                                                  💬 Add/Update Feedback
                                                </button>
                                              </li>
                                              <li><hr className="dropdown-divider my-1" /></li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-success fw-semibold"
                                                  onClick={() => openActionModal(m, 'select')}
                                                >
                                                  🎉 Select Candidate
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-primary"
                                                  onClick={() => openActionModal(m, 'next_interview')}
                                                >
                                                  ⏭ Move to Next Interview
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-danger"
                                                  onClick={() => openActionModal(m, 'reject')}
                                                >
                                                  ❌ Reject Candidate
                                                </button>
                                              </li>
                                            </>
                                          )}

                                          {/* SELECTED ACTIONS */}
                                          {status === 'selected' && (
                                            <>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-primary fw-semibold"
                                                  onClick={() => openActionModal(m, 'initiate_offer')}
                                                >
                                                  💼 Initiate Job Offer
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openActionModal(m, 'add_remarks')}
                                                >
                                                  📝 Add Remarks
                                                </button>
                                              </li>
                                              <li><hr className="dropdown-divider my-1" /></li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-danger"
                                                  onClick={() => openActionModal(m, 'reject')}
                                                >
                                                  ❌ Reject Selection
                                                </button>
                                              </li>
                                            </>
                                          )}

                                          {/* OFFER RELEASED ACTIONS */}
                                          {status === 'offer_released' && (
                                            <>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openActionModal(m, 'view_offer')}
                                                >
                                                  📄 View Offer Details
                                                </button>
                                              </li>
                                              <li><hr className="dropdown-divider my-1" /></li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-success fw-semibold"
                                                  onClick={() => openActionModal(m, 'accept_offer')}
                                                >
                                                  🤝 Mark Offer Accepted
                                                </button>
                                              </li>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1 text-danger"
                                                  onClick={() => openActionModal(m, 'reject')}
                                                >
                                                  ❌ Mark Offer Rejected
                                                </button>
                                              </li>
                                            </>
                                          )}

                                          {/* REJECTED / WITHDRAWN ACTIONS */}
                                          {['rejected', 'withdrawn'].includes(status) && (
                                            <>
                                              <li>
                                                <button
                                                  className="dropdown-item small py-1"
                                                  onClick={() => openActionModal(m, 'view_remarks')}
                                                >
                                                  💬 View Status Remarks
                                                </button>
                                              </li>
                                            </>
                                          )}

                                          {/* Permanent Mapping History (Always Available) */}
                                          <li><hr className="dropdown-divider my-1" /></li>
                                          <li>
                                            <button
                                              className="dropdown-item small py-1 text-dark"
                                              onClick={() => openHistoryModal(m)}
                                            >
                                              📜 View Mapping History
                                            </button>
                                          </li>
                                        </ul>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: CONTEXTUAL ACTION MODAL */}
      {activeModal === 'action' && selectedMapping && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex="-1"
          role="dialog"
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content shadow border-0">
              <div className="modal-header py-2 px-3 bg-light border-bottom">
                <h5 className="modal-title fs-6 fw-bold">
                  {modalAction === 'shortlist' && '⭐ Shortlist Candidate'}
                  {modalAction === 'schedule_interview' && '📅 Schedule Interview'}
                  {modalAction === 'reschedule_interview' && '🔄 Reschedule Interview'}
                  {modalAction === 'complete_interview' && '✓ Mark Interview Completed'}
                  {modalAction === 'next_interview' && '⏭ Move to Next Interview Round'}
                  {modalAction === 'select' && '🎉 Select Candidate for Offer'}
                  {modalAction === 'initiate_offer' && '💼 Initiate Job Offer'}
                  {modalAction === 'accept_offer' && '🤝 Confirm Candidate (Accept Offer)'}
                  {modalAction === 'reject' && '❌ Reject Candidate'}
                  {modalAction === 'withdraw' && '🚫 Withdraw Candidate Submission'}
                  {modalAction === 'add_remarks' && '📝 Add Candidate Remarks'}
                  {modalAction === 'view_feedback' && '📋 Interview Feedback Details'}
                  {modalAction === 'view_offer' && '📄 Job Offer Details'}
                  {modalAction === 'view_remarks' && '💬 Status Remarks & Notes'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setActiveModal(null)}
                  disabled={actionLoading}
                />
              </div>

              <form onSubmit={handleExecuteAction}>
                <div className="modal-body p-3">
                  {modalError && (
                    <div className="alert alert-danger py-2 small mb-3">{modalError}</div>
                  )}

                  {/* Candidate summary pill */}
                  <div className="bg-light p-2 rounded small mb-3 border">
                    <div><strong>Candidate:</strong> {selectedMapping.candidate?.name}</div>
                    <div><strong>Requisition:</strong> {job.title} ({job.job_code})</div>
                    <div><strong>Current Status:</strong> <StatusBadge status={selectedMapping.status} /></div>
                  </div>

                  {/* 1. SHORTLIST ACTION */}
                  {modalAction === 'shortlist' && (
                    <div>
                      <p className="text-muted small">
                        Shortlisting moves this candidate into the active interview queue. Proceed?
                      </p>
                      <div className="mb-2">
                        <label className="form-label small fw-semibold">Shortlist Remarks (Optional)</label>
                        <textarea
                          className="form-control form-control-sm"
                          rows="2"
                          placeholder="e.g. Strong React and full-stack experience..."
                          value={modalForm.remark}
                          onChange={(e) => setModalForm({ ...modalForm, remark: e.target.value })}
                        />
                      </div>
                    </div>
                  )}

                  {/* 2. SCHEDULE / RESCHEDULE / NEXT INTERVIEW */}
                  {['schedule_interview', 'reschedule_interview', 'next_interview'].includes(modalAction) && (
                    <div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Interview Round Name *</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="e.g. Round 1 (Technical Screening)"
                          value={modalForm.round}
                          onChange={(e) => setModalForm({ ...modalForm, round: e.target.value })}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Scheduled Date &amp; Time *</label>
                        <input
                          type="datetime-local"
                          className="form-control form-control-sm"
                          value={modalForm.scheduled_at}
                          onChange={(e) => setModalForm({ ...modalForm, scheduled_at: e.target.value })}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Interview Mode</label>
                        <select
                          className="form-select form-select-sm"
                          value={modalForm.mode}
                          onChange={(e) => setModalForm({ ...modalForm, mode: e.target.value })}
                        >
                          <option value="">-- Select Interview Mode --</option>
                          <option value="Online (Google Meet)">Online (Google Meet)</option>
                          <option value="Online (Zoom / Teams)">Online (Zoom / Teams)</option>
                          <option value="In-Person Office">In-Person Office</option>
                          <option value="Telephonic">Telephonic</option>
                        </select>
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Interviewer Name / Meeting Link</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="e.g. Lead Architect / https://meet.google.com/xyz"
                          value={modalForm.interviewer}
                          onChange={(e) => setModalForm({ ...modalForm, interviewer: e.target.value })}
                        />
                      </div>
                      <div className="mb-2">
                        <label className="form-label small fw-semibold">Instructions &amp; Notes</label>
                        <textarea
                          className="form-control form-control-sm"
                          rows="2"
                          placeholder="Candidate preparation notes or agenda..."
                          value={modalForm.notes}
                          onChange={(e) => setModalForm({ ...modalForm, notes: e.target.value })}
                        />
                      </div>
                    </div>
                  )}

                  {/* 3. COMPLETE INTERVIEW */}
                  {modalAction === 'complete_interview' && (
                    <div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Candidate Rating (1 to 5 Stars) *</label>
                        <select
                          className="form-select form-select-sm"
                          value={modalForm.rating}
                          onChange={(e) => setModalForm({ ...modalForm, rating: Number(e.target.value) })}
                        >
                          <option value="5">⭐⭐⭐⭐⭐ 5 - Exceptional Fit</option>
                          <option value="4">⭐⭐⭐⭐ 4 - Strong Fit</option>
                          <option value="3">⭐⭐⭐ 3 - Meets Requirements</option>
                          <option value="2">⭐⭐ 2 - Marginal Fit</option>
                          <option value="1">⭐ 1 - Not Recommended</option>
                        </select>
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Evaluation Feedback *</label>
                        <textarea
                          className="form-control form-control-sm"
                          rows="3"
                          placeholder="Detailed feedback regarding technical abilities, communication, problem solving..."
                          value={modalForm.feedback}
                          onChange={(e) => setModalForm({ ...modalForm, feedback: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* 4. SELECT CANDIDATE */}
                  {modalAction === 'select' && (
                    <div>
                      <p className="text-muted small">
                        Are you sure you want to select <strong>{selectedMapping.candidate?.name}</strong>? This authorizes the team to release a job offer.
                      </p>
                      <div className="mb-2">
                        <label className="form-label small fw-semibold">Selection Remarks (Optional)</label>
                        <textarea
                          className="form-control form-control-sm"
                          rows="2"
                          placeholder="Notes on hiring manager approval..."
                          value={modalForm.remark}
                          onChange={(e) => setModalForm({ ...modalForm, remark: e.target.value })}
                        />
                      </div>
                    </div>
                  )}

                  {/* 5. INITIATE OFFER */}
                  {modalAction === 'initiate_offer' && (
                    <div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Offered CTC (₹ Annual) *</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="e.g. 1200000"
                          value={modalForm.offered_ctc}
                          onChange={(e) => setModalForm({ ...modalForm, offered_ctc: e.target.value })}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Expected Joining Date *</label>
                        <input
                          type="date"
                          className="form-control form-control-sm"
                          value={modalForm.joining_date}
                          onChange={(e) => setModalForm({ ...modalForm, joining_date: e.target.value })}
                          required
                        />
                      </div>
                      <div className="mb-2">
                        <label className="form-label small fw-semibold">Offer Terms &amp; Notes</label>
                        <textarea
                          className="form-control form-control-sm"
                          rows="2"
                          placeholder="Standard probation period, relocation bonus, etc..."
                          value={modalForm.notes}
                          onChange={(e) => setModalForm({ ...modalForm, notes: e.target.value })}
                        />
                      </div>
                    </div>
                  )}

                  {/* 6. ACCEPT OFFER (CONFIRM & LOCK) */}
                  {modalAction === 'accept_offer' && (
                    <div>
                      <div className="alert alert-warning py-2 small mb-3">
                        <strong>Important:</strong> Marking the offer as accepted will transition the candidate to <strong>CONFIRMED</strong>. Confirmed candidates are permanently locked in the system and cannot be modified or withdrawn.
                      </div>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Confirmed Joining Date</label>
                        <input
                          type="date"
                          className="form-control form-control-sm"
                          value={modalForm.joining_date}
                          onChange={(e) => setModalForm({ ...modalForm, joining_date: e.target.value })}
                        />
                      </div>
                      <div className="mb-2">
                        <label className="form-label small fw-semibold">Confirmation Notes (Optional)</label>
                        <textarea
                          className="form-control form-control-sm"
                          rows="2"
                          placeholder="Offer letter signed, background verification initiated..."
                          value={modalForm.notes}
                          onChange={(e) => setModalForm({ ...modalForm, notes: e.target.value })}
                        />
                      </div>
                    </div>
                  )}

                  {/* 7. REJECT CANDIDATE */}
                  {modalAction === 'reject' && (
                    <div>
                      <div className="mb-2">
                        <label className="form-label small fw-semibold text-danger">Rejection Reason * (Mandatory)</label>
                        <textarea
                          className="form-control form-control-sm border-danger"
                          rows="3"
                          placeholder="Specific reason for rejection (required for audit trail)..."
                          value={modalForm.reason}
                          onChange={(e) => setModalForm({ ...modalForm, reason: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* 8. WITHDRAW CANDIDATE */}
                  {modalAction === 'withdraw' && (
                    <div>
                      <div className="mb-2">
                        <label className="form-label small fw-semibold text-danger">Withdrawal Reason * (Mandatory)</label>
                        <textarea
                          className="form-control form-control-sm border-danger"
                          rows="3"
                          placeholder="Specify why this candidate submission is being withdrawn..."
                          value={modalForm.reason}
                          onChange={(e) => setModalForm({ ...modalForm, reason: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* 9. ADD REMARKS */}
                  {modalAction === 'add_remarks' && (
                    <div>
                      <div className="mb-2">
                        <label className="form-label small fw-semibold">Internal Remarks / Notes *</label>
                        <textarea
                          className="form-control form-control-sm"
                          rows="3"
                          placeholder="Add update or internal notes regarding this candidate..."
                          value={modalForm.remark}
                          onChange={(e) => setModalForm({ ...modalForm, remark: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* 10. READ-ONLY VIEW FEEDBACK */}
                  {modalAction === 'view_feedback' && (
                    <div>
                      {selectedMapping.workflow_details?.interview ? (
                        <div className="border rounded p-3 bg-light">
                          <div className="mb-2">
                            <strong>Rating:</strong> ⭐ {selectedMapping.workflow_details.interview.rating || 5}/5
                          </div>
                          <div className="mb-2">
                            <strong>Round:</strong> {selectedMapping.workflow_details.interview.round}
                          </div>
                          <div className="mb-2">
                            <strong>Feedback:</strong>
                            <p className="mt-1 mb-0 text-dark bg-white p-2 border rounded">
                              {selectedMapping.workflow_details.interview.feedback || 'No feedback logged.'}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted small">No feedback available.</p>
                      )}
                    </div>
                  )}

                  {/* 11. READ-ONLY VIEW OFFER */}
                  {modalAction === 'view_offer' && (
                    <div>
                      {selectedMapping.workflow_details?.offer ? (
                        <div className="border rounded p-3 bg-light">
                          <div className="mb-2">
                            <strong>Offered CTC:</strong> ₹{selectedMapping.workflow_details.offer.offered_ctc}
                          </div>
                          <div className="mb-2">
                            <strong>Expected Joining Date:</strong> {selectedMapping.workflow_details.offer.joining_date}
                          </div>
                          <div className="mb-2">
                            <strong>Terms / Notes:</strong>
                            <p className="mt-1 mb-0 text-dark bg-white p-2 border rounded">
                              {selectedMapping.workflow_details.offer.notes || 'None'}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted small">No offer details available.</p>
                      )}
                    </div>
                  )}

                  {/* 12. READ-ONLY VIEW REMARKS */}
                  {modalAction === 'view_remarks' && (
                    <div>
                      <div className="border rounded p-3 bg-light">
                        <div className="mb-2">
                          <strong>Latest Remark:</strong>
                          <p className="mt-1 mb-2 text-dark bg-white p-2 border rounded">
                            {selectedMapping.company_remark || 'No remark provided.'}
                          </p>
                        </div>
                        {selectedMapping.workflow_details?.rejection_reason && (
                          <div className="mb-2 text-danger">
                            <strong>Rejection Reason:</strong> {selectedMapping.workflow_details.rejection_reason}
                          </div>
                        )}
                        {selectedMapping.workflow_details?.withdrawal_reason && (
                          <div className="mb-2 text-muted">
                            <strong>Withdrawal Reason:</strong> {selectedMapping.workflow_details.withdrawal_reason}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="modal-footer py-2 px-3 bg-light border-top">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setActiveModal(null)}
                    disabled={actionLoading}
                  >
                    Cancel
                  </button>

                  {!['view_feedback', 'view_offer', 'view_remarks'].includes(modalAction) && (
                    <button
                      type="submit"
                      className={`btn btn-sm ${
                        ['reject', 'withdraw'].includes(modalAction)
                          ? 'btn-danger'
                          : modalAction === 'accept_offer'
                          ? 'btn-success'
                          : 'btn-primary'
                      }`}
                      disabled={actionLoading}
                    >
                      {actionLoading ? 'Processing...' : 'Confirm Action'}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: MAPPING HISTORY TIMELINE */}
      {activeModal === 'history' && selectedMapping && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex="-1"
          role="dialog"
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" role="document">
            <div className="modal-content shadow border-0">
              <div className="modal-header py-2 px-3 bg-light border-bottom">
                <h5 className="modal-title fs-6 fw-bold">
                  📜 Permanent Candidate Mapping History
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setActiveModal(null)}
                />
              </div>

              <div className="modal-body p-3">
                <div className="bg-light p-2 rounded small mb-3 border">
                  <div><strong>Candidate Name:</strong> {selectedMapping.candidate?.name}</div>
                  <div><strong>Requisition:</strong> {job.title} ({job.job_code})</div>
                  <div><strong>Current Status:</strong> <StatusBadge status={selectedMapping.status} /></div>
                </div>

                {loadingHistory ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary spinner-border-sm" role="status" />
                    <div className="text-muted small mt-2">Loading audit history...</div>
                  </div>
                ) : historyList.length === 0 ? (
                  <div className="text-center py-4 text-muted small">
                    No history events recorded yet.
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm table-bordered align-middle mb-0">
                      <thead className="table-light extra-small text-uppercase">
                        <tr>
                          <th>Date &amp; Time</th>
                          <th>Previous Status</th>
                          <th>Updated Status</th>
                          <th>Action Performed By</th>
                          <th>Remarks / Reason</th>
                        </tr>
                      </thead>
                      <tbody className="small">
                        {historyList.map((h) => (
                          <tr key={h.id}>
                            <td className="text-muted text-nowrap">
                              {new Date(h.action_date).toLocaleString()}
                            </td>
                            <td>
                              <StatusBadge status={h.old_status} />
                            </td>
                            <td>
                              <StatusBadge status={h.new_status} />
                            </td>
                            <td className="fw-semibold text-dark">
                              {h.action_performed_by}
                            </td>
                            <td>
                              <span className="text-break">{h.remarks || '-'}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="modal-footer py-2 px-3 bg-light border-top">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveModal(null)}
                >
                  Close History
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: MATCH DETAILS BREAKDOWN */}
      {activeModal === 'match_details' && selectedMapping && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex="-1"
          role="dialog"
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" role="document">
            <div className="modal-content shadow border-0">
              <div className="modal-header py-2 px-3 bg-light border-bottom">
                <h5 className="modal-title fs-6 fw-bold">
                  🎯 Algorithmic Match Score Breakdown
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setActiveModal(null)}
                />
              </div>

              <div className="modal-body p-3">
                {loadingMatchDetails ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary spinner-border-sm" role="status" />
                    <div className="text-muted small mt-2">Calculating match breakdown...</div>
                  </div>
                ) : matchDetails ? (
                  <div>
                    {/* Header Score Card */}
                    <div className="d-flex justify-content-between align-items-center bg-light p-3 rounded mb-3 border">
                      <div>
                        <h6 className="fw-bold mb-1">{matchDetails.candidate?.name}</h6>
                        <div className="text-muted small">
                          Applied for: <strong>{matchDetails.job?.title}</strong> ({matchDetails.job?.job_code})
                        </div>
                      </div>
                      <div className="text-end">
                        <span className="badge bg-primary fs-5 px-3 py-2">
                          {matchDetails.matchScore}% Match
                        </span>
                      </div>
                    </div>

                    {/* Weighted 4-Pillar Breakdown */}
                    <h6 className="fw-bold small text-uppercase text-muted mb-2">Match Pillar Analysis</h6>
                    <div className="row g-2 mb-3 text-center">
                      <div className="col-3">
                        <div className="border p-2 rounded bg-light">
                          <div className="text-muted extra-small">Skills (50%)</div>
                          <div className="fs-6 fw-bold text-primary">{matchDetails.breakdown?.skills || 0}%</div>
                        </div>
                      </div>
                      <div className="col-3">
                        <div className="border p-2 rounded bg-light">
                          <div className="text-muted extra-small">Experience (25%)</div>
                          <div className="fs-6 fw-bold text-primary">{matchDetails.breakdown?.experience || 0}%</div>
                        </div>
                      </div>
                      <div className="col-3">
                        <div className="border p-2 rounded bg-light">
                          <div className="text-muted extra-small">Location (15%)</div>
                          <div className="fs-6 fw-bold text-primary">{matchDetails.breakdown?.location || 0}%</div>
                        </div>
                      </div>
                      <div className="col-3">
                        <div className="border p-2 rounded bg-light">
                          <div className="text-muted extra-small">Qualification (10%)</div>
                          <div className="fs-6 fw-bold text-primary">{matchDetails.breakdown?.qualification || 0}%</div>
                        </div>
                      </div>
                    </div>

                    {/* Matched & Missing Skills */}
                    <div className="mb-3">
                      <h6 className="fw-bold small mb-2">Matched Skills:</h6>
                      <div className="d-flex flex-wrap gap-1">
                        {matchDetails.matchedSkills?.length > 0 ? (
                          matchDetails.matchedSkills.map((s, idx) => (
                            <span key={idx} className="badge bg-success">
                              ✓ {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-muted small">No skill overlap found.</span>
                        )}
                      </div>
                    </div>

                    <div className="mb-3">
                      <h6 className="fw-bold small mb-2">Missing Requisition Skills:</h6>
                      <div className="d-flex flex-wrap gap-1">
                        {matchDetails.missingSkills?.length > 0 ? (
                          matchDetails.missingSkills.map((s, idx) => (
                            <span key={idx} className="badge bg-danger-subtle text-danger border border-danger-subtle">
                              ✗ {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-success small fw-semibold">All required skills matched!</span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted small">
                    Unable to load match breakdown.
                  </div>
                )}
              </div>

              <div className="modal-footer py-2 px-3 bg-light border-top">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveModal(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

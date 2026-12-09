'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../services/api';
import { downloadCandidateResume } from '../../../../services/downloadResume';
import StatusBadge from '../../../../components/ui/StatusBadge';
import { useAuth } from '../../../../context/AuthContext';
import { toast } from 'react-toastify';

export default function CandidateDetailPage() {
  const params = useParams();
  const pathname = usePathname();
  const candidateId = params.id;
  const { user } = useAuth();
  const isStaff = user?.role === 'staff' || pathname?.startsWith('/staff');
  const candidatesBasePath = isStaff ? '/staff/candidates' : '/admin/candidates';

  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  // Resume Viewer Modal State
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumePreviewUrl, setResumePreviewUrl] = useState(null);
  const [resumeMimeType, setResumeMimeType] = useState('');
  const [resumeDocxParagraphs, setResumeDocxParagraphs] = useState(null);

  // Map to Job Requisition Modal State (Multi-Select)
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [jobDropdownOpen, setJobDropdownOpen] = useState(false);
  const [jobsList, setJobsList] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [selectedJobIds, setSelectedJobIds] = useState([]);
  const [mappingSubmitting, setMappingSubmitting] = useState(false);

  const handleDownloadResume = async () => {
    if (!candidate) return;
    setDownloading(true);
    try {
      await downloadCandidateResume(candidate.id, candidate.name);
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || 'Failed to download resume');
    } finally {
      setDownloading(false);
    }
  };

  const handleOpenViewResume = async () => {
    if (!candidate) return;
    setResumeModalOpen(true);
    setResumeLoading(true);
    setResumeDocxParagraphs(null);
    if (resumePreviewUrl) {
      URL.revokeObjectURL(resumePreviewUrl);
      setResumePreviewUrl(null);
    }
    const fileNameLower = (candidate.resume_original_name || candidate.resume_path || '').toLowerCase();
    try {
      if (fileNameLower.endsWith('.docx')) {
        const res = await api.get(`/candidates/${candidate.id}/resume?preview=1`);
        if (res.data?.success && Array.isArray(res.data?.data?.paragraphs)) {
          setResumeDocxParagraphs(res.data.data.paragraphs);
          return;
        }
      }
      const res = await api.get(`/candidates/${candidate.id}/resume`, {
        responseType: 'blob'
      });
      const contentType = res.headers?.['content-type'] || res.data?.type || 'application/pdf';
      const blob = new Blob([res.data], { type: contentType });
      setResumeMimeType(contentType);
      setResumePreviewUrl(URL.createObjectURL(blob));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load resume preview');
    } finally {
      setResumeLoading(false);
    }
  };

  const handleCloseResumeModal = () => {
    setResumeModalOpen(false);
    if (resumePreviewUrl) {
      URL.revokeObjectURL(resumePreviewUrl);
      setResumePreviewUrl(null);
    }
  };

  const handleOpenMapModal = async () => {
    setMapModalOpen(true);
    setSelectedJobIds([]);
    setJobsLoading(true);
    try {
      const res = await api.get('/jobs?limit=100');
      if (res.data?.success) {
        setJobsList(res.data.data || []);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load job orders');
    } finally {
      setJobsLoading(false);
    }
  };

  const toggleJobSelection = (jobId) => {
    const idStr = String(jobId);
    setSelectedJobIds((prev) =>
      prev.includes(idStr) ? prev.filter((id) => id !== idStr) : [...prev, idStr]
    );
  };

  const handleConfirmMapJob = async (e) => {
    e.preventDefault();
    if (selectedJobIds.length === 0 || !candidate) return;
    setMappingSubmitting(true);
    try {
      await Promise.all(
        selectedJobIds.map((jobId) =>
          api.post('/mappings', {
            job_id: Number(jobId),
            candidate_ids: [Number(candidate.id)]
          })
        )
      );
      toast.success(
        `Candidate mapped to ${selectedJobIds.length} job requisition${selectedJobIds.length > 1 ? 's' : ''}!`
      );
      setMapModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to map candidate to job');
    } finally {
      setMappingSubmitting(false);
    }
  };

  const fetchCandidate = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/candidates/${candidateId}`);
      if (res.data?.success) {
        setCandidate(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load candidate profile');
    } finally {
      setLoading(false);
    }
  }, [candidateId]);

  useEffect(() => {
    fetchCandidate();
  }, [fetchCandidate]);

  if (loading) {
    return (
      <div className="container p-4 text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <div className="text-muted small mt-2">Loading candidate profile...</div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="container p-4">
        <div className="alert alert-danger">{error || 'Candidate not found'}</div>
        <Link href={candidatesBasePath} className="btn btn-outline-secondary btn-sm">
          ← Back to Candidates
        </Link>
      </div>
    );
  }

  const canEdit = user?.role === 'admin' || user?.role === 'staff';

  return (
    <div className="container py-4">
      {/* Breadcrumb */}
      <div className="mb-3">
        <Link href={candidatesBasePath} className="btn btn-link btn-sm text-decoration-none p-0 text-muted">
          ← Back to Candidates
        </Link>
      </div>

      {/* Header */}
      <div className="card shadow-sm border-0 mb-4 p-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <h1 className="h3 fw-bold mb-0">{candidate.name}</h1>
              <StatusBadge status={candidate.status} />
            </div>
            <p className="text-muted small mb-0">
              {candidate.current_designation || 'Candidate'} {candidate.current_company ? `at ${candidate.current_company}` : ''}
              {candidate.uploader && ` • Uploaded by ${candidate.uploader.name}`}
            </p>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            {canEdit && (
              <Link
                href={`${candidatesBasePath}/${candidate.id}/edit`}
                className="btn btn-outline-secondary btn-sm px-3"
              >
                ✏ Edit Profile
              </Link>
            )}
            {candidate.resume_path && (
              <button
                type="button"
                onClick={handleOpenViewResume}
                className="btn btn-outline-primary btn-sm px-3"
              >
                📄 View Resume
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenMapModal}
              className="btn btn-primary btn-sm px-3"
            >
              Map to Job Requisition →
            </button>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Profile Info */}
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 p-4 mb-4">
            <h2 className="h5 fw-bold mb-3">Professional Overview</h2>
            <div className="row g-3 small">
              <div className="col-md-6">
                <span className="text-muted d-block">Email Address:</span>
                <span className="fw-semibold">{candidate.email}</span>
              </div>
              <div className="col-md-6">
                <span className="text-muted d-block">Mobile Number:</span>
                <span className="fw-semibold">{candidate.mobile}</span>
              </div>
              <div className="col-md-6">
                <span className="text-muted d-block">Experience:</span>
                <span className="fw-semibold">{candidate.experience_years} Years</span>
              </div>
              <div className="col-md-6">
                <span className="text-muted d-block">Highest Qualification:</span>
                <span className="fw-semibold">{candidate.qualification?.name || 'N/A'}</span>
              </div>
              <div className="col-md-6">
                <span className="text-muted d-block">Current Salary:</span>
                <span className="fw-semibold">
                  {candidate.current_salary ? `₹${Number(candidate.current_salary).toLocaleString()} / yr` : 'Not Disclosed'}
                </span>
              </div>
              <div className="col-md-6">
                <span className="text-muted d-block">Expected Salary:</span>
                <span className="fw-semibold">
                  {candidate.expected_salary ? `₹${Number(candidate.expected_salary).toLocaleString()} / yr` : 'Not Disclosed'}
                </span>
              </div>
              <div className="col-md-6">
                <span className="text-muted d-block">Notice Period:</span>
                <span className="fw-semibold">{candidate.notice_period_days} Days</span>
              </div>
              <div className="col-md-6">
                <span className="text-muted d-block">Source:</span>
                <span className="fw-semibold">{candidate.source?.name || 'Direct Upload'}</span>
              </div>
            </div>

            {/* Skills */}
            <div className="mt-4 pt-3 border-top">
              <h3 className="h6 fw-bold mb-2">Technical Competencies & Ratings</h3>
              <div className="d-flex flex-wrap gap-2">
                {(!candidate.skills || candidate.skills.length === 0) ? (
                  <span className="text-muted small">No skills tagged for this profile.</span>
                ) : (
                  candidate.skills.map((s, idx) => (
                    <span
                      key={s.id || s.skill_id || s.skill?.id || idx}
                      className="badge bg-primary p-2 d-flex align-items-center gap-1"
                      style={{ fontSize: '0.85rem' }}
                    >
                      {s.skill?.name || `Skill #${s.skill_id}`}
                      <span className="text-warning">{'★'.repeat(s.rating || 3)}</span>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Location */}
            {candidate.address && (
              <div className="mt-4 pt-3 border-top">
                <h3 className="h6 fw-bold mb-1">Address & Location</h3>
                <p className="text-secondary small mb-0">
                  {candidate.address} {candidate.pincode ? `(${candidate.pincode})` : ''}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Ownership & Audit Column */}
        <div className="col-lg-4">
          <div className="card shadow-sm border-0 p-4 mb-4">
            <h2 className="h6 fw-bold mb-3">Ownership & Permissions</h2>
            <div className="small mb-3">
              <span className="text-muted d-block">Uploaded By:</span>
              <strong>{candidate.uploader?.name || 'Staff'}</strong> ({candidate.uploader?.email})
            </div>
            <div className="small mb-3">
              <span className="text-muted d-block">Created On:</span>
              <span>{new Date(candidate.created_at).toLocaleString()}</span>
            </div>
            {!canEdit && (
              <div className="alert alert-secondary small mb-0 py-2">
                ℹ Per Ruling 3.8, only the uploading staff member or an administrator may modify this candidate profile.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* VIEW RESUME MODAL */}
      {resumeModalOpen && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
          <div className="modal-dialog modal-xl modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ height: '85vh' }}>
              <div className="modal-header d-flex justify-content-between align-items-center">
                <h5 className="modal-title fw-bold mb-0">
                  Resume • {candidate.name}
                </h5>
                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadResume}
                    disabled={downloading}
                    className="btn btn-primary btn-sm"
                  >
                    {downloading ? 'Downloading...' : '⬇ Download Resume'}
                  </button>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={handleCloseResumeModal}
                    aria-label="Close"
                  />
                </div>
              </div>
              <div className="modal-body p-0 flex-grow-1 overflow-hidden bg-light d-flex align-items-center justify-content-center">
                {resumeLoading ? (
                  <div className="text-center p-4">
                    <div className="spinner-border text-primary" role="status" />
                    <div className="small text-muted mt-2">Loading resume preview...</div>
                  </div>
                ) : resumeDocxParagraphs ? (
                  <div className="w-100 h-100 overflow-auto p-4 p-md-5 bg-white">
                    <div className="mx-auto" style={{ maxWidth: '760px' }}>
                      {resumeDocxParagraphs.map((para, i) => (
                        <p key={i} className="text-dark small mb-2 lh-base">
                          {para}
                        </p>
                      ))}
                    </div>
                  </div>
                ) : resumePreviewUrl && resumeMimeType.includes('pdf') ? (
                  <iframe
                    src={resumePreviewUrl}
                    title={`Resume of ${candidate.name}`}
                    className="w-100 h-100 border-0"
                  />
                ) : resumePreviewUrl && resumeMimeType.startsWith('image/') ? (
                  <img
                    src={resumePreviewUrl}
                    alt={`Resume of ${candidate.name}`}
                    className="img-fluid max-h-100"
                    style={{ maxHeight: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <div className="text-center p-5">
                    <p className="text-muted mb-3">
                      Inline preview is not supported for this file format ({candidate.resume_original_name || 'document'}).
                    </p>
                    <button
                      type="button"
                      onClick={handleDownloadResume}
                      disabled={downloading}
                      className="btn btn-primary btn-sm"
                    >
                      {downloading ? 'Downloading...' : '⬇ Download Resume'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAP TO JOB REQUISITION MODAL */}
      {mapModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="map-candidate-modal-title"
        >
          <form
            className="w-full max-w-[95vw] sm:max-w-xl md:max-w-2xl max-h-[90dvh] bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden"
            onSubmit={handleConfirmMapJob}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200 shrink-0">
              <h5 id="map-candidate-modal-title" className="text-base sm:text-lg font-bold text-slate-900 mb-0 min-w-0 break-words">
                Map Candidate to Job Requisition
              </h5>
              <button
                type="button"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0 border-0 bg-transparent cursor-pointer leading-none text-xl"
                onClick={() => setMapModalOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6 flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="mb-3 shrink-0">
                <div className="text-xs text-slate-500">Candidate</div>
                <div className="font-bold text-slate-900 text-sm sm:text-base break-words">{candidate.name}</div>
              </div>

              <div className="flex flex-col flex-1 min-h-0">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2 shrink-0">
                  Select Job Orders * ({selectedJobIds.length} selected)
                </label>

                {/* Collapsible Dropdown Trigger */}
                <button
                  type="button"
                  onClick={() => setJobDropdownOpen((prev) => !prev)}
                  aria-expanded={jobDropdownOpen}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-left text-sm text-slate-800 transition-colors cursor-pointer shrink-0"
                >
                  <span className="truncate font-medium">
                    {jobsLoading
                      ? 'Loading job orders...'
                      : selectedJobIds.length === 0
                        ? 'Choose job orders...'
                        : `${selectedJobIds.length} job order${selectedJobIds.length === 1 ? '' : 's'} selected`}
                  </span>
                  <span
                    className={`text-slate-500 text-xs transition-transform duration-200 shrink-0 ${
                      jobDropdownOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  >
                    ▼
                  </span>
                </button>

                {/* Collapsible Multi-Select List */}
                {jobDropdownOpen && (
                  <div className="mt-2 flex-1 min-h-0 max-h-[40dvh] sm:max-h-[260px] overflow-y-auto overflow-x-hidden border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white shadow-sm">
                    {jobsLoading ? (
                      <div className="text-sm text-slate-500 p-3">Loading job orders...</div>
                    ) : jobsList.length === 0 ? (
                      <div className="text-sm text-slate-500 p-3">No active job orders available.</div>
                    ) : (
                      jobsList.map((job) => {
                        const isSelected = selectedJobIds.includes(String(job.id));
                        return (
                          <label
                            key={job.id}
                            className={`flex items-start gap-3 p-3 cursor-pointer transition-colors mb-0 w-full min-w-0 ${
                              isSelected ? 'bg-blue-600 text-white' : 'bg-white hover:bg-slate-50 text-slate-900'
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
                              checked={isSelected}
                              onChange={() => toggleJobSelection(job.id)}
                            />
                            <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3">
                              <span className="text-sm font-semibold break-words min-w-0">
                                {job.job_code} — {job.title}
                              </span>
                              {job.company?.company_name && (
                                <span
                                  className={`text-xs shrink-0 sm:text-right break-words ${
                                    isSelected ? 'text-blue-100' : 'text-slate-500'
                                  }`}
                                >
                                  {job.company.company_name}
                                </span>
                              )}
                            </div>
                          </label>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 px-4 py-3 sm:px-6 sm:py-4 border-t border-slate-200 bg-slate-50/60 shrink-0">
              <button
                type="button"
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
                onClick={() => setMapModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors border-0 cursor-pointer"
                disabled={mappingSubmitting || jobsLoading || selectedJobIds.length === 0}
              >
                {mappingSubmitting ? 'Mapping...' : `Map to ${selectedJobIds.length || ''} Job${selectedJobIds.length === 1 ? '' : 's'}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}


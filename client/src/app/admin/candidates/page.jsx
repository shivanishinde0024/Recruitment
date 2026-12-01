'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import api from '../../../services/api';
import { downloadCandidateResume } from '../../../services/downloadResume';
import DataTable from '../../../components/tables/DataTable';
import FilterBar from '../../../components/forms/FilterBar';
import StatusBadge from '../../../components/ui/StatusBadge';
import { useAuth } from '../../../context/AuthContext';

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Available', value: 'available' },
  { label: 'Mapped', value: 'mapped' },
  { label: 'Placed', value: 'placed' },
  { label: 'Inactive / Unavailable', value: 'inactive' }
];

export default function AdminCandidatesPage() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isStaff = user?.role === 'staff' || pathname?.startsWith('/staff');
  const candidatesBasePath = isStaff ? '/staff/candidates' : '/admin/candidates';

  const [candidates, setCandidates] = useState([]);
  const [pageSize, setPageSize] = useState(25);
  const [meta, setMeta] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);
  const [actionError, setActionError] = useState(null);

  // Status updating state
  const [togglingId, setTogglingId] = useState(null);

  // Modal: Map to Job
  const [mapModalCandidate, setMapModalCandidate] = useState(null);
  const [activeJobs, setActiveJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [selectedJobIds, setSelectedJobIds] = useState([]);
  const [jobSearchTerm, setJobSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [mappingSubmitting, setMappingSubmitting] = useState(false);

  // Modal: Mapping History
  const [historyCandidate, setHistoryCandidate] = useState(null);
  const [mappingHistory, setMappingHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const handleDownloadResume = async (row) => {
    setDownloadingId(row.id);
    setActionError(null);
    try {
      await downloadCandidateResume(row.id, row.name);
    } catch (err) {
      setActionError(err?.response?.data?.message || err?.message || 'Failed to download resume');
    } finally {
      setDownloadingId(null);
    }
  };

  const fetchCandidates = useCallback(async (page = 1, currentLimit = pageSize) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(currentLimit)
      });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const res = await api.get(`/candidates?${params.toString()}`);
      if (res.data?.success) {
        setCandidates(res.data.data || []);
        if (res.data.meta) setMeta(res.data.meta);
      }
    } catch (err) {
      console.error('Failed to load candidates:', err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, pageSize]);

  useEffect(() => {
    fetchCandidates(1, pageSize);
  }, [fetchCandidates, pageSize]);

  // Toggle Available / Unavailable
  const handleToggleAvailability = async (candidate, targetAvailable) => {
    setTogglingId(candidate.id);
    setActionNotice(null);
    setActionError(null);
    try {
      const res = await api.patch(`/candidates/${candidate.id}/availability`, {
        is_available: targetAvailable,
        status: targetAvailable ? 'available' : 'inactive'
      });
      if (res.data?.success) {
        setActionNotice(`Candidate '${candidate.name}' is now set to ${targetAvailable ? 'Available' : 'Unavailable'}.`);
        fetchCandidates(meta.page);
      }
    } catch (err) {
      setActionError(err?.response?.data?.message || err?.message || 'Failed to update candidate availability');
    } finally {
      setTogglingId(null);
    }
  };

  // Open Map to Job modal
  const openMapModal = async (candidate) => {
    setMapModalCandidate(candidate);
    setSelectedJobIds([]);
    setJobSearchTerm('');
    setIsDropdownOpen(false);
    setLoadingJobs(true);
    setActionError(null);
    try {
      const res = await api.get('/jobs?limit=50&status=open,in_progress');
      if (res.data?.success) {
        setActiveJobs(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch open jobs:', err);
      setActionError('Could not fetch active jobs for mapping');
    } finally {
      setLoadingJobs(false);
    }
  };

  // Toggle job selection for multi-job mapping
  const toggleSelectJob = (jobId) => {
    setSelectedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  // Submit candidate to multiple job mappings
  const handleConfirmMapping = async () => {
    if (selectedJobIds.length === 0 || !mapModalCandidate) return;
    setMappingSubmitting(true);
    setActionError(null);
    setActionNotice(null);
    try {
      // Map candidate to each selected job
      const mappingPromises = selectedJobIds.map((jobId) =>
        api.post('/mappings', {
          job_id: Number(jobId),
          candidate_ids: [Number(mapModalCandidate.id)]
        })
      );
      await Promise.all(mappingPromises);
      setActionNotice(
        `Successfully mapped ${mapModalCandidate.name} to ${selectedJobIds.length} job requisition${
          selectedJobIds.length > 1 ? 's' : ''
        }.`
      );
      setMapModalCandidate(null);
      setSelectedJobIds([]);
      fetchCandidates(meta.page);
    } catch (err) {
      setActionError(err?.response?.data?.message || err?.message || 'Failed to map candidate to selected jobs');
    } finally {
      setMappingSubmitting(false);
    }
  };

  // Open Mapping History modal
  const openHistoryModal = async (candidate) => {
    setHistoryCandidate(candidate);
    setMappingHistory([]);
    setLoadingHistory(true);
    try {
      const res = await api.get(`/candidates/${candidate.id}/mappings`);
      if (res.data?.success) {
        setMappingHistory(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch mapping history:', err);
      setActionError('Could not fetch mapping history');
    } finally {
      setLoadingHistory(false);
    }
  };

  const columns = [
    {
      header: 'Candidate Name',
      key: 'name',
      render: (row) => (
        <div>
          <Link href={`${candidatesBasePath}/${row.id}`} className="fw-semibold text-primary text-decoration-none">
            {row.name}
          </Link>
          <div className="text-muted small">
            {row.current_designation || 'Specialist'} {row.current_company ? `at ${row.current_company}` : ''}
          </div>
        </div>
      )
    },
    {
      header: 'Contact',
      key: 'email',
      render: (row) => (
        <div className="small">
          <div>{row.email}</div>
          <div className="text-muted">{row.mobile}</div>
        </div>
      )
    },
    {
      header: 'Experience & Notice',
      key: 'experience_years',
      render: (row) => (
        <div className="small">
          <div><strong>{row.experience_years}</strong> Years</div>
          <div className="text-muted">{row.notice_period_days} Days Notice</div>
        </div>
      )
    },
    {
      header: 'Key Skills',
      key: 'skills',
      render: (row) => (
        <div className="d-flex flex-wrap gap-1" style={{ maxWidth: '220px' }}>
          {(!row.skills || row.skills.length === 0) ? (
            <span className="text-muted small">-</span>
          ) : (
            row.skills.slice(0, 3).map((s, idx) => (
              <span key={s.id || s.skill_id || s.skill?.id || idx} className="badge bg-light text-dark border" style={{ fontSize: '0.7rem' }}>
                {s.skill?.name || 'Skill'}
              </span>
            ))
          )}
          {row.skills?.length > 3 && (
            <span className="badge bg-secondary" style={{ fontSize: '0.7rem' }}>
              +{row.skills.length - 3}
            </span>
          )}
        </div>
      )
    },
    {
      header: 'Status & Availability',
      key: 'status',
      render: (row) => {
        const isUnavailable = row.status === 'inactive' || row.deleted_at;
        return (
          <div className="d-flex flex-column gap-1 align-items-start">
            <StatusBadge status={row.status} />
            <div className="btn-group btn-group-sm mt-1" role="group" aria-label="Availability Toggle">
              <button
                type="button"
                className={`btn btn-xs py-0 px-2 ${!isUnavailable ? 'btn-success text-white' : 'btn-outline-secondary'}`}
                style={{ fontSize: '0.72rem' }}
                onClick={() => handleToggleAvailability(row, true)}
                disabled={togglingId === row.id || !isUnavailable}
                title="Mark as Available"
              >
                Available
              </button>
              <button
                type="button"
                className={`btn btn-xs py-0 px-2 ${isUnavailable ? 'btn-danger text-white' : 'btn-outline-secondary'}`}
                style={{ fontSize: '0.72rem' }}
                onClick={() => handleToggleAvailability(row, false)}
                disabled={togglingId === row.id || isUnavailable}
                title="Mark as Unavailable / Inactive"
              >
                Unavailable
              </button>
            </div>
          </div>
        );
      }
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="d-flex flex-wrap gap-1 align-items-center">
          <Link
            href={`${candidatesBasePath}/${row.id}`}
            className="btn btn-sm btn-outline-primary py-1 px-2"
            title="View Complete Profile"
          >
            Profile
          </Link>
          <Link
            href={`${candidatesBasePath}/${row.id}/edit`}
            className="btn btn-sm btn-outline-secondary py-1 px-2"
            title="Edit Candidate Information"
          >
            ✏ Edit
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-outline-info text-dark py-1 px-2"
            onClick={() => openMapModal(row)}
            title="Map Candidate to Job Profile"
          >
            🎯 Map to Job
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-dark py-1 px-2"
            onClick={() => openHistoryModal(row)}
            title="View Mapping History"
          >
            📜 History
          </button>
          {row.resume_path && (
            <button
              type="button"
              onClick={() => handleDownloadResume(row)}
              disabled={downloadingId === row.id}
              className="btn btn-sm btn-outline-secondary py-1 px-2"
              title="Download Resume"
            >
              {downloadingId === row.id ? '⏳' : '📄'}
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1">
            Candidate Talent Pool
            {meta.total > 0 && (
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle ms-2 fs-6">
                {meta.total} Total
              </span>
            )}
          </h1>
          <p className="text-muted small mb-0">
            Search, screen, and map qualified talent to open client requisitions.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link href={`${candidatesBasePath}/bulk`} className="btn btn-outline-primary">
            ⬆ Bulk Import (Excel/Zip)
          </Link>
          <Link href={`${candidatesBasePath}/create`} className="btn btn-primary px-3">
            + Add Candidate
          </Link>
        </div>
      </div>

      {/* Notifications */}
      {actionNotice && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {actionNotice}
          <button
            type="button"
            className="btn-close"
            onClick={() => setActionNotice(null)}
            aria-label="Close"
          />
        </div>
      )}

      {actionError && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {actionError}
          <button
            type="button"
            className="btn-close"
            onClick={() => setActionError(null)}
            aria-label="Close"
          />
        </div>
      )}

      {/* Filter Bar & Controls */}
      <div className="card shadow-sm border-0 mb-3 p-3">
        <FilterBar
          search={search}
          onSearchChange={(s) => setSearch(s)}
          filters={[
            {
              name: 'status',
              label: 'Status',
              options: STATUS_OPTIONS,
              value: statusFilter,
              onChange: (val) => setStatusFilter(val)
            }
          ]}
        />
      </div>

      {/* Table Controls (Total Count & Page Size) */}
      <div className="d-flex justify-content-between align-items-center mb-2 px-1">
        <div className="small text-muted">
          Showing <strong>{candidates.length}</strong> of <strong>{meta.total || candidates.length}</strong> candidates
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted">Rows per page:</span>
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={pageSize}
            onChange={(e) => {
              const newSize = Number(e.target.value);
              setPageSize(newSize);
              fetchCandidates(1, newSize);
            }}
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </div>
      </div>

      {/* Candidates Table */}
      <div className="card shadow-sm border-0">
        <DataTable
          columns={columns}
          data={candidates}
          loading={loading}
          pagination={meta}
          meta={meta}
          onPageChange={(p) => fetchCandidates(p, pageSize)}
          emptyMessage="No candidate profiles found matching your query."
        />
      </div>

      {/* Modal: Map to Job Profile */}
      {mapModalCandidate && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow border-0">
              <div className="modal-header">
                <div>
                  <h5 className="modal-title fw-bold mb-0">Map Candidate to Job Profile</h5>
                  <small className="text-muted">Select an active job requisition to map this candidate profile</small>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setMapModalCandidate(null)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body p-4">
                <div className="card bg-light border-0 p-3 mb-3">
                  <div className="row g-2 small">
                    <div className="col-md-6">
                      <span className="text-muted d-block">Candidate:</span>
                      <strong>{mapModalCandidate.name}</strong> ({mapModalCandidate.email})
                    </div>
                    <div className="col-md-3">
                      <span className="text-muted d-block">Current Role:</span>
                      <strong>{mapModalCandidate.current_designation || 'Specialist'}</strong>
                    </div>
                    <div className="col-md-3">
                      <span className="text-muted d-block">Experience:</span>
                      <strong>{mapModalCandidate.experience_years} Years</strong>
                    </div>
                  </div>
                </div>

                <div className="mb-3 position-relative">
                  <label className="form-label small fw-semibold">Select Open Job Requisitions (Multi-Select) *</label>

                  {loadingJobs ? (
                    <div className="text-center py-3 text-muted small">
                      <div className="spinner-border spinner-border-sm text-primary me-2" role="status" />
                      Loading active jobs...
                    </div>
                  ) : activeJobs.length === 0 ? (
                    <div className="alert alert-warning small mb-0">
                      No open or in-progress jobs found to map.
                    </div>
                  ) : (
                    <div>
                      {/* Responsive Custom Multi-Select Dropdown Button */}
                      <button
                        type="button"
                        onClick={() => setIsDropdownOpen((prev) => !prev)}
                        className={`form-select text-start d-flex justify-content-between align-items-center py-2 px-3 ${
                          selectedJobIds.length > 0 ? 'border-primary' : ''
                        }`}
                        style={{ height: 'auto', minHeight: '44px', whiteSpace: 'normal', wordBreak: 'break-word' }}
                      >
                        <div className="pe-2" style={{ maxWidth: '92%' }}>
                          {selectedJobIds.length > 0 ? (
                            <div className="d-flex flex-wrap gap-1 align-items-center">
                              <span className="badge bg-primary me-1">{selectedJobIds.length} Job{selectedJobIds.length > 1 ? 's' : ''} Selected</span>
                              {selectedJobIds.slice(0, 2).map((jId) => {
                                const job = activeJobs.find((j) => String(j.id) === String(jId));
                                return (
                                  <span key={jId} className="badge bg-light text-dark border" style={{ fontSize: '0.72rem' }}>
                                    {job?.job_code || `JOB-${jId}`}
                                  </span>
                                );
                              })}
                              {selectedJobIds.length > 2 && (
                                <span className="badge bg-secondary" style={{ fontSize: '0.72rem' }}>
                                  +{selectedJobIds.length - 2} more
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted">-- Choose Job Requisition(s) --</span>
                          )}
                        </div>
                      </button>

                      {/* Dropdown Menu - Constrained Strictly Inside Frame */}
                      {isDropdownOpen && (
                        <div
                          className="card shadow position-absolute w-100 mt-1 border"
                          style={{
                            zIndex: 1060,
                            maxHeight: '340px',
                            maxWidth: '100%',
                            boxSizing: 'border-box'
                          }}
                        >
                          {/* Search & Bulk Select Controls */}
                          <div className="p-2 border-bottom bg-light">
                            <div className="input-group input-group-sm mb-2">
                              <span className="input-group-text bg-white">🔍</span>
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Search by title, job code, or company..."
                                value={jobSearchTerm}
                                onChange={(e) => setJobSearchTerm(e.target.value)}
                                autoFocus
                              />
                              {jobSearchTerm && (
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() => setJobSearchTerm('')}
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                            <div className="d-flex justify-content-between align-items-center small px-1">
                              <span className="text-muted">
                                <strong>{selectedJobIds.length}</strong> of {activeJobs.length} selected
                              </span>
                              <div className="d-flex gap-2">
                                <button
                                  type="button"
                                  className="btn btn-link btn-xs p-0 text-decoration-none"
                                  onClick={() => setSelectedJobIds(activeJobs.map((j) => j.id))}
                                >
                                  Select All
                                </button>
                                <span className="text-muted">|</span>
                                <button
                                  type="button"
                                  className="btn btn-link btn-xs p-0 text-decoration-none text-danger"
                                  onClick={() => setSelectedJobIds([])}
                                >
                                  Clear
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Options List with Checkboxes */}
                          <div
                            style={{
                              maxHeight: '230px',
                              overflowY: 'auto',
                              overflowX: 'hidden'
                            }}
                          >
                            {activeJobs
                              .filter((job) => {
                                if (!jobSearchTerm) return true;
                                const term = jobSearchTerm.toLowerCase();
                                const title = (job.custom_title || job.title?.name || '').toLowerCase();
                                const code = (job.job_code || '').toLowerCase();
                                const company = (job.company?.company_name || '').toLowerCase();
                                return title.includes(term) || code.includes(term) || company.includes(term);
                              })
                              .map((job) => {
                                const isChecked = selectedJobIds.includes(job.id);
                                return (
                                  <div
                                    key={job.id}
                                    onClick={() => toggleSelectJob(job.id)}
                                    className={`p-2 px-3 border-bottom cursor-pointer text-break transition d-flex align-items-start gap-2 ${
                                      isChecked
                                        ? 'bg-primary-subtle'
                                        : 'bg-white hover-bg-light'
                                    }`}
                                    style={{
                                      cursor: 'pointer',
                                      wordBreak: 'break-word',
                                      overflowWrap: 'anywhere'
                                    }}
                                  >
                                    <div className="pt-1">
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={() => toggleSelectJob(job.id)}
                                        className="form-check-input"
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                      <div className={`fw-semibold small mb-1 ${isChecked ? 'text-primary' : 'text-dark'}`} style={{ wordBreak: 'break-word' }}>
                                        {job.custom_title || job.title?.name || 'Requisition'}
                                      </div>
                                      <div
                                        className="d-flex flex-wrap align-items-center gap-1 text-muted"
                                        style={{ fontSize: '0.75rem', wordBreak: 'break-word' }}
                                      >
                                        <span className={`badge ${isChecked ? 'bg-primary text-white' : 'bg-secondary text-white'}`}>
                                          {job.job_code || `JOB-${job.id}`}
                                        </span>
                                        <span>{job.company?.company_name || 'Direct Client'}</span>
                                        <span>•</span>
                                        <span>{job.positions_required || 1} Positions</span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            {activeJobs.filter((job) => {
                              if (!jobSearchTerm) return true;
                              const term = jobSearchTerm.toLowerCase();
                              const title = (job.custom_title || job.title?.name || '').toLowerCase();
                              const code = (job.job_code || '').toLowerCase();
                              const company = (job.company?.company_name || '').toLowerCase();
                              return title.includes(term) || code.includes(term) || company.includes(term);
                            }).length === 0 && (
                              <div className="p-3 text-center text-muted small">
                                No matching job requisitions found.
                              </div>
                            )}
                          </div>

                          <div className="p-2 border-top bg-light text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-primary py-0 px-3"
                              onClick={() => setIsDropdownOpen(false)}
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="form-text small mt-2">
                    Select one or more jobs. The candidate will be mapped to all selected job requisitions for company review.
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMapModalCandidate(null)}
                  disabled={mappingSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm px-3"
                  onClick={handleConfirmMapping}
                  disabled={mappingSubmitting || selectedJobIds.length === 0}
                >
                  {mappingSubmitting
                    ? 'Mapping Candidate...'
                    : `Confirm Mapping (${selectedJobIds.length} Job${selectedJobIds.length !== 1 ? 's' : ''})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Mapping History */}
      {historyCandidate && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow border-0">
              <div className="modal-header">
                <div>
                  <h5 className="modal-title fw-bold mb-0">Mapping History</h5>
                  <small className="text-muted">
                    Candidate: <strong>{historyCandidate.name}</strong> ({historyCandidate.email})
                  </small>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setHistoryCandidate(null)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body p-0">
                {loadingHistory ? (
                  <div className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary" role="status" />
                    <div className="text-muted small mt-2">Loading mapping timeline...</div>
                  </div>
                ) : mappingHistory.length === 0 ? (
                  <div className="text-center py-5 text-muted small">
                    No mapping records found for this candidate yet.
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light small">
                        <tr>
                          <th>Job Code & Title</th>
                          <th>Company</th>
                          <th>Match Score</th>
                          <th>Status / Stage</th>
                          <th>Submitted Date</th>
                          <th>Company Remark</th>
                        </tr>
                      </thead>
                      <tbody className="small">
                        {mappingHistory.map((m) => (
                          <tr key={m.id}>
                            <td>
                              <div className="fw-semibold text-primary">{m.job_title}</div>
                              <span className="text-muted" style={{ fontSize: '0.75rem' }}>{m.job_code}</span>
                            </td>
                            <td>{m.company_name}</td>
                            <td>
                              <span className="badge bg-light text-dark border">
                                {m.match_score != null ? `${m.match_score}%` : 'N/A'}
                              </span>
                            </td>
                            <td>
                              <StatusBadge status={m.status} />
                            </td>
                            <td className="text-muted">
                              {m.created_at ? new Date(m.created_at).toLocaleDateString() : 'N/A'}
                            </td>
                            <td>
                              <span className="text-secondary">
                                {m.company_remark || 'None'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setHistoryCandidate(null)}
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

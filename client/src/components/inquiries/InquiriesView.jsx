'use client';

import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function InquiriesView({
  role = 'admin',
  initialCategory = 'ALL',
  lockCategory = false,
  title = 'Inquiries & Leads',
  subtitle = 'Incoming career roadmap inquiries, certifications, candidate placement profiles, and corporate talent requests'
}) {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [courseOptions, setCourseOptions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedLead, setSelectedLead] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (categoryFilter !== 'ALL') params.append('category', categoryFilter);
      if (courseFilter !== 'ALL') params.append('course', courseFilter);
      if (statusFilter !== 'ALL') params.append('status', statusFilter);

      const res = await api.get(`/sqa/leads?${params.toString()}`);
      if (res.data?.success) {
        const rawLeads = res.data.data || [];
        const fetchedLeads =
          categoryFilter === 'Tool Inquiry'
            ? rawLeads
            : rawLeads.filter(
                (l) => (l.serviceCategory || '').trim().toLowerCase() !== 'tool inquiry'
              );
        setLeads(fetchedLeads);
        if (categoryFilter !== 'ALL' && courseFilter === 'ALL') {
          const uniqueCourses = Array.from(
            new Set(fetchedLeads.map((l) => (l.subStream || '').trim()).filter(Boolean))
          ).sort();
          setCourseOptions(uniqueCourses);
        }
        if (res.data.meta?.stats) {
          setStats(res.data.meta.stats);
        }
      }
    } catch (err) {
      console.error('Failed to load inquiries:', err);
      toast.error('Failed to load inquiries.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, courseFilter, statusFilter]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleUpdateStatus = async (leadId, newStatus) => {
    setUpdatingId(leadId);
    try {
      await api.patch(`/sqa/leads/${leadId}/status`, { status: newStatus });
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
      );
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead((prev) => ({ ...prev, status: newStatus }));
      }
      toast.success(`Inquiry status updated to ${newStatus}`);
    } catch (err) {
      toast.error('Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (!window.confirm(`Are you sure you want to delete inquiry ${leadId}?`)) return;
    setDeletingId(leadId);
    try {
      await api.delete(`/sqa/leads/${leadId}`);
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      if (selectedLead?.id === leadId) setSelectedLead(null);
      toast.success('Inquiry deleted successfully.');
    } catch (err) {
      toast.error('Failed to delete inquiry.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = async () => {
    try {
      toast.info('Preparing inquiries CSV export...');
      const res = await api.get('/sqa/leads/export', { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `SQA_Inquiries_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('CSV downloaded successfully.');
    } catch (err) {
      toast.error('Failed to export CSV.');
    }
  };

  const getRequestTypeInfo = (category = '', subStream = '') => {
    const cat = category.toLowerCase();
    const sub = subStream.toLowerCase();

    if (cat.includes('roadmap')) {
      return {
        label: 'Career Roadmap',
        icon: '🧭',
        badgeClass: 'badge bg-success-subtle text-success border border-success-subtle'
      };
    }
    if (cat.includes('design') || cat.includes('media') || cat.includes('spatial')) {
      return {
        label: 'Creative Design & Media',
        icon: '🎨',
        badgeClass: 'badge bg-secondary-subtle text-dark border border-secondary-subtle'
      };
    }
    if (cat.includes('certification') || cat.includes('ai') || cat.includes('analytic') || cat.includes('engineering') || cat.includes('emerging') || cat.includes('tech')) {
      return {
        label: 'Skill Certification',
        icon: '🎓',
        badgeClass: 'badge bg-info-subtle text-info border border-info-subtle'
      };
    }
    if (cat.includes('placement') || cat.includes('internship') || sub.includes('matching') || sub.includes('profile')) {
      return {
        label: 'Placement Application',
        icon: '💼',
        badgeClass: 'badge bg-primary-subtle text-primary border border-primary-subtle'
      };
    }
    if (cat.includes('start-up') || cat.includes('startup') || cat.includes('venture') || cat.includes('market research')) {
      return {
        label: 'Start-up & Research',
        icon: '🚀',
        badgeClass: 'badge bg-warning-subtle text-warning-emphasis border border-warning-subtle'
      };
    }
    if (cat.includes('soft') || cat.includes('personality') || cat.includes('interview')) {
      return {
        label: 'Soft Skills Lab',
        icon: '🗣️',
        badgeClass: 'badge bg-secondary-subtle text-secondary border border-secondary-subtle'
      };
    }
    if (cat.includes('tool')) {
      return {
        label: 'Tool Inquiry',
        icon: '🛠️',
        badgeClass: 'badge bg-info-subtle text-info-emphasis border border-info-subtle'
      };
    }
    return {
      label: category || 'General Inquiry',
      icon: '📝',
      badgeClass: 'badge bg-light text-dark border'
    };
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ENROLLED':
        return <span className="badge bg-success text-white">✓ Enrolled</span>;
      case 'CONTACTED':
        return <span className="badge bg-warning text-dark">⏳ Contacted</span>;
      case 'HOLD':
        return <span className="badge bg-secondary text-white">⏸ Hold</span>;
      case 'CANCELLED':
        return <span className="badge bg-danger text-white">✕ Cancelled</span>;
      default:
        return <span className="badge bg-primary text-white">● New</span>;
    }
  };

  return (
    <>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1 text-dark">{title}</h1>
          <p className="text-muted small mb-0">{subtitle}</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-success btn-sm" onClick={handleExportCsv}>
            📥 Export CSV
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={fetchLeads}>
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* KPI Stats Ribbon */}
      {stats && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <div className="card shadow-sm border-0 p-3 h-100">
              <span className="text-muted extra-small text-uppercase fw-semibold">Total Inquiries</span>
              <div className="h2 fw-bold text-dark mt-2 mb-0">{stats.totalLeads}</div>
              <div className="text-muted extra-small mt-1">Across all strategic pillars</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="card shadow-sm border-0 p-3 h-100">
              <span className="text-muted extra-small text-uppercase fw-semibold">New &amp; Uncontacted</span>
              <div className="h2 fw-bold text-primary mt-2 mb-0">{stats.newCount}</div>
              <div className="text-muted extra-small mt-1">Pending counselor follow-up</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="card shadow-sm border-0 p-3 h-100">
              <span className="text-muted extra-small text-uppercase fw-semibold">In Discussion</span>
              <div className="h2 fw-bold text-warning mt-2 mb-0">{stats.contactedCount}</div>
              <div className="text-muted extra-small mt-1">Candidate contacted</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="card shadow-sm border-0 p-3 h-100">
              <span className="text-muted extra-small text-uppercase fw-semibold">Enrolled / Converted</span>
              <div className="h2 fw-bold text-success mt-2 mb-0">{stats.enrolledCount}</div>
              <div className="text-muted extra-small mt-1">{stats.conversionRate} Conversion Rate</div>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card shadow-sm border-0 mb-4 p-3 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light border-end-0">🔍</span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search candidate name, email, phone, or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setSearch('')}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="col-12 col-md-7 d-flex justify-content-md-end gap-2 flex-wrap">
            {/* Status Select */}
            <select
              className="form-select form-select-sm w-auto"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="NEW">New (Uncontacted)</option>
              <option value="CONTACTED">Contacted</option>
              <option value="ENROLLED">Enrolled</option>
            </select>

            {/* Category Select */}
            {!lockCategory && (
              <>
                <select
                  className="form-select form-select-sm w-auto"
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setCourseFilter('ALL');
                    setCourseOptions([]);
                  }}
                >
                  <option value="ALL">All Pillars / Categories</option>
                  <option value="Career Roadmap">🧭 Career Roadmap</option>
                  <option value="Professional Skill Certifications">🎓 Skill Certifications</option>
                  <option value="Engineering & Emerging Technologies">⚡ Engineering &amp; Tech</option>
                  <option value="Creative Design & Media Studies">🎨 Creative Design &amp; Media</option>
                  <option value="Corporate Placement & Matching">💼 Corporate Placement &amp; Matching</option>
                  <option value="Start-up & Market Research Cell">🚀 Start-up &amp; Research</option>
                  <option value="Executive & Soft Skills Lab">🗣️ Soft Skills Lab</option>
                  <option value="General Strategic Guidance">🌐 General Consultation</option>
                </select>

                {/* Dependent Course / Title Select */}
                <select
                  className="form-select form-select-sm w-auto"
                  style={{ minWidth: '190px', maxWidth: '280px' }}
                  value={courseFilter}
                  disabled={categoryFilter === 'ALL'}
                  onChange={(e) => setCourseFilter(e.target.value)}
                >
                  {categoryFilter === 'ALL' ? (
                    <option value="ALL">Select Category First</option>
                  ) : loading && courseOptions.length === 0 ? (
                    <option value="ALL">Loading...</option>
                  ) : courseOptions.length === 0 ? (
                    <option value="ALL">No Courses/Titles Available</option>
                  ) : (
                    <>
                      <option value="ALL">All Courses / Titles</option>
                      {courseOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="card shadow-sm border-0 mb-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr className="extra-small text-muted text-uppercase">
                <th scope="col" style={{ width: '10%' }}>ID</th>
                <th scope="col" style={{ width: '22%' }}>Candidate / Contact</th>
                <th scope="col" style={{ width: '26%' }}>Course Title &amp; Category</th>
                <th scope="col" style={{ width: '14%' }}>Submitted</th>
                <th scope="col" style={{ width: '12%' }}>Status</th>
                <th scope="col" style={{ width: '16%' }} className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm text-primary me-2" role="status" />
                    Loading inquiries...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    No inquiries or leads found matching your filters.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const typeInfo = getRequestTypeInfo(lead.serviceCategory, lead.subStream);
                  return (
                    <tr key={lead.id}>
                      {/* ID */}
                      <td>
                        <span className="badge bg-light text-dark border font-monospace extra-small">
                          {lead.id}
                        </span>
                      </td>

                      {/* Candidate / Contact */}
                      <td>
                        <div className="fw-semibold text-dark">{lead.fullName}</div>
                        <div className="extra-small text-muted">
                          <a href={`mailto:${lead.email}`} className="text-decoration-none text-muted">
                            ✉️ {lead.email}
                          </a>
                        </div>
                        <div className="extra-small text-muted">
                          <a href={`tel:${lead.phone}`} className="text-decoration-none text-muted">
                            📞 {lead.phone}
                          </a>
                        </div>
                      </td>

                      {/* Course Title & Category */}
                      <td>
                        <div className="d-flex flex-column gap-1">
                          <div>
                            <span className={typeInfo.badgeClass}>
                              <span className="me-1">{typeInfo.icon}</span>
                              {typeInfo.label}
                            </span>
                          </div>
                          {lead.serviceCategory && (
                            <span className="extra-small text-dark fw-medium">
                              Category: {lead.serviceCategory}
                            </span>
                          )}
                          {lead.subStream && (
                            <span className="extra-small text-secondary fw-semibold">
                              Course / Title: {lead.subStream}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Date */}
                      <td>
                        <span className="small text-muted">
                          {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'N/A'}
                        </span>
                      </td>

                      {/* Status */}
                      <td>{getStatusBadge(lead.status)}</td>

                      {/* Actions */}
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={() => setSelectedLead(lead)}
                            title="Inspect candidate notes and details"
                          >
                            👁️ View
                          </button>

                          {role !== 'company' && lead.status !== 'ENROLLED' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-outline-warning"
                                disabled={updatingId === lead.id || lead.status === 'CONTACTED'}
                                onClick={() => handleUpdateStatus(lead.id, 'CONTACTED')}
                                title="Mark as Contacted"
                              >
                                {updatingId === lead.id ? '...' : '📞'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-success"
                                disabled={updatingId === lead.id}
                                onClick={() => handleUpdateStatus(lead.id, 'ENROLLED')}
                                title="Mark as Enrolled"
                              >
                                {updatingId === lead.id ? '...' : '✓'}
                              </button>
                            </>
                          )}

                          {role === 'admin' && lead.status !== 'ENROLLED' && (
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              disabled={deletingId === lead.id}
                              onClick={() => handleDeleteLead(lead.id)}
                              title="Delete inquiry"
                            >
                              {deletingId === lead.id ? '...' : '🗑️'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAIL INSPECTION MODAL */}
      {selectedLead && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow border-0">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">Inquiry Details • {selectedLead.id}</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedLead(null)}
                />
              </div>
              <div className="modal-body p-4 space-y-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h5 className="fw-bold mb-0 text-dark">{selectedLead.fullName}</h5>
                    <span className="text-muted extra-small">
                      Registered on {selectedLead.created_at ? new Date(selectedLead.created_at).toLocaleString() : 'N/A'}
                    </span>
                  </div>
                  <div>{getStatusBadge(selectedLead.status)}</div>
                </div>

                <div className="border rounded p-3 bg-light mb-3">
                  <div className="row g-2 extra-small">
                    <div className="col-12 col-sm-6">
                      <span className="text-muted d-block mb-1">Email Address:</span>
                      <a href={`mailto:${selectedLead.email}`} className="fw-semibold text-primary text-break" style={{ wordBreak: 'break-all' }}>
                        {selectedLead.email}
                      </a>
                    </div>
                    <div className="col-12 col-sm-6">
                      <span className="text-muted d-block mb-1">Phone Number:</span>
                      <a href={`tel:${selectedLead.phone}`} className="fw-semibold text-dark text-break">
                        {selectedLead.phone}
                      </a>
                    </div>
                    <div className="col-12 mt-2 pt-2 border-top">
                      <span className="text-muted d-block">Category / Strategic Pillar:</span>
                      <span className="fw-semibold text-dark">{selectedLead.serviceCategory}</span>
                    </div>
                    <div className="col-12">
                      <span className="text-muted d-block">Course Title / Focus Track:</span>
                      <span className="fw-semibold text-emerald-800">{selectedLead.subStream || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {selectedLead.goals && (
                  <div className="mb-3">
                    <span className="extra-small text-muted fw-bold text-uppercase d-block mb-1">
                      Candidate Notes / Strategic Goals:
                    </span>
                    <div className="p-3 bg-white border rounded small text-dark" style={{ whiteSpace: 'pre-wrap' }}>
                      {selectedLead.goals}
                    </div>
                  </div>
                )}

                {role !== 'company' && (
                  <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                    <span className="extra-small text-muted">
                      {selectedLead.status === 'ENROLLED' ? 'Candidate Status:' : 'Update Candidate Status:'}
                    </span>
                    {selectedLead.status === 'ENROLLED' ? (
                      <span className="badge bg-success text-white">✓ Enrolled</span>
                    ) : (
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className={`btn btn-sm ${selectedLead.status === 'NEW' ? 'btn-primary' : 'btn-outline-primary'}`}
                          onClick={() => handleUpdateStatus(selectedLead.id, 'NEW')}
                        >
                          New
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${selectedLead.status === 'CONTACTED' ? 'btn-warning' : 'btn-outline-warning'}`}
                          onClick={() => handleUpdateStatus(selectedLead.id, 'CONTACTED')}
                        >
                          Contacted
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success"
                          onClick={() => handleUpdateStatus(selectedLead.id, 'ENROLLED')}
                        >
                          Enrolled
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${selectedLead.status === 'HOLD' ? 'btn-secondary' : 'btn-outline-secondary'}`}
                          onClick={() => handleUpdateStatus(selectedLead.id, 'HOLD')}
                        >
                          Hold
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${selectedLead.status === 'CANCELLED' ? 'btn-danger' : 'btn-outline-danger'}`}
                          onClick={() => handleUpdateStatus(selectedLead.id, 'CANCELLED')}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedLead(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

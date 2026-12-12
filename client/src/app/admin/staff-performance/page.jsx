'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '../../../services/api';
import { toast } from 'react-toastify';

export default function AdminStaffPerformancePage() {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStaffId, setSelectedStaffId] = useState('ALL');

  const fetchPerformance = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/staff-performance');
      if (res.data?.success) {
        const rows = Array.isArray(res.data.data) ? res.data.data : [];
        setStaffList(rows);
      }
    } catch (err) {
      console.error('Failed to load staff performance:', err);
      toast.error('Failed to load staff performance report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, []);

  const filteredStaff = useMemo(() => {
    if (selectedStaffId === 'ALL') return staffList;
    return staffList.filter((s) => String(s.staff_id || s.id) === String(selectedStaffId));
  }, [staffList, selectedStaffId]);

  const summary = useMemo(() => {
    const totalJobs = filteredStaff.reduce((sum, s) => sum + Number(s.assigned_jobs_count || 0), 0);
    const totalUploaded = filteredStaff.reduce((sum, s) => sum + Number(s.candidates_uploaded_count || 0), 0);
    const totalSubmitted = filteredStaff.reduce((sum, s) => sum + Number(s.candidates_submitted_count || 0), 0);
    const totalConfirmed = filteredStaff.reduce((sum, s) => sum + Number(s.candidates_confirmed_count || 0), 0);
    const avgConversion =
      totalSubmitted > 0 ? ((totalConfirmed / totalSubmitted) * 100).toFixed(1) : '0.0';
    return {
      staffCount: filteredStaff.length,
      totalJobs,
      totalUploaded,
      totalSubmitted,
      totalConfirmed,
      avgConversion
    };
  }, [filteredStaff]);

  return (
    <div className="space-y-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <h1 className="h3 fw-bold mb-1 text-dark">Staff Performance</h1>
          <p className="text-muted small mb-0">
            Track assigned jobs, candidate pipelines, and placement conversions across your recruitment team.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <label htmlFor="staff-filter" className="small fw-semibold text-muted mb-0 text-nowrap">
            Filter by Staff:
          </label>
          <select
            id="staff-filter"
            className="form-select form-select-sm"
            style={{ minWidth: '220px' }}
            value={selectedStaffId}
            onChange={(e) => setSelectedStaffId(e.target.value)}
          >
            <option value="ALL">All Staff Members ({staffList.length})</option>
            {staffList.map((s) => {
              const id = s.staff_id || s.id;
              return (
                <option key={id} value={id}>
                  {s.name || s.full_name} {s.email ? `(${s.email})` : ''}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="row g-3">
        <div className="col-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
            <div className="text-muted extra-small text-uppercase fw-semibold">
              {selectedStaffId === 'ALL' ? 'Active Staff' : 'Selected Staff'}
            </div>
            <div className="h3 fw-bold text-primary mt-1 mb-0">{summary.staffCount}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
            <div className="text-muted extra-small text-uppercase fw-semibold">Assigned Jobs</div>
            <div className="h3 fw-bold text-dark mt-1 mb-0">{summary.totalJobs}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
            <div className="text-muted extra-small text-uppercase fw-semibold">Candidates Submitted</div>
            <div className="h3 fw-bold text-warning mt-1 mb-0">{summary.totalSubmitted}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
            <div className="text-muted extra-small text-uppercase fw-semibold">
              Confirmed ({summary.avgConversion}%)
            </div>
            <div className="h3 fw-bold text-success mt-1 mb-0">{summary.totalConfirmed}</div>
          </div>
        </div>
      </div>

      {/* Staff Performance Table */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Staff Member</th>
                <th>Assigned Jobs</th>
                <th>Candidates Uploaded</th>
                <th>Candidates Submitted</th>
                <th>Confirmed / Placed</th>
                <th>Conversion Rate</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    Loading staff performance...
                  </td>
                </tr>
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    No staff performance records found.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((s) => {
                  const id = s.staff_id || s.id;
                  const uploaded = Number(s.candidates_uploaded_count || 0);
                  const submitted = Number(s.candidates_submitted_count || 0);
                  const confirmed = Number(s.candidates_confirmed_count || 0);
                  const rate = Number(s.conversion_rate || 0).toFixed(1);
                  return (
                    <tr key={id}>
                      <td>
                        <div className="fw-bold text-dark">{s.name || s.full_name}</div>
                        {s.email && <div className="text-muted extra-small">{s.email}</div>}
                      </td>
                      <td className="fw-semibold">{s.assigned_jobs_count || 0}</td>
                      <td>{uploaded}</td>
                      <td>
                        <span className="badge bg-warning-subtle text-warning-emphasis">
                          {submitted}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-success-subtle text-success-emphasis">
                          {confirmed}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-primary-subtle text-primary-emphasis">
                          {rate}%
                        </span>
                      </td>
                      <td className="text-end">
                        <Link
                          href={`/admin/staff-performance/${id}`}
                          className="btn btn-sm btn-outline-primary"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

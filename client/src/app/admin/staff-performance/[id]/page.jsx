'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import api from '../../../../services/api';
import { toast } from 'react-toastify';

export default function AdminStaffPerformanceDetailPage() {
  const { id } = useParams();
  const [staff, setStaff] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      try {
        const [perfRes, dashRes] = await Promise.all([
          api.get('/reports/staff-performance'),
          api.get(`/reports/staff-dashboard?staff_id=${id}`).catch(() => null)
        ]);
        if (perfRes.data?.success) {
          const rows = Array.isArray(perfRes.data.data) ? perfRes.data.data : [];
          const found = rows.find((s) => String(s.staff_id || s.id) === String(id));
          setStaff(found || null);
        }
        if (dashRes?.data?.success) {
          setDashboard(dashRes.data.data || null);
        }
      } catch (err) {
        console.error('Failed to load staff details:', err);
        toast.error('Failed to load staff performance details');
      } finally {
        setLoading(false);
      }
    };
    if (id) loadDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="py-5 text-center text-muted">
        Loading staff performance details...
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="space-y-3">
        <Link href="/admin/staff-performance" className="btn btn-sm btn-outline-secondary">
          ← Back to Staff Performance
        </Link>
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center text-muted">
          Staff member not found.
        </div>
      </div>
    );
  }

  const assignedJobsList = Array.isArray(dashboard?.assigned_jobs)
    ? dashboard.assigned_jobs
    : Array.isArray(dashboard?.jobs)
      ? dashboard.jobs
      : [];

  return (
    <div className="space-y-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <Link href="/admin/staff-performance" className="btn btn-sm btn-outline-secondary">
          ← Back to Staff Performance
        </Link>
      </div>

      {/* Staff Profile Header */}
      <div className="card border-0 shadow-sm rounded-4 p-4">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
          <div>
            <h1 className="h4 fw-bold mb-1 text-dark">{staff.name || staff.full_name}</h1>
            <div className="text-muted small">
              {staff.email}
              {staff.mobile ? ` • ${staff.mobile}` : ''}
            </div>
          </div>
          <span
            className={`badge ${
              (staff.status || 'active').toLowerCase() === 'active'
                ? 'bg-success'
                : 'bg-secondary'
            }`}
          >
            {(staff.status || 'active').toUpperCase()}
          </span>
        </div>
      </div>

      {/* Performance KPI Cards */}
      <div className="row g-3">
        <div className="col-6 col-md-4 col-lg">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
            <div className="text-muted extra-small text-uppercase fw-semibold">Assigned Jobs</div>
            <div className="h3 fw-bold text-dark mt-1 mb-0">{staff.assigned_jobs_count || 0}</div>
          </div>
        </div>
        <div className="col-6 col-md-4 col-lg">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
            <div className="text-muted extra-small text-uppercase fw-semibold">Candidates Uploaded</div>
            <div className="h3 fw-bold text-primary mt-1 mb-0">{staff.candidates_uploaded_count || 0}</div>
          </div>
        </div>
        <div className="col-6 col-md-4 col-lg">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
            <div className="text-muted extra-small text-uppercase fw-semibold">Candidates Submitted</div>
            <div className="h3 fw-bold text-warning mt-1 mb-0">{staff.candidates_submitted_count || 0}</div>
          </div>
        </div>
        <div className="col-6 col-md-6 col-lg">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
            <div className="text-muted extra-small text-uppercase fw-semibold">Confirmed / Placed</div>
            <div className="h3 fw-bold text-success mt-1 mb-0">{staff.candidates_confirmed_count || 0}</div>
          </div>
        </div>
        <div className="col-12 col-md-6 col-lg">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
            <div className="text-muted extra-small text-uppercase fw-semibold">Conversion Rate</div>
            <div className="h3 fw-bold text-info mt-1 mb-0">
              {Number(staff.conversion_rate || 0).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {/* Assigned Jobs Table (when available) */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="px-4 py-3 border-bottom bg-light">
          <h6 className="fw-bold mb-0 text-dark">Assigned Job Orders</h6>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Job Code</th>
                <th>Title</th>
                <th>Company</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {assignedJobsList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-4 text-muted">
                    No assigned job details available.
                  </td>
                </tr>
              ) : (
                assignedJobsList.map((j) => (
                  <tr key={j.id}>
                    <td className="font-monospace fw-semibold">{j.job_code || j.id}</td>
                    <td>{j.title}</td>
                    <td>{j.company_name || j.company?.company_name || '-'}</td>
                    <td>
                      <span className="badge bg-primary-subtle text-primary-emphasis">
                        {j.status || 'OPEN'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import api from '../../../services/api';
import { toast } from 'react-toastify';

const INITIAL_FORM = {
  code: '',
  student_name: '',
  program: '',
  grade: '',
  badge: '',
  issue_date: '',
  status: 'VALID'
};

export default function AdminCertificatesPage() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadCertificates = async () => {
    setLoading(true);
    try {
      const res = await api.get('/sqa/certificates');
      if (res.data?.success) {
        setCerts(res.data.data || []);
      }
    } catch (err) {
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.student_name.trim() || !form.program.trim()) {
      toast.error('Student ID, Student Name, and Course / Certification Name are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/sqa/certificates', form);
      if (res.data?.success) {
        toast.success('Student certificate added to ledger!');
        setForm(INITIAL_FORM);
        loadCertificates();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add certificate');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Delete certificate ${code}?`)) return;
    try {
      await api.delete(`/sqa/certificates/${id}`);
      setCerts((prev) => prev.filter((c) => c.id !== id));
      toast.success('Certificate removed');
    } catch {
      toast.error('Failed to delete certificate');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="h3 fw-bold mb-1 text-dark">Student Certificates Ledger</h1>
        <p className="text-muted small mb-0">
          Add and manage verifiable student certificates for Digital Certificate &amp; Seal Authentication.
        </p>
      </div>

      {/* Add Certificate Form */}
      <div className="card shadow-sm border-0 rounded-4 p-4">
        <h6 className="fw-bold mb-3 text-dark">Add Student Certificate</h6>
        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">
              Student ID / Certificate Code <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. SQA-2026-101"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">
              Student Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Aarav Sharma"
              value={form.student_name}
              onChange={(e) => setForm((p) => ({ ...p, student_name: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">
              Course / Certification Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Applied AI & Prompt Engineering"
              value={form.program}
              onChange={(e) => setForm((p) => ({ ...p, program: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Marks / Grade</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 95% / A+"
              value={form.grade}
              onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Badge / Honors</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Master Fellow"
              value={form.badge}
              onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Issue Date</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 12 Dec 2026"
              value={form.issue_date}
              onChange={(e) => setForm((p) => ({ ...p, issue_date: e.target.value }))}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Status</label>
            <select
              className="form-select"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="VALID">Valid</option>
              <option value="REVOKED">Invalid / Revoked</option>
            </select>
          </div>
          <div className="col-12 d-flex justify-content-end">
            <button type="submit" className="btn btn-primary px-4 fw-semibold" disabled={saving}>
              {saving ? 'Saving...' : 'Add Certificate'}
            </button>
          </div>
        </form>
      </div>

      {/* Certificates Table */}
      <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Course / Certification</th>
                <th>Marks / Grade</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    Loading certificates...
                  </td>
                </tr>
              ) : certs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    No certificates added yet.
                  </td>
                </tr>
              ) : (
                certs.map((c) => (
                  <tr key={c.id}>
                    <td className="fw-bold font-monospace">{c.code}</td>
                    <td>{c.student_name}</td>
                    <td>{c.program}</td>
                    <td>{c.grade || '-'}</td>
                    <td>
                      <span
                        className={`badge ${
                          (c.status || 'VALID').toUpperCase() === 'VALID'
                            ? 'bg-success'
                            : 'bg-danger'
                        }`}
                      >
                        {(c.status || 'VALID').toUpperCase() === 'VALID' ? 'Valid' : 'Invalid'}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(c.id, c.code)}
                      >
                        Delete
                      </button>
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

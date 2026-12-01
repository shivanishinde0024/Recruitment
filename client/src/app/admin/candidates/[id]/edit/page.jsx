'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter, usePathname } from 'next/navigation';
import api from '../../../../../services/api';
import { useAuth } from '../../../../../context/AuthContext';
import LocationCascade from '../../../../../components/forms/LocationCascade';
import SkillMultiSelect from '../../../../../components/forms/SkillMultiSelect';

export default function EditCandidatePage() {
  const params = useParams();
  const pathname = usePathname();
  const candidateId = params.id;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const isStaff = user?.role === 'staff' || pathname?.startsWith('/staff');
  const candidatesBasePath = isStaff ? '/staff/candidates' : '/admin/candidates';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Masters
  const [qualifications, setQualifications] = useState([]);
  const [sources, setSources] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    alt_mobile: '',
    gender: 'male',
    dob: '',
    qualification_id: '',
    experience_years: 0,
    current_company: '',
    current_designation: '',
    current_salary: '',
    expected_salary: '',
    notice_period_days: 30,
    address: '',
    country_id: '',
    state_id: '',
    city_id: '',
    pincode: '',
    source_id: '',
    summary: ''
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [existingResumeName, setExistingResumeName] = useState('');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [candidateStatus, setCandidateStatus] = useState('available');

  const fetchCandidateAndMasters = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [candRes, qualRes, srcRes, skillRes] = await Promise.all([
        api.get(`/candidates/${candidateId}`),
        api.get('/masters/qualifications?limit=100').catch(() => ({ data: { data: [] } })),
        api.get('/masters/candidate-sources?limit=100').catch(() => ({ data: { data: [] } })),
        api.get('/masters/skills?limit=100').catch(() => ({ data: { data: [] } }))
      ]);

      if (candRes.data?.success) {
        const c = candRes.data.data;
        setCandidateStatus(c.status || 'available');
        setExistingResumeName(c.resume_original_name || c.resume_path || '');

        setFormData({
          name: c.name || '',
          email: c.email || '',
          mobile: c.mobile || '',
          alt_mobile: c.alt_mobile || '',
          gender: c.gender || 'male',
          dob: c.dob ? c.dob.slice(0, 10) : '',
          qualification_id: c.qualification_id ? String(c.qualification_id) : '',
          experience_years: c.experience_years != null ? c.experience_years : (c.total_experience != null ? c.total_experience : 0),
          current_company: c.current_company || '',
          current_designation: c.current_designation || '',
          current_salary: c.current_salary ?? c.current_ctc ?? '',
          expected_salary: c.expected_salary ?? c.expected_ctc ?? '',
          notice_period_days: c.notice_period_days != null ? c.notice_period_days : 30,
          address: c.address || c.current_location || '',
          country_id: c.country_id ? String(c.country_id) : '',
          state_id: c.state_id ? String(c.state_id) : '',
          city_id: c.city_id ? String(c.city_id) : '',
          pincode: c.pincode || '',
          source_id: c.source_id ? String(c.source_id) : '',
          summary: c.summary || ''
        });

        // Pre-populate skills with ratings
        const initialSkills = (c.skills || []).map((s) => ({
          skill_id: Number(s.skill_id || s.skill?.id),
          rating: Number(s.rating || 3),
          name: s.skill?.name || `Skill #${s.skill_id}`
        }));
        setSelectedSkills(initialSkills);
      }

      setQualifications((qualRes.data?.data || []).filter((q) => q.is_active !== false));
      setSources((srcRes.data?.data || []).filter((s) => s.is_active !== false));
      setAvailableSkills((skillRes.data?.data || []).filter((sk) => sk.is_active !== false));
    } catch (err) {
      console.error('Failed to load candidate for edit:', err);
      setError(err?.response?.data?.message || 'Failed to load candidate information');
    } finally {
      setLoading(false);
    }
  }, [candidateId]);

  useEffect(() => {
    if (authLoading || !user) return;
    fetchCandidateAndMasters();
  }, [authLoading, user, fetchCandidateAndMasters]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCascadeChange = ({ countryId, stateId, cityId }) => {
    setFormData((prev) => ({
      ...prev,
      country_id: countryId || '',
      state_id: stateId || '',
      city_id: cityId || ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg('');
    setSaving(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, val]) => {
        if (val !== '' && val !== null) {
          data.append(key, val);
        }
      });

      if (resumeFile) {
        data.append('resume', resumeFile);
      }

      selectedSkills.forEach((s, idx) => {
        data.append(`skills[${idx}][skill_id]`, s.skill_id);
        data.append(`skills[${idx}][rating]`, s.rating);
      });

      const res = await api.put(`/candidates/${candidateId}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        setSuccessMsg('Candidate profile updated successfully!');
        setTimeout(() => {
          router.push(`${candidatesBasePath}/${candidateId}`);
        }, 1200);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update candidate profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container p-4 text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <div className="text-muted small mt-2">Loading candidate profile...</div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* Breadcrumb */}
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <Link href={`${candidatesBasePath}/${candidateId}`} className="btn btn-link btn-sm text-decoration-none p-0 text-muted">
          ← Back to Candidate Profile
        </Link>
        <span className="badge bg-light text-dark border">Status: {candidateStatus.toUpperCase()}</span>
      </div>

      <div className="card shadow-sm border-0 p-4">
        <div className="mb-4 border-bottom pb-3">
          <h1 className="h3 fw-bold mb-1">Edit Candidate Profile</h1>
          <p className="text-muted small mb-0">
            Update personal information, experience, contact details, and skill competencies.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger small mb-4" role="alert">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success small mb-4" role="alert">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            {/* Primary Details */}
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Full Name *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={formData.name || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Email Address *</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={formData.email || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Mobile Number *</label>
              <input
                type="tel"
                name="mobile"
                className="form-control"
                value={formData.mobile || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Alternate Mobile</label>
              <input
                type="tel"
                name="alt_mobile"
                className="form-control"
                value={formData.alt_mobile || ''}
                onChange={handleChange}
                placeholder="Optional"
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Gender</label>
              <select
                name="gender"
                className="form-select"
                value={formData.gender || 'male'}
                onChange={handleChange}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Date of Birth</label>
              <input
                type="date"
                name="dob"
                className="form-control"
                value={formData.dob || ''}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Candidate Source</label>
              <select
                name="source_id"
                className="form-select"
                value={formData.source_id || ''}
                onChange={handleChange}
              >
                <option value="">Select Source</option>
                {sources.map((src) => (
                  <option key={src.id} value={src.id}>{src.name}</option>
                ))}
              </select>
            </div>

            <div className="col-md-8">
              <label className="form-label small fw-semibold">Profile Summary</label>
              <input
                type="text"
                name="summary"
                className="form-control"
                value={formData.summary || ''}
                onChange={handleChange}
                placeholder="Brief summary or headline"
              />
            </div>

            {/* Professional Background */}
            <div className="col-12 mt-4 border-top pt-3">
              <h2 className="h6 fw-bold mb-3">Professional Experience & Compensation</h2>
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Total Experience (Years)</label>
              <input
                type="number"
                name="experience_years"
                className="form-control"
                value={formData.experience_years ?? 0}
                onChange={handleChange}
                min="0"
                step="0.5"
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Highest Qualification</label>
              <select
                name="qualification_id"
                className="form-select"
                value={formData.qualification_id || ''}
                onChange={handleChange}
              >
                <option value="">Select Qualification</option>
                {qualifications.map((q) => (
                  <option key={q.id} value={q.id}>{q.name}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Notice Period (Days)</label>
              <input
                type="number"
                name="notice_period_days"
                className="form-control"
                value={formData.notice_period_days ?? ''}
                onChange={handleChange}
                min="0"
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Current Employer / Company</label>
              <input
                type="text"
                name="current_company"
                className="form-control"
                value={formData.current_company || ''}
                onChange={handleChange}
                placeholder="e.g. Tata Consultancy Services"
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Current Designation / Role</label>
              <input
                type="text"
                name="current_designation"
                className="form-control"
                value={formData.current_designation || ''}
                onChange={handleChange}
                placeholder="e.g. Lead Fullstack Engineer"
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Current Annual Salary (₹)</label>
              <input
                type="number"
                name="current_salary"
                className="form-control"
                value={formData.current_salary ?? ''}
                onChange={handleChange}
                placeholder="e.g. 900000"
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Expected Annual Salary (₹)</label>
              <input
                type="number"
                name="expected_salary"
                className="form-control"
                value={formData.expected_salary ?? ''}
                onChange={handleChange}
                placeholder="e.g. 1400000"
              />
            </div>

            {/* Location */}
            <div className="col-12 mt-4 border-top pt-3">
              <h2 className="h6 fw-bold mb-3">Address & Location</h2>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Street Address</label>
                <textarea
                  name="address"
                  rows="2"
                  className="form-control"
                  value={formData.address || ''}
                  onChange={handleChange}
                />
              </div>
              <LocationCascade
                countryId={formData.country_id}
                stateId={formData.state_id}
                cityId={formData.city_id}
                onChange={handleCascadeChange}
              />
            </div>

            {/* Resume Upload */}
            <div className="col-12 mt-4 border-top pt-3">
              <h2 className="h6 fw-bold mb-2">Resume Document</h2>
              {existingResumeName && (
                <div className="small text-muted mb-2">
                  Current file: <strong>{existingResumeName}</strong>
                </div>
              )}
              <input
                type="file"
                className="form-control"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              />
              <div className="form-text small">Leave empty if you do not wish to replace the current resume.</div>
            </div>

            {/* Skills */}
            <div className="col-12 mt-4 border-top pt-3">
              <h2 className="h6 fw-bold mb-2">Tagged Skills & Competencies</h2>
              <SkillMultiSelect
                availableSkills={availableSkills}
                selectedSkills={selectedSkills}
                onChange={setSelectedSkills}
                defaultRating={3}
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-top text-end">
            <Link href={`${candidatesBasePath}/${candidateId}`} className="btn btn-outline-secondary me-2">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary px-4" disabled={saving}>
              {saving ? 'Updating Profile...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

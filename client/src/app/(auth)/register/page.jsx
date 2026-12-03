'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import api from '../../../services/api';
import LocationCascade from '../../../components/forms/LocationCascade';
import { useAuth } from '../../../context/AuthContext';

const TOTAL_STEPS = 5;

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // If already authenticated, redirect to appropriate role dashboard
  useEffect(() => {
    if (!authLoading && user?.role) {
      router.replace(`/${user.role}/dashboard`);
    }
  }, [user, authLoading, router]);

  // Master dropdown data
  const [industries, setIndustries] = useState([]);
  const [companyTypes, setCompanyTypes] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Account
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',

    // Step 2: Company Info
    company_name: '',
    industry_id: '',
    company_type_id: '',
    gst_no: '',
    pan_no: '',
    cin_no: '',
    company_size: '11-50',
    registration_year: new Date().getFullYear(),
    website: '',

    // Step 3: Location
    address: '',
    country_id: '',
    state_id: '',
    city_id: '',
    pincode: '',

    // Step 4: Contact Person
    contact_person: '',
    contact_designation: '',
    contact_email: '',
    contact_mobile: ''
  });

  // Files state
  const [files, setFiles] = useState({
    logo: null,
    gst_doc: null,
    pan_doc: null,
    incorporation_doc: null
  });
  const [logoPreview, setLogoPreview] = useState(null);

  useEffect(() => {
    // Fetch industries and company types for dropdowns
    const fetchMasters = async () => {
      try {
        const [indRes, typeRes] = await Promise.all([
          api.get('/masters/industries?limit=100').catch(() => ({ data: { data: [] } })),
          api.get('/masters/company-types?limit=100').catch(() => ({ data: { data: [] } }))
        ]);
        setIndustries(indRes.data?.data || []);
        setCompanyTypes(typeRes.data?.data || []);
      } catch {
        // Fallback gracefully
      }
    };
    fetchMasters();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const normalizedValue = ['gst_no', 'pan_no', 'cin_no'].includes(name)
      ? value.toUpperCase()
      : value;
    setFormData((prev) => ({ ...prev, [name]: normalizedValue }));
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    if (!selectedFiles || !selectedFiles[0]) return;
    const file = selectedFiles[0];

    if (name === 'logo') {
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
      const lowerName = file.name.toLowerCase();
      const validExt = ['.png', '.jpg', '.jpeg', '.webp'].some((ext) => lowerName.endsWith(ext));
      if (!allowedTypes.includes(file.type) && !validExt) {
        setError('Invalid logo format. Please upload a PNG, JPG, JPEG, or WEBP image.');
        e.target.value = '';
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setError('Company logo must not exceed 2 MB.');
        e.target.value = '';
        return;
      }
      setError(null);
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      setLogoPreview(URL.createObjectURL(file));
    }

    setFiles((prev) => ({ ...prev, [name]: file }));
  };

  const handleRemoveLogo = () => {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoPreview(null);
    setFiles((prev) => ({ ...prev, logo: null }));
  };

  const handleCascadeChange = ({ countryId, stateId, cityId }) => {
    setFormData((prev) => ({
      ...prev,
      country_id: countryId || '',
      state_id: stateId || '',
      city_id: cityId || ''
    }));
  };

  const validateCurrentStep = () => {
    setError(null);
    if (step === 1) {
      if (!formData.name || !formData.email || !formData.mobile || !formData.password) {
        setError('Please fill in all required account fields.');
        return false;
      }
      if (formData.password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match.');
        return false;
      }
    } else if (step === 2) {
      if (!formData.company_name) {
        setError('Company name is required.');
        return false;
      }
    } else if (step === 4) {
      if (!formData.contact_person || !formData.contact_email || !formData.contact_mobile) {
        setError('Please fill in all required contact person fields.');
        return false;
      }
    } else if (step === 5) {
      if (!files.logo) {
        setError('Company logo is mandatory. Please upload a PNG, JPG, JPEG, or WEBP logo (max 2MB).');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateCurrentStep()) {
      setStep((s) => Math.min(s + 1, TOTAL_STEPS));
    }
  };

  const prevStep = () => {
    setError(null);
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!validateCurrentStep()) return;

    setLoading(true);
    setError(null);

    try {
      const data = new FormData();
      // Append text fields
      Object.entries(formData).forEach(([key, val]) => {
        if (key !== 'confirmPassword' && val !== '' && val !== null) {
          data.append(key, val);
        }
      });

      // Append file attachments
      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          data.append(key, file);
        }
      });

      const res = await api.post('/auth/register-company', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        toast.success(res.data?.message || 'Company registered successfully!');
        setShowSuccessModal(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your submission.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-6">
            <div className="card shadow-sm border-0 p-4 text-center">
              <div className="text-success mb-3" style={{ fontSize: '3rem' }}>✓</div>
              <h2 className="h4 fw-bold mb-2">Registration Submitted</h2>
              <p className="text-muted small mb-4">
                Thank you for registering <strong>{formData.company_name}</strong>. Your account has been created with status <strong>Pending Verification</strong>.
                Our compliance and verification team will review your business credentials and uploaded documents.
              </p>
              <div className="alert alert-info small text-start mb-4">
                <strong>Next Steps:</strong>
                <ul className="mb-0 ps-3 mt-1">
                  <li>You will receive an email once your verification status is updated.</li>
                  <li>Once approved, you will be able to sign in and start posting job requirements.</li>
                </ul>
              </div>
              <Link href="/login" className="btn btn-primary px-4 py-2">
                Return to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="mb-3">
            <Link
              href="/"
              className="text-decoration-none small text-muted d-inline-flex align-items-center gap-1"
              title="Return to Landing Page"
            >
              ← Back to SQA Academy Home
            </Link>
          </div>
          <div className="card shadow-sm border-0 p-4">
            {/* Header & Stepper */}
            <div className="mb-4">
              <h1 className="h3 fw-bold mb-1">Company Registration</h1>
              <p className="text-muted small mb-3">
                Join our enterprise recruitment portal to find and hire top talent.
              </p>

              {/* Step indicator */}
              <div className="d-flex justify-content-between position-relative mb-4">
                {['Account', 'Company', 'Address', 'Contact', 'Documents'].map((label, idx) => {
                  const stepNum = idx + 1;
                  const isActive = step === stepNum;
                  const isDone = step > stepNum;
                  return (
                    <div key={label} className="text-center position-relative" style={{ zIndex: 1, flex: 1 }}>
                      <div
                        className={`rounded-circle mx-auto d-flex align-items-center justify-content-center fw-bold mb-1 ${
                          isActive
                            ? 'bg-primary text-white shadow-sm'
                            : isDone
                            ? 'bg-success text-white'
                            : 'bg-light text-secondary border'
                        }`}
                        style={{ width: '32px', height: '32px', fontSize: '0.85rem' }}
                      >
                        {isDone ? '✓' : stepNum}
                      </div>
                      <span className={`small ${isActive ? 'fw-bold text-primary' : 'text-muted'}`} style={{ fontSize: '0.75rem' }}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small mb-4" role="alert">
                {error}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (step < TOTAL_STEPS) {
                  nextStep();
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
                  e.preventDefault();
                }
              }}
            >
              {/* STEP 1: User Account */}
              {step === 1 && (
                <div>
                  <h2 className="h5 fw-bold mb-3">1. Portal Admin Account</h2>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Account Owner Name *</label>
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="e.g. John Doe"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Work Email (Login ID) *</label>
                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="hr@company.com"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Mobile Number *</label>
                      <input
                        type="tel"
                        name="mobile"
                        className="form-control"
                        value={formData.mobile}
                        onChange={handleChange}
                        required
                        placeholder="e.g. 9876543210"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Password *</label>
                      <input
                        type="password"
                        name="password"
                        className="form-control"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        placeholder="Min 8 characters"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Confirm Password *</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        className="form-control"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        placeholder="Re-enter password"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Company Details */}
              {step === 2 && (
                <div>
                  <h2 className="h5 fw-bold mb-3">2. Company Profile</h2>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Company Name *</label>
                      <input
                        type="text"
                        name="company_name"
                        className="form-control"
                        value={formData.company_name}
                        onChange={handleChange}
                        required
                        placeholder="e.g. Acme Corporation"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Industry Sector</label>
                      <select
                        name="industry_id"
                        className="form-select"
                        value={formData.industry_id}
                        onChange={handleChange}
                      >
                        <option value="">Select Industry</option>
                        {industries.map((ind) => (
                          <option key={ind.id} value={ind.id}>{ind.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Company Type</label>
                      <select
                        name="company_type_id"
                        className="form-select"
                        value={formData.company_type_id}
                        onChange={handleChange}
                      >
                        <option value="">Select Type</option>
                        {companyTypes.map((ct) => (
                          <option key={ct.id} value={ct.id}>{ct.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Company Size</label>
                      <select
                        name="company_size"
                        className="form-select"
                        value={formData.company_size}
                        onChange={handleChange}
                      >
                        <option value="1-10">1-10 employees</option>
                        <option value="11-50">11-50 employees</option>
                        <option value="51-200">51-200 employees</option>
                        <option value="201-500">201-500 employees</option>
                        <option value="501-1000">501-1000 employees</option>
                        <option value="1000+">1000+ employees</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">GST Number</label>
                      <input
                        type="text"
                        name="gst_no"
                        className="form-control text-uppercase"
                        value={formData.gst_no}
                        onChange={handleChange}
                        placeholder="27AAAAA0000A1Z5"
                        maxLength="15"
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">PAN Number</label>
                      <input
                        type="text"
                        name="pan_no"
                        className="form-control text-uppercase"
                        value={formData.pan_no}
                        onChange={handleChange}
                        placeholder="AAAAA0000A"
                        maxLength="10"
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">CIN Number</label>
                      <input
                        type="text"
                        name="cin_no"
                        className="form-control text-uppercase"
                        value={formData.cin_no}
                        onChange={handleChange}
                        placeholder="U12345MH2020PTC123456"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Registration Year</label>
                      <input
                        type="number"
                        name="registration_year"
                        className="form-control"
                        value={formData.registration_year}
                        onChange={handleChange}
                        min="1900"
                        max={new Date().getFullYear()}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Website</label>
                      <input
                        type="url"
                        name="website"
                        className="form-control"
                        value={formData.website}
                        onChange={handleChange}
                        placeholder="https://company.com"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Address & Location */}
              {step === 3 && (
                <div>
                  <h2 className="h5 fw-bold mb-3">3. Location & Registered Office</h2>
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Street Address</label>
                      <textarea
                        name="address"
                        className="form-control"
                        rows="2"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Suite / Floor, Building, Street address"
                      />
                    </div>
                    <div className="col-12">
                      <LocationCascade
                        countryId={formData.country_id}
                        stateId={formData.state_id}
                        cityId={formData.city_id}
                        onChange={handleCascadeChange}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">PIN / Postal Code</label>
                      <input
                        type="text"
                        name="pincode"
                        className="form-control"
                        value={formData.pincode}
                        onChange={handleChange}
                        placeholder="e.g. 400001"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: Contact Person */}
              {step === 4 && (
                <div>
                  <h2 className="h5 fw-bold mb-3">4. Authorized Contact Person</h2>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Contact Person Name *</label>
                      <input
                        type="text"
                        name="contact_person"
                        className="form-control"
                        value={formData.contact_person}
                        onChange={handleChange}
                        required
                        placeholder="e.g. Jane Smith"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Designation / Role</label>
                      <input
                        type="text"
                        name="contact_designation"
                        className="form-control"
                        value={formData.contact_designation}
                        onChange={handleChange}
                        placeholder="e.g. Head of Talent Acquisition"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Contact Email *</label>
                      <input
                        type="email"
                        name="contact_email"
                        className="form-control"
                        value={formData.contact_email}
                        onChange={handleChange}
                        required
                        placeholder="jane@company.com"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Contact Mobile *</label>
                      <input
                        type="tel"
                        name="contact_mobile"
                        className="form-control"
                        value={formData.contact_mobile}
                        onChange={handleChange}
                        required
                        placeholder="e.g. 9876543211"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Verification Documents */}
              {step === 5 && (
                <div>
                  <h2 className="h5 fw-bold mb-3">5. Verification Documents & Review</h2>
                  <div className="row g-3 mb-4">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Company Logo * <span className="text-muted fw-normal">(PNG, JPG, JPEG, WEBP • max 2MB)</span>
                      </label>
                      {!files.logo ? (
                        <input
                          type="file"
                          name="logo"
                          className="form-control"
                          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                          onChange={handleFileChange}
                          required
                        />
                      ) : (
                        <div className="border rounded p-2.5 bg-light d-flex align-items-center justify-content-between gap-3">
                          <div className="d-flex align-items-center gap-2.5 overflow-hidden">
                            {logoPreview && (
                              <img
                                src={logoPreview}
                                alt="Company Logo Preview"
                                className="rounded border bg-white"
                                style={{ width: '48px', height: '48px', objectFit: 'contain' }}
                              />
                            )}
                            <div className="overflow-hidden">
                              <div className="small fw-semibold text-success text-truncate">
                                ✓ {files.logo.name}
                              </div>
                              <div className="text-muted extra-small">
                                {(files.logo.size / 1024).toFixed(1)} KB
                              </div>
                            </div>
                          </div>
                          <div className="d-flex gap-1 flex-shrink-0">
                            <label className="btn btn-sm btn-outline-primary mb-0" style={{ cursor: 'pointer' }}>
                              Replace
                              <input
                                type="file"
                                name="logo"
                                className="d-none"
                                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                                onChange={handleFileChange}
                              />
                            </label>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={handleRemoveLogo}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">GST Certificate (PDF/Image)</label>
                      <input
                        type="file"
                        name="gst_doc"
                        className="form-control"
                        accept="application/pdf,image/*"
                        onChange={handleFileChange}
                      />
                      {files.gst_doc && (
                        <div className="text-success small mt-1">✓ Attached: {files.gst_doc.name}</div>
                      )}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">PAN Card Document (PDF/Image)</label>
                      <input
                        type="file"
                        name="pan_doc"
                        className="form-control"
                        accept="application/pdf,image/*"
                        onChange={handleFileChange}
                      />
                      {files.pan_doc && (
                        <div className="text-success small mt-1">✓ Attached: {files.pan_doc.name}</div>
                      )}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Certificate of Incorporation (PDF/Image)</label>
                      <input
                        type="file"
                        name="incorporation_doc"
                        className="form-control"
                        accept="application/pdf,image/*"
                        onChange={handleFileChange}
                      />
                      {files.incorporation_doc && (
                        <div className="text-success small mt-1">✓ Attached: {files.incorporation_doc.name}</div>
                      )}
                    </div>
                  </div>

                  <div className="border rounded p-3 bg-light mb-3">
                    <h3 className="h6 fw-bold mb-2">Review Submission Summary</h3>
                    <div className="row small">
                      <div className="col-sm-6 mb-1"><strong>Company:</strong> {formData.company_name}</div>
                      <div className="col-sm-6 mb-1"><strong>Owner:</strong> {formData.name} ({formData.email})</div>
                      <div className="col-sm-6 mb-1"><strong>GST / PAN:</strong> {formData.gst_no?.toUpperCase() || 'N/A'} / {formData.pan_no?.toUpperCase() || 'N/A'}</div>
                      <div className="col-sm-6 mb-1"><strong>Contact Person:</strong> {formData.contact_person} ({formData.contact_email})</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation buttons */}
              <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
                {step > 1 ? (
                  <button type="button" className="btn btn-outline-secondary" onClick={prevStep} disabled={loading}>
                    ← Back
                  </button>
                ) : (
                  <Link href="/login" className="btn btn-link text-decoration-none small">
                    Already registered? Sign in
                  </Link>
                )}

                {step < TOTAL_STEPS ? (
                  <button type="button" className="btn btn-primary px-4" onClick={nextStep}>
                    Continue →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary px-4"
                    disabled={loading}
                    onClick={handleSubmit}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Registering Company...
                      </>
                    ) : (
                      'Register Company'
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Registration Success Pop-up Modal */}
      {showSuccessModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)', zIndex: 1060 }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg border-0 rounded-3">
              <div className="modal-header bg-success text-white border-0 py-3">
                <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
                  <span
                    className="badge bg-white text-success rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width: '24px', height: '24px' }}
                  >
                    ✓
                  </span>
                  Company Registered Successfully!
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Close"
                  onClick={() => {
                    setShowSuccessModal(false);
                    setSubmitted(true);
                  }}
                ></button>
              </div>
              <div className="modal-body p-4 text-center">
                <div className="mb-3">
                  <div
                    className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center"
                    style={{ width: '68px', height: '68px', fontSize: '2.2rem' }}
                  >
                    ✓
                  </div>
                </div>
                <h4 className="fw-bold text-dark mb-2">Registration Successful</h4>
                <p className="text-muted mb-3">
                  Your company <strong>{formData.company_name}</strong> has been registered successfully.
                </p>
                <div className="alert alert-warning border text-start small mb-3">
                  <strong>Verification Status: Pending Approval</strong>
                  <p className="mb-0 mt-1">
                    Your company account and compliance documents have been submitted to the admin team for verification. You will be able to log in once your company account is approved.
                  </p>
                </div>
                <div className="bg-light rounded p-2 text-start small">
                  <div><strong>Account Owner:</strong> {formData.name}</div>
                  <div><strong>Work Email:</strong> {formData.email}</div>
                  {formData.gst_no && <div><strong>GST Number:</strong> {formData.gst_no.toUpperCase()}</div>}
                </div>
              </div>
              <div className="modal-footer border-0 bg-light p-3 d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setShowSuccessModal(false);
                    setSubmitted(true);
                  }}
                >
                  View Summary
                </button>
                <button
                  type="button"
                  className="btn btn-primary px-4"
                  onClick={() => router.push('/login')}
                >
                  Proceed to Login →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


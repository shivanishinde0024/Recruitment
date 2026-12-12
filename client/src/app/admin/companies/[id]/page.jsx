'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import api from '../../../../services/api';
import StatusBadge from '../../../../components/ui/StatusBadge';
import ConfirmModal from '../../../../components/modals/ConfirmModal';
import RemarkModal from '../../../../components/modals/RemarkModal';

export default function AdminCompanyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const companyId = params.id;

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  // Modals state
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, action: null, title: '', message: '' });
  const [remarkModal, setRemarkModal] = useState({ isOpen: false, action: null, title: '', label: '' });

  // Reset password state
  const [showResetModal, setShowResetModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [lastUpdatedPassword, setLastUpdatedPassword] = useState(null);
  const [showPortalPassword, setShowPortalPassword] = useState(false);
  const [showResetModalInput, setShowResetModalInput] = useState(false);

  // Edit company details state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [industries, setIndustries] = useState([]);
  const [companyTypes, setCompanyTypes] = useState([]);

  const handleOpenEdit = async () => {
    if (!company) return;
    try {
      if (industries.length === 0 || companyTypes.length === 0) {
        const [indRes, typeRes] = await Promise.all([
          api.get('/masters/industries'),
          api.get('/masters/company-types')
        ]);
        setIndustries(indRes.data?.data || []);
        setCompanyTypes(typeRes.data?.data || []);
      }
    } catch (e) {
      console.warn('Could not load master dropdowns:', e);
    }

    setEditFormData({
      company_name: company.company_name || '',
      industry_id: company.industry_id ? String(company.industry_id) : (company.industry?.id ? String(company.industry.id) : ''),
      company_type_id: company.company_type_id ? String(company.company_type_id) : (company.company_type?.id ? String(company.company_type.id) : ''),
      company_size: company.company_size || '51-200',
      gst_no: company.gst_no || '',
      pan_no: company.pan_no || '',
      cin_no: company.cin_no || '',
      website: company.website || '',
      logo_url: company.logo_url || '',
      address: company.address || '',
      contact_person: company.contact_person || '',
      contact_designation: company.contact_designation || '',
      contact_email: company.contact_email || company.user?.email || '',
      contact_mobile: company.contact_mobile || company.user?.mobile || '',
      password: '',
      status: company.status || 'approved'
    });
    setShowEditModal(true);
  };

  const handleUpdateCompany = async (e) => {
    e.preventDefault();
    if (!company) return;

    try {
      setActionLoading(true);

      const payload = {
        company_name: editFormData.company_name.trim(),
        contact_person: editFormData.contact_person.trim(),
        contact_designation: editFormData.contact_designation.trim() || undefined,
        contact_email: editFormData.contact_email.toLowerCase().trim(),
        contact_mobile: editFormData.contact_mobile.trim(),
        company_size: editFormData.company_size || undefined,
        gst_no: editFormData.gst_no.trim() || undefined,
        pan_no: editFormData.pan_no.trim() || undefined,
        cin_no: editFormData.cin_no.trim() || undefined,
        website: editFormData.website.trim() || undefined,
        logo_url: editFormData.logo_url ? editFormData.logo_url.trim() : null,
        address: editFormData.address.trim() || undefined
      };

      if (editFormData.industry_id) {
        payload.industry_id = parseInt(editFormData.industry_id, 10);
      }
      if (editFormData.company_type_id) {
        payload.company_type_id = parseInt(editFormData.company_type_id, 10);
      }

      await api.put(`/companies/${company.id}`, payload);

      if (editFormData.status && editFormData.status !== company.status) {
        try {
          await api.patch(`/companies/${company.id}/verify`, {
            status: editFormData.status,
            remark: `Status updated to ${editFormData.status} by Admin via Company Details Edit`
          });
        } catch (verifyErr) {
          console.warn('Status patch warning:', verifyErr);
        }
      }

      const userId = company.user_id || company.user?.id;
      if (editFormData.password.trim() && userId) {
        await api.put(`/users/${userId}`, { password: editFormData.password.trim() });
        setLastUpdatedPassword(editFormData.password.trim());
        const targetEmail = editFormData.contact_email.toLowerCase().trim();
        if (typeof window !== 'undefined' && targetEmail) {
          localStorage.setItem(`portal_pwd_${targetEmail}`, editFormData.password.trim());
        }
      }

      toast.success(`Company '${editFormData.company_name}' updated successfully!`);
      setShowEditModal(false);
      fetchCompanyDetails();
    } catch (err) {
      const errMsg =
        err.response?.data?.errors?.map((e) => e.message).join(', ') ||
        err.response?.data?.message ||
        'Failed to update company';
      toast.error(errMsg);
    } finally {
      setActionLoading(false);
    }
  };

  const getCompanyPassword = () => {
    if (lastUpdatedPassword) return lastUpdatedPassword;
    const email = company?.user?.email || company?.contact_email;
    if (typeof window !== 'undefined' && email) {
      const stored = localStorage.getItem(`portal_pwd_${email.toLowerCase()}`);
      if (stored) return stored;
    }
    return 'Company@123456';
  };

  const fetchCompanyDetails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/companies/${companyId}`);
      if (res.data?.success) {
        setCompany(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load company details');
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    fetchCompanyDetails();
  }, [fetchCompanyDetails]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const userId = company?.user_id || company?.user?.id;
    if (!userId) {
      toast.error('Associated user account ID not found for this company');
      return;
    }
    if (!newPassword.trim() || newPassword.trim().length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      setResetLoading(true);
      await api.put(`/users/${userId}`, { password: newPassword.trim() });
      toast.success(`Password for ${company.company_name} updated successfully!`);
      setLastUpdatedPassword(newPassword.trim());
      const email = company?.user?.email || company?.contact_email;
      if (typeof window !== 'undefined' && email) {
        localStorage.setItem(`portal_pwd_${email.toLowerCase()}`, newPassword.trim());
      }
      setShowResetModal(false);
      setNewPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setResetLoading(false);
    }
  };

  const executeVerification = async (action, remark = '') => {
    setActionLoading(true);
    try {
      const res = await api.patch(`/companies/${companyId}/verify`, {
        action,
        remark: remark || undefined
      });
      if (res.data?.success) {
        setCompany(res.data.data);
        toast.success(res.data?.message || `Company verification status updated to '${res.data?.data?.status || action}'`);
        await fetchCompanyDetails();
      }
    } catch (err) {
      const msg = err.response?.data?.message || `Failed to perform verification action '${action}'`;
      toast.error(msg);
    } finally {
      setActionLoading(false);
      setConfirmModal({ isOpen: false, action: null, title: '', message: '' });
      setRemarkModal({ isOpen: false, action: null, title: '', label: '' });
    }
  };

  const handleApprove = () => {
    setConfirmModal({
      isOpen: true,
      action: 'approve',
      title: 'Approve Company Registration',
      message: `Are you sure you want to approve '${company?.company_name}'? The company will be notified and granted access to post job requirements.`
    });
  };

  const handleReject = () => {
    setRemarkModal({
      isOpen: true,
      action: 'reject',
      title: 'Reject Company Registration',
      label: 'Please state the mandatory compliance reason for rejecting this company registration:'
    });
  };

  const handleNeedInfo = () => {
    setRemarkModal({
      isOpen: true,
      action: 'need_info',
      title: 'Request Additional Information',
      label: 'Specify what documents or details the company must provide:'
    });
  };

  const handleSuspend = () => {
    setRemarkModal({
      isOpen: true,
      action: 'suspend',
      title: 'Suspend Company Account',
      label: 'Mandatory reason for suspending this company profile:'
    });
  };

  const handleReactivate = () => {
    setConfirmModal({
      isOpen: true,
      action: 'reactivate',
      title: 'Reactivate Company Account',
      message: `Are you sure you want to reactivate '${company?.company_name}'? The company will regain active status.`
    });
  };

  if (loading) {
    return (
      <div className="container-fluid p-4 text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <div className="text-muted small mt-2">Loading company profile...</div>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-danger">{error || 'Company not found'}</div>
        <Link href="/admin/companies" className="btn btn-outline-secondary btn-sm">
          ← Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      {/* Breadcrumb & Navigation */}
      <div className="mb-3">
        <Link href="/admin/companies" className="btn btn-link btn-sm text-decoration-none p-0 text-muted">
          ← Back to Companies Directory
        </Link>
      </div>

      {/* Header Profile Bar */}
      <div className="card shadow-sm border-0 mb-4 p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <h1 className="h3 fw-bold mb-0">{company.company_name}</h1>
              <StatusBadge status={company.status} />
              {company.needs_reverification && (
                <span className="badge bg-warning text-dark border border-warning">
                  ⚠ Reverification Required
                </span>
              )}
            </div>
            <p className="text-muted small mb-0">
              {company.industry?.name || 'General Industry'} • Registered on {new Date(company.created_at).toLocaleDateString()}
            </p>
          </div>

          {/* Action Buttons for Compliance Review */}
          <div className="d-flex flex-wrap gap-2">
            {['pending', 'need_info', 'rejected'].includes(company.status) && (
              <button
                type="button"
                className="btn btn-success btn-sm px-3"
                onClick={handleApprove}
                disabled={actionLoading}
              >
                ✓ Approve Company
              </button>
            )}

            {['pending', 'need_info'].includes(company.status) && (
              <>
                <button
                  type="button"
                  className="btn btn-outline-warning btn-sm px-3"
                  onClick={handleNeedInfo}
                  disabled={actionLoading}
                >
                  Need Info
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm px-3"
                  onClick={handleReject}
                  disabled={actionLoading}
                >
                  Reject
                </button>
              </>
            )}

            {company.status === 'approved' && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm px-3"
                onClick={handleSuspend}
                disabled={actionLoading}
              >
                Suspend Account
              </button>
            )}

            {company.status === 'suspended' && (
              <button
                type="button"
                className="btn btn-outline-primary btn-sm px-3"
                onClick={handleReactivate}
                disabled={actionLoading}
              >
                Reactivate Account
              </button>
            )}

            <button
              type="button"
              className="btn btn-outline-primary btn-sm px-3"
              onClick={handleOpenEdit}
              title="Edit company profile details"
              disabled={actionLoading}
            >
              ✏️ Edit Company
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm px-3"
              onClick={() => {
                setNewPassword('');
                setShowResetModal(true);
              }}
              title="Reset portal login password"
            >
              🔑 Reset Password
            </button>
          </div>
        </div>

        {company.needs_reverification && (
          <div className="alert alert-warning small mb-0 mt-3">
            <strong>Compliance Alert:</strong> This company edited their legal registration details (Company Name, GST, or PAN) while approved. Please inspect their compliance documents and verify.
          </div>
        )}
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${activeTab === 'profile' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Company Profile
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${activeTab === 'documents' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            Documents ({company.documents?.length || 0})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${activeTab === 'history' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            Verification History
          </button>
        </li>
      </ul>

      {/* TAB 1: Profile Overview */}
      {activeTab === 'profile' && (
        <div className="row g-4">
          {/* Card 0: Employer Portal Credentials & Login Access */}
          <div className="col-12">
            <div className="card shadow-sm border-0 p-4 border-start border-4 border-primary bg-light">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                  <h2 className="h5 fw-bold mb-1 text-dark">
                    🔑 Employer Portal Credentials & Login Access
                  </h2>
                  <p className="text-muted small mb-0">
                    Credentials used by the company administrator to access the employer recruitment dashboard.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setNewPassword('');
                    setShowResetModal(true);
                  }}
                >
                  Reset / Change Password
                </button>
              </div>

              {lastUpdatedPassword && (
                <div className="alert alert-success d-flex justify-content-between align-items-center py-2 px-3 mb-3">
                  <div>
                    <strong>Password Updated Successfully!</strong> New Password:{' '}
                    <code className="fs-6 fw-bold text-dark">{lastUpdatedPassword}</code>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success"
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(lastUpdatedPassword);
                        toast.info('New password copied to clipboard');
                      }
                    }}
                  >
                    Copy Password
                  </button>
                </div>
              )}

              <div className="row g-3">
                <div className="col-md-4">
                  <span className="text-muted small d-block">Portal Login Email:</span>
                  <div className="d-flex align-items-center gap-2 mt-1">
                    <strong className="text-primary font-monospace fs-6">
                      {company.user?.email || company.contact_email}
                    </strong>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary py-0 px-1"
                      title="Copy Login Email"
                      onClick={() => {
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(company.user?.email || company.contact_email);
                          toast.info('Login email copied');
                        }
                      }}
                    >
                      📋
                    </button>
                  </div>
                </div>

                <div className="col-md-4">
                  <span className="text-muted small d-block">Portal Password:</span>
                  <div className="d-flex align-items-center gap-2 mt-1">
                    <span className="badge bg-light text-dark border border-secondary-subtle font-monospace fs-6">
                      🔑 {showPortalPassword ? getCompanyPassword() : '••••••••'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary py-0 px-1"
                      title={showPortalPassword ? 'Hide Password' : 'Show Password'}
                      onClick={() => setShowPortalPassword(!showPortalPassword)}
                    >
                      {showPortalPassword ? '👁️‍🗨️' : '👁️'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary py-0 px-1"
                      title="Copy Password"
                      onClick={() => {
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(getCompanyPassword());
                          toast.info('Password copied to clipboard');
                        }
                      }}
                    >
                      📋
                    </button>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none ms-1"
                      onClick={() => {
                        setNewPassword('');
                        setShowResetModal(true);
                      }}
                    >
                      (Change)
                    </button>
                  </div>
                </div>

                <div className="col-md-4">
                  <span className="text-muted small d-block">User Account Status:</span>
                  <div className="mt-1">
                    <span className="badge bg-success-subtle text-success border border-success px-2 py-1">
                      {company.user?.status ? company.user.status.toUpperCase() : 'ACTIVE'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card shadow-sm border-0 p-4 h-100">
              <h2 className="h5 fw-bold mb-3">Corporate Details</h2>
              <div className="table-responsive">
                <table className="table table-borderless table-sm mb-0">
                  <tbody>
                    <tr>
                      <td className="text-muted" style={{ width: '40%' }}>Company Name:</td>
                      <td className="fw-semibold">{company.company_name}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Industry:</td>
                      <td>{company.industry?.name || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Company Type:</td>
                      <td>{company.company_type?.name || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">GST Number:</td>
                      <td><code>{company.gst_no ? company.gst_no.toUpperCase() : 'Not Provided'}</code></td>
                    </tr>
                    <tr>
                      <td className="text-muted">PAN Number:</td>
                      <td><code>{company.pan_no ? company.pan_no.toUpperCase() : 'Not Provided'}</code></td>
                    </tr>
                    <tr>
                      <td className="text-muted">CIN Number:</td>
                      <td><code>{company.cin_no ? company.cin_no.toUpperCase() : 'Not Provided'}</code></td>
                    </tr>
                    <tr>
                      <td className="text-muted">Registration Year:</td>
                      <td>{company.registration_year || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Company Size:</td>
                      <td>{company.company_size ? `${company.company_size} employees` : 'N/A'}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Website:</td>
                      <td>
                        {company.website ? (
                          <a href={company.website} target="_blank" rel="noopener noreferrer">
                            {company.website}
                          </a>
                        ) : 'N/A'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card shadow-sm border-0 p-4 h-100">
              <h2 className="h5 fw-bold mb-3">Contact & Address</h2>
              <div className="table-responsive mb-4">
                <table className="table table-borderless table-sm mb-0">
                  <tbody>
                    <tr>
                      <td className="text-muted" style={{ width: '40%' }}>Contact Person:</td>
                      <td className="fw-semibold">{company.contact_person}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Designation:</td>
                      <td>{company.contact_designation || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Contact Email:</td>
                      <td><a href={`mailto:${company.contact_email}`}>{company.contact_email}</a></td>
                    </tr>
                    <tr>
                      <td className="text-muted">Contact Mobile:</td>
                      <td><a href={`tel:${company.contact_mobile}`}>{company.contact_mobile}</a></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h2 className="h6 fw-bold mb-2">Registered Office Address</h2>
              <p className="text-secondary small mb-0">
                {company.address || 'No street address specified'}
                <br />
                {company.pincode ? `Postal Code: ${company.pincode}` : ''}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Documents */}
      {activeTab === 'documents' && (
        <div className="card shadow-sm border-0 p-4">
          <h2 className="h5 fw-bold mb-3">Compliance & Verification Documents</h2>
          {(!company.documents || company.documents.length === 0) ? (
            <div className="text-center text-muted py-5 small">
              No documents uploaded by this company yet.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light small">
                  <tr>
                    <th>Document Type</th>
                    <th>File Name</th>
                    <th>Uploaded Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {company.documents.map((doc) => (
                    <tr key={doc.id}>
                      <td className="fw-semibold text-uppercase small">{doc.doc_type}</td>
                      <td className="small">{doc.original_name}</td>
                      <td className="small text-muted">{new Date(doc.created_at).toLocaleDateString()}</td>
                      <td>
                        <a
                          href={`/api/v1/companies/${company.id}/documents/${doc.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-primary"
                        >
                          Download / View
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Verification History Timeline */}
      {activeTab === 'history' && (
        <div className="card shadow-sm border-0 p-4">
          <h2 className="h5 fw-bold mb-3">Verification Audit Trail</h2>
          {(!company.verification_logs || company.verification_logs.length === 0) ? (
            <div className="text-center text-muted py-5 small">
              No verification logs recorded yet.
            </div>
          ) : (
            <div className="timeline">
              {company.verification_logs.map((log) => (
                <div key={log.id} className="border-start border-2 border-primary ps-3 pb-4 position-relative">
                  <div
                    className="position-absolute bg-primary rounded-circle"
                    style={{ width: '10px', height: '10px', left: '-6px', top: '4px' }}
                  />
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-semibold small">
                      Status changed from <StatusBadge status={log.old_status} /> to <StatusBadge status={log.new_status} />
                    </span>
                    <span className="text-muted small">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                  {log.user && (
                    <div className="text-muted small mb-1">
                      Action taken by: <strong>{log.user.name}</strong> ({log.user.role})
                    </div>
                  )}
                  {log.remark && (
                    <div className="alert alert-light border small mb-0 mt-2 py-2">
                      <strong>Remark:</strong> {log.remark}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        show={confirmModal.isOpen}
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText="Confirm"
        confirmVariant={confirmModal.action === 'approve' ? 'success' : 'primary'}
        loading={actionLoading}
        onHide={() => setConfirmModal({ isOpen: false, action: null, title: '', message: '' })}
        onConfirm={() => executeVerification(confirmModal.action)}
        onCancel={() => setConfirmModal({ isOpen: false, action: null, title: '', message: '' })}
      />

      {/* Mandatory Remark Modal */}
      <RemarkModal
        show={remarkModal.isOpen}
        isOpen={remarkModal.isOpen}
        title={remarkModal.title}
        label={remarkModal.label}
        actionLabel={remarkModal.action === 'reject' ? 'Reject Company' : remarkModal.action === 'suspend' ? 'Suspend Account' : 'Submit Request'}
        actionVariant={remarkModal.action === 'reject' || remarkModal.action === 'suspend' ? 'danger' : 'warning'}
        required={true}
        loading={actionLoading}
        onHide={() => setRemarkModal({ isOpen: false, action: null, title: '', label: '' })}
        onSubmit={(remark) => executeVerification(remarkModal.action, remark)}
        onConfirm={(remark) => executeVerification(remarkModal.action, remark)}
        onCancel={() => setRemarkModal({ isOpen: false, action: null, title: '', label: '' })}
      />

      {/* EDIT COMPANY MODAL */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg" centered>
        <Form onSubmit={handleUpdateCompany}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">✏️ Edit Company Details</Modal.Title>
          </Modal.Header>
          <Modal.Body className="p-4" style={{ maxHeight: '75vh', overflowY: 'auto' }}>
            <h6 className="fw-bold text-primary mb-3">1. Company Profile & Registration</h6>
            <Row className="g-3 mb-4">
              <Col md={12}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Company Name *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. Acme Innovations Pvt Ltd"
                    value={editFormData.company_name || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, company_name: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Industry Vertical</Form.Label>
                  <Form.Select
                    value={editFormData.industry_id || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, industry_id: e.target.value })}
                  >
                    <option value="">Select Industry</option>
                    {industries.map((ind) => (
                      <option key={ind.id} value={ind.id}>
                        {ind.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Company Type</Form.Label>
                  <Form.Select
                    value={editFormData.company_type_id || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, company_type_id: e.target.value })}
                  >
                    <option value="">Select Company Type</option>
                    {companyTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">GST Number</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="27AABCT3518Q1ZV"
                    value={editFormData.gst_no || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, gst_no: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">PAN Number</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="AABCT3518Q"
                    value={editFormData.pan_no || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, pan_no: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Company Size</Form.Label>
                  <Form.Select
                    value={editFormData.company_size || '51-200'}
                    onChange={(e) => setEditFormData({ ...editFormData, company_size: e.target.value })}
                  >
                    <option value="1-10">1-10 Employees</option>
                    <option value="11-50">11-50 Employees</option>
                    <option value="51-200">51-200 Employees</option>
                    <option value="201-500">201-500 Employees</option>
                    <option value="501-1000">501-1000 Employees</option>
                    <option value="1000+">1000+ Employees</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Website</Form.Label>
                  <Form.Control
                    type="url"
                    placeholder="https://example.com"
                    value={editFormData.website || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, website: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Company Logo</Form.Label>
                  <div className="d-flex align-items-center gap-2">
                    {editFormData.logo_url && (
                      <>
                        <img
                          src={editFormData.logo_url}
                          alt="Logo preview"
                          style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: 6, border: '1px solid #dee2e6' }}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          title="Delete logo"
                          onClick={() => setEditFormData((prev) => ({ ...prev, logo_url: '' }))}
                        >
                          ✕
                        </button>
                      </>
                    )}
                    <Form.Control
                      type="file"
                      accept="image/*"
                      size="sm"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const fd = new FormData();
                        fd.append('image', file);
                        try {
                          const res = await api.post('/settings/upload-image', fd, {
                            headers: { 'Content-Type': 'multipart/form-data' }
                          });
                          if (res.data?.success && res.data?.data?.url) {
                            setEditFormData((prev) => ({ ...prev, logo_url: res.data.data.url }));
                            toast.success('Logo uploaded!');
                          }
                        } catch {
                          toast.error('Failed to upload logo');
                        }
                      }}
                    />
                  </div>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Corporate Address</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Corporate office address"
                    value={editFormData.address || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <h6 className="fw-bold text-primary mb-3">2. Authorized Contact & Portal Login Credentials</h6>
            <Row className="g-3 mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Contact Person Name *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. Sarah Jenkins"
                    value={editFormData.contact_person || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, contact_person: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Designation</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. HR Director"
                    value={editFormData.contact_designation || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, contact_designation: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Portal Login Email *</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="hr@company.com"
                    value={editFormData.contact_email || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, contact_email: e.target.value })}
                    required
                  />
                  <Form.Text className="text-muted extra-small">
                    Used by the company administrator to log in to the Company Portal.
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Contact Mobile *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="+91-9876543210"
                    value={editFormData.contact_mobile || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, contact_mobile: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Verification Status</Form.Label>
                  <Form.Select
                    value={editFormData.status || 'approved'}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                  >
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="need_info">Need Info</option>
                    <option value="suspended">Suspended</option>
                    <option value="rejected">Rejected</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Reset / Change Password (Optional)</Form.Label>
                  <div className="input-group">
                    <Form.Control
                      type={showEditPassword ? 'text' : 'password'}
                      placeholder="Leave blank to keep existing password"
                      value={editFormData.password || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                    />
                    <Button
                      variant="outline-secondary"
                      type="button"
                      onClick={() => setShowEditPassword(!showEditPassword)}
                      title={showEditPassword ? 'Hide password' : 'View password'}
                    >
                      {showEditPassword ? '👁️‍🗨️' : '👁️'}
                    </Button>
                  </div>
                  <Form.Text className="text-muted extra-small">
                    Enter min. 6 chars to reset employer login password.
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowEditModal(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={actionLoading}>
              {actionLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* RESET PASSWORD MODAL */}
      <Modal show={showResetModal} onHide={() => { setShowResetModal(false); setNewPassword(''); }} centered>
        <Form onSubmit={handleResetPassword}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Reset Company Portal Password</Modal.Title>
          </Modal.Header>
          <Modal.Body className="p-4">
            <p className="mb-3">
              Reset login password for <strong>{company.company_name}</strong> (Login: <code>{company.user?.email || company.contact_email}</code>).
            </p>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">New Password</Form.Label>
              <div className="input-group">
                <Form.Control
                  type={showResetModalInput ? 'text' : 'password'}
                  placeholder="Enter new password (min. 6 characters)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoFocus
                />
                <Button
                  variant="outline-secondary"
                  type="button"
                  onClick={() => setShowResetModalInput(!showResetModalInput)}
                  title={showResetModalInput ? 'Hide password' : 'View password'}
                >
                  {showResetModalInput ? '👁️‍🗨️' : '👁️'}
                </Button>
              </div>
              <Form.Text className="text-muted extra-small">
                Input text is left blank by default. If you do not want to change the password, click Cancel.
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="outline-secondary"
              onClick={() => { setShowResetModal(false); setNewPassword(''); }}
              disabled={resetLoading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={resetLoading || !newPassword.trim() || newPassword.trim().length < 6}
            >
              {resetLoading ? 'Updating Password...' : 'Update Password'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}


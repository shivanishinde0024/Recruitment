'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import api from '../../../services/api';
import DataTable from '../../../components/tables/DataTable';
import FilterBar from '../../../components/forms/FilterBar';
import StatusBadge from '../../../components/ui/StatusBadge';

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending Verification', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Need Information', value: 'need_info' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Suspended', value: 'suspended' }
];

const INITIAL_COMPANY_FORM = {
  company_name: '',
  industry_id: '',
  company_type_id: '',
  company_size: '51-200',
  gst_no: '',
  pan_no: '',
  cin_no: '',
  website: '',
  address: '',
  contact_person: '',
  contact_designation: '',
  contact_email: '',
  contact_mobile: '',
  password: 'Company@123456',
  status: 'approved'
};

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Master dropdowns
  const [industries, setIndustries] = useState([]);
  const [companyTypes, setCompanyTypes] = useState([]);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [formData, setFormData] = useState(INITIAL_COMPANY_FORM);
  const [createdCredentials, setCreatedCredentials] = useState(null);

  // Password reset modal
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  // Edit company modal
  const [editTarget, setEditTarget] = useState(null);
  const [editFormData, setEditFormData] = useState(INITIAL_COMPANY_FORM);
  const [showEditPassword, setShowEditPassword] = useState(false);

  // Password visibility state (initially hidden, click eye to reveal)
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  const getCompanyPassword = (company) => {
    if (!company) return 'Company@123456';
    const email = company.user?.email || company.contact_email;
    if (typeof window !== 'undefined' && email) {
      const stored = localStorage.getItem(`portal_pwd_${email.toLowerCase()}`);
      if (stored) return stored;
    }
    return 'Company@123456';
  };

  const togglePasswordVisibility = (companyId) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [companyId]: !prev[companyId]
    }));
  };

  const handleOpenEdit = (comp) => {
    setEditTarget(comp);
    setEditFormData({
      company_name: comp.company_name || '',
      industry_id: comp.industry_id ? String(comp.industry_id) : (comp.industry?.id ? String(comp.industry.id) : ''),
      company_type_id: comp.company_type_id ? String(comp.company_type_id) : (comp.company_type?.id ? String(comp.company_type.id) : ''),
      company_size: comp.company_size || '51-200',
      gst_no: comp.gst_no || '',
      pan_no: comp.pan_no || '',
      cin_no: comp.cin_no || '',
      website: comp.website || '',
      address: comp.address || '',
      contact_person: comp.contact_person || '',
      contact_designation: comp.contact_designation || '',
      contact_email: comp.contact_email || comp.user?.email || '',
      contact_mobile: comp.contact_mobile || comp.user?.mobile || '',
      password: '',
      status: comp.status || 'approved'
    });
  };

  const fetchCompanies = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10'
      });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const res = await api.get(`/companies?${params.toString()}`);
      if (res.data?.success) {
        setCompanies(res.data.data || []);
        if (res.data.meta) setMeta(res.data.meta);
      }
    } catch (err) {
      console.error('Failed to load companies:', err);
      toast.error(err.response?.data?.message || 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  // Load masters for company creation dropdowns
  useEffect(() => {
    async function loadMasters() {
      try {
        const [indRes, typeRes] = await Promise.all([
          api.get('/masters/industries'),
          api.get('/masters/company-types')
        ]);
        if (indRes.data?.success) setIndustries(indRes.data.data || []);
        if (typeRes.data?.success) setCompanyTypes(typeRes.data.data || []);
      } catch (err) {
        console.error('Failed to load master dropdowns:', err);
      }
    }
    loadMasters();
  }, []);

  useEffect(() => {
    fetchCompanies(1);
  }, [fetchCompanies]);

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    try {
      const payload = {
        name: formData.contact_person.trim(),
        email: formData.contact_email.toLowerCase().trim(),
        mobile: formData.contact_mobile.trim(),
        password: formData.password,
        company_name: formData.company_name.trim(),
        contact_person: formData.contact_person.trim(),
        contact_designation: formData.contact_designation.trim() || undefined,
        contact_email: formData.contact_email.toLowerCase().trim(),
        contact_mobile: formData.contact_mobile.trim(),
        company_size: formData.company_size || undefined,
        gst_no: formData.gst_no.trim() || undefined,
        pan_no: formData.pan_no.trim() || undefined,
        cin_no: formData.cin_no.trim() || undefined,
        website: formData.website.trim() || undefined,
        logo_url: formData.logo_url?.trim() || undefined,
        address: formData.address.trim() || undefined,
        status: formData.status || 'approved'
      };

      if (formData.industry_id) {
        payload.industry_id = parseInt(formData.industry_id, 10);
      }
      if (formData.company_type_id) {
        payload.company_type_id = parseInt(formData.company_type_id, 10);
      }

      const res = await api.post('/companies', payload);
      if (res.data?.success) {
        if (typeof window !== 'undefined' && formData.contact_email) {
          localStorage.setItem(`portal_pwd_${formData.contact_email.toLowerCase()}`, formData.password);
        }
        setShowAddModal(false);
        setCreatedCredentials({
          companyName: formData.company_name,
          contactPerson: formData.contact_person,
          email: formData.contact_email,
          password: formData.password,
          status: formData.status
        });
        setFormData(INITIAL_COMPANY_FORM);
        fetchCompanies(1);
        toast.success('Company created successfully!');
      }
    } catch (err) {
      const errMsg =
        err.response?.data?.errors?.map((e) => e.message).join(', ') ||
        err.response?.data?.message ||
        'Failed to create company';
      toast.error(errMsg);
    } finally {
      setModalLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;

    const userId = resetTarget.user_id || resetTarget.user?.id;
    if (!userId) {
      toast.error('Associated user account ID not found for this company');
      return;
    }

    try {
      setModalLoading(true);
      await api.put(`/users/${userId}`, { password: newPassword });
      const targetEmail = resetTarget.user?.email || resetTarget.contact_email;
      if (typeof window !== 'undefined' && targetEmail) {
        localStorage.setItem(`portal_pwd_${targetEmail.toLowerCase()}`, newPassword);
      }
      toast.success(`Password for ${resetTarget.company_name} updated successfully!`);
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateCompany = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    try {
      setModalLoading(true);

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

      await api.put(`/companies/${editTarget.id}`, payload);

      if (editFormData.status && editFormData.status !== editTarget.status) {
        try {
          await api.patch(`/companies/${editTarget.id}/verify`, {
            status: editFormData.status,
            remark: `Status updated to ${editFormData.status} by Admin via Company Management Edit`
          });
        } catch (verifyErr) {
          console.warn('Status patch warning:', verifyErr);
        }
      }

      const userId = editTarget.user_id || editTarget.user?.id;
      if (editFormData.password.trim() && userId) {
        await api.put(`/users/${userId}`, { password: editFormData.password.trim() });
        const targetEmail = editFormData.contact_email.toLowerCase().trim();
        if (typeof window !== 'undefined' && targetEmail) {
          localStorage.setItem(`portal_pwd_${targetEmail}`, editFormData.password.trim());
        }
      }

      toast.success(`Company '${editFormData.company_name}' updated successfully!`);
      setEditTarget(null);
      fetchCompanies(meta.page);
    } catch (err) {
      const errMsg =
        err.response?.data?.errors?.map((e) => e.message).join(', ') ||
        err.response?.data?.message ||
        'Failed to update company';
      toast.error(errMsg);
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteCompany = async (row) => {
    if (!window.confirm(`Are you sure you want to delete "${row.company_name}"?`)) return;
    try {
      await api.delete(`/companies/${row.id}`);
      toast.success(`Company "${row.company_name}" deleted`);
      setCompanies((prev) => prev.filter((c) => c.id !== row.id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete company');
    }
  };

  const columns = [
    {
      header: 'Company Name',
      key: 'company_name',
      render: (row) => (
        <div>
          <div className="fw-semibold text-dark">{row.company_name}</div>
          <div className="text-muted small">
            {row.industry?.name || 'General Industry'} {row.gst_no ? `• GST: ${row.gst_no.toUpperCase()}` : ''}
          </div>
        </div>
      )
    },
    {
      header: 'Authorized Contact',
      key: 'contact_person',
      render: (row) => (
        <div>
          <div className="small fw-semibold">{row.contact_person}</div>
          {row.contact_designation && <div className="text-muted extra-small">{row.contact_designation}</div>}
          <div className="text-muted small">{row.contact_mobile}</div>
        </div>
      )
    },
    {
      header: 'Login Credentials',
      key: 'credentials',
      render: (row) => {
        const loginEmail = row.user?.email || row.contact_email;
        const isVisible = Boolean(visiblePasswords[row.id]);
        const pwd = getCompanyPassword(row);
        return (
          <div>
            <div className="d-flex align-items-center gap-1 mb-1">
              <span className="badge bg-light text-primary border border-primary-subtle font-monospace" title="Portal Login Email">
                ✉️ {loginEmail}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary py-0 px-1"
                title="Copy Login Email"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(loginEmail);
                    toast.info(`Copied ${loginEmail} to clipboard`);
                  }
                }}
              >
                📋
              </button>
            </div>
            <div className="d-flex align-items-center gap-1">
              <span className="badge bg-light text-dark border border-secondary-subtle font-monospace" title="Portal Login Password">
                🔑 {isVisible ? pwd : '••••••••'}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary py-0 px-1"
                title={isVisible ? 'Hide Password' : 'Show Password'}
                onClick={() => togglePasswordVisibility(row.id)}
              >
                {isVisible ? '👁️‍🗨️' : '👁️'}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary py-0 px-1"
                title="Copy Password"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(pwd);
                    toast.info('Copied password to clipboard');
                  }
                }}
              >
                📋
              </button>
            </div>
            <div className="extra-small text-muted mt-1">
              User Status: <span className="fw-semibold text-success">{row.user?.status || 'active'}</span>
            </div>
          </div>
        );
      }
    },
    {
      header: 'Status',
      key: 'status',
      render: (row) => (
        <div className="d-flex flex-column gap-1 align-items-start">
          <StatusBadge status={row.status} />
          {row.needs_reverification && (
            <span className="badge bg-warning text-dark border border-warning" style={{ fontSize: '0.7rem' }}>
              ⚠ Re-verification Needed
            </span>
          )}
        </div>
      )
    },
    {
      header: 'Registered',
      key: 'created_at',
      render: (row) => (
        <span className="small text-muted">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="btn-group btn-group-sm">
          <Link
            href={`/admin/companies/${row.id}`}
            className="btn btn-outline-primary"
            title="Review verification details and documents"
          >
            Review
          </Link>
          <button
            type="button"
            className="btn btn-outline-secondary"
            title="Edit company profile details"
            onClick={() => handleOpenEdit(row)}
          >
            ✏️ Edit
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            title="Reset login password"
            onClick={() => {
              setResetTarget(row);
              setNewPassword('');
            }}
          >
            🔑 Reset
          </button>
          <button
            type="button"
            className="btn btn-outline-danger"
            title="Delete company"
            onClick={() => handleDeleteCompany(row)}
          >
            🗑️ Delete
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1">Company Management</h1>
          <p className="text-muted small mb-0">
            Review corporate registrations, compliance documents, verification statuses, and employer credentials.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => setShowAddModal(true)}
        >
          <span>➕</span> Add New Company
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="card shadow-sm border-0 mb-4 p-3">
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

      {/* Companies Data Table */}
      <div className="card shadow-sm border-0">
        <DataTable
          columns={columns}
          data={companies}
          loading={loading}
          meta={meta}
          onPageChange={(p) => fetchCompanies(p)}
          emptyMessage="No companies match the current filter criteria."
        />
      </div>

      {/* ADD COMPANY MODAL */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg" centered>
        <Form onSubmit={handleCreateCompany}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Add New Corporate Account</Modal.Title>
          </Modal.Header>
          <Modal.Body className="p-4">
            <h6 className="fw-bold text-primary mb-3">1. Corporate Information</h6>
            <Row className="g-3 mb-4">
              <Col md={12}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Company Name *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. Acme Technologies Pvt Ltd"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Industry</Form.Label>
                  <Form.Select
                    value={formData.industry_id}
                    onChange={(e) => setFormData({ ...formData, industry_id: e.target.value })}
                  >
                    <option value="">Select Industry...</option>
                    {industries.map((ind) => (
                      <option key={ind.id} value={ind.id}>{ind.name}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Company Entity Type</Form.Label>
                  <Form.Select
                    value={formData.company_type_id}
                    onChange={(e) => setFormData({ ...formData, company_type_id: e.target.value })}
                  >
                    <option value="">Select Entity Type...</option>
                    {companyTypes.map((type) => (
                      <option key={type.id} value={type.id}>{type.name}</option>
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
                    value={formData.gst_no}
                    onChange={(e) => setFormData({ ...formData, gst_no: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">PAN Number</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="AABCT3518Q"
                    value={formData.pan_no}
                    onChange={(e) => setFormData({ ...formData, pan_no: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Company Size</Form.Label>
                  <Form.Select
                    value={formData.company_size}
                    onChange={(e) => setFormData({ ...formData, company_size: e.target.value })}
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
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Company Logo</Form.Label>
                  <div className="d-flex align-items-center gap-2">
                    {formData.logo_url && (
                      <>
                        <img
                          src={formData.logo_url}
                          alt="Logo preview"
                          style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: 6, border: '1px solid #dee2e6' }}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          title="Delete logo"
                          onClick={() => setFormData((prev) => ({ ...prev, logo_url: '' }))}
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
                            setFormData((prev) => ({ ...prev, logo_url: res.data.data.url }));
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
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
                    value={formData.contact_person}
                    onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Designation</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. HR Manager / Talent Director"
                    value={formData.contact_designation}
                    onChange={(e) => setFormData({ ...formData, contact_designation: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Portal Login Email *</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="hr@company.com"
                    value={formData.contact_email}
                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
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
                    value={formData.contact_mobile}
                    onChange={(e) => setFormData({ ...formData, contact_mobile: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Initial Password *</Form.Label>
                  <div className="input-group">
                    <Form.Control
                      type={showAddPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                    />
                    <Button
                      variant="outline-secondary"
                      type="button"
                      onClick={() => setShowAddPassword(!showAddPassword)}
                      title={showAddPassword ? 'Hide password' : 'View password'}
                    >
                      {showAddPassword ? '👁️‍🗨️' : '👁️'}
                    </Button>
                  </div>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Verification Status</Form.Label>
                  <Form.Select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="approved">Approved (Active immediately)</option>
                    <option value="pending">Pending Verification</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowAddModal(false)} disabled={modalLoading}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={modalLoading}>
              {modalLoading ? 'Creating Company...' : 'Create & Register Company'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* CREDENTIALS DISPLAY MODAL */}
      <Modal show={Boolean(createdCredentials)} onHide={() => setCreatedCredentials(null)} centered>
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title className="h5 fw-bold">✓ Company Created Successfully</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <p className="mb-3">
            Company account created for <strong>{createdCredentials?.companyName}</strong>. Below are the portal credentials for the company administrator:
          </p>
          <div className="bg-light p-3 rounded border mb-3">
            <div className="mb-2">
              <span className="text-muted small d-block">Authorized Person:</span>
              <strong className="text-dark">{createdCredentials?.contactPerson}</strong>
            </div>
            <div className="mb-2">
              <span className="text-muted small d-block">Login Email:</span>
              <div className="d-flex align-items-center justify-content-between">
                <strong className="fs-6 text-dark font-monospace">{createdCredentials?.email}</strong>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary py-0"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(createdCredentials?.email);
                      toast.info('Login email copied');
                    }
                  }}
                >
                  Copy
                </button>
              </div>
            </div>
            <div className="mb-2">
              <span className="text-muted small d-block">Password:</span>
              <div className="d-flex align-items-center justify-content-between">
                <strong className="fs-6 text-danger font-monospace">{createdCredentials?.password}</strong>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary py-0"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(createdCredentials?.password);
                      toast.info('Password copied');
                    }
                  }}
                >
                  Copy
                </button>
              </div>
            </div>
            <div>
              <span className="text-muted small d-block">Initial Status:</span>
              <StatusBadge status={createdCredentials?.status} />
            </div>
          </div>
          <div className="alert alert-info py-2 px-3 small mb-0">
            ℹ The employer can log in immediately at <code>/login</code> to post jobs and review candidate submissions.
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={() => setCreatedCredentials(null)}>
            Done
          </Button>
        </Modal.Footer>
      </Modal>

      {/* EDIT COMPANY MODAL */}
      <Modal show={Boolean(editTarget)} onHide={() => setEditTarget(null)} size="lg" centered>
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
                    value={editFormData.company_name}
                    onChange={(e) => setEditFormData({ ...editFormData, company_name: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Industry Vertical</Form.Label>
                  <Form.Select
                    value={editFormData.industry_id}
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
                    value={editFormData.company_type_id}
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
                    value={editFormData.gst_no}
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
                    value={editFormData.pan_no}
                    onChange={(e) => setEditFormData({ ...editFormData, pan_no: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Company Size</Form.Label>
                  <Form.Select
                    value={editFormData.company_size}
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
                    value={editFormData.website}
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
                    value={editFormData.address}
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
                    value={editFormData.contact_person}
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
                    value={editFormData.contact_designation}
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
                    value={editFormData.contact_email}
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
                    value={editFormData.contact_mobile}
                    onChange={(e) => setEditFormData({ ...editFormData, contact_mobile: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Verification Status</Form.Label>
                  <Form.Select
                    value={editFormData.status}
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
                      value={editFormData.password}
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
            <Button variant="outline-secondary" onClick={() => setEditTarget(null)} disabled={modalLoading}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={modalLoading}>
              {modalLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* RESET PASSWORD MODAL */}
      <Modal show={Boolean(resetTarget)} onHide={() => { setResetTarget(null); setNewPassword(''); }} centered>
        <Form onSubmit={handleResetPassword}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Reset Company Portal Password</Modal.Title>
          </Modal.Header>
          <Modal.Body className="p-4">
            <p className="mb-3">
              Reset login password for <strong>{resetTarget?.company_name}</strong> (Login: <code>{resetTarget?.user?.email || resetTarget?.contact_email}</code>).
            </p>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">New Password</Form.Label>
              <div className="input-group">
                <Form.Control
                  type={showResetPassword ? 'text' : 'password'}
                  placeholder="Enter new password (min. 6 characters)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoFocus
                />
                <Button
                  variant="outline-secondary"
                  type="button"
                  onClick={() => setShowResetPassword(!showResetPassword)}
                  title={showResetPassword ? 'Hide password' : 'View password'}
                >
                  {showResetPassword ? '👁️‍🗨️' : '👁️'}
                </Button>
              </div>
              <Form.Text className="text-muted extra-small">
                Input text is left blank by default. If you do not want to change the password, simply click Cancel.
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="outline-secondary"
              onClick={() => { setResetTarget(null); setNewPassword(''); }}
              disabled={modalLoading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={modalLoading || !newPassword.trim() || newPassword.trim().length < 6}
            >
              {modalLoading ? 'Resetting...' : 'Update Password'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

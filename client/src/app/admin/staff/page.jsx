'use client';

import React, { useState, useEffect, useCallback } from 'react';
import DataTable from '../../../components/tables/DataTable';
import FilterBar from '../../../components/forms/FilterBar';
import ConfirmModal from '../../../components/modals/ConfirmModal';
import StatusBadge from '../../../components/ui/StatusBadge';
import api from '../../../services/api';
import { toast } from 'react-toastify';
import { Modal, Button, Form } from 'react-bootstrap';
import { useAuth } from '../../../context/AuthContext';

export default function StaffManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);

  // Password visibility state (initially hidden, click eye to reveal)
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);

  const getStaffPassword = (user) => {
    if (!user) return 'Staff@123456';
    if (typeof window !== 'undefined' && user.email) {
      const stored = localStorage.getItem(`portal_pwd_${user.email.toLowerCase()}`);
      if (stored) return stored;
    }
    return user.role === 'admin' ? 'Admin@123456' : 'Staff@123456';
  };

  const togglePasswordVisibility = (userId) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    role: 'staff',
    password: ''
  });

  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    role: 'staff',
    password: ''
  });

  const loadUsers = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(page),
        limit: '10',
        ...(search && { search }),
        ...(roleFilter && { role: roleFilter }),
        ...(statusFilter && { status: statusFilter })
      });

      const res = await api.get(`/users?${query.toString()}`);
      if (res.data?.success) {
        setUsers(res.data.data);
        if (res.data.meta) setPagination(res.data.meta);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers(1);
  }, [loadUsers]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      setModalLoading(true);
      const res = await api.post('/users', formData);
      const createdUser = res.data?.data;
      const effectivePassword = createdUser?.temporaryPassword || formData.password || 'Staff@123456';

      if (typeof window !== 'undefined' && createdUser?.email) {
        localStorage.setItem(`portal_pwd_${createdUser.email.toLowerCase()}`, effectivePassword);
      }

      setShowAddModal(false);
      setFormData({ name: '', email: '', mobile: '', role: 'staff', password: '' });
      loadUsers(pagination.page);

      if (effectivePassword) {
        setCreatedCredentials({
          name: createdUser.name,
          email: createdUser.email,
          role: createdUser.role,
          password: effectivePassword
        });
      } else {
        toast.success('User account created successfully');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally {
      setModalLoading(false);
    }
  };

  const handleOpenEdit = (user) => {
    setEditTarget(user);
    setEditFormData({
      name: user.name || '',
      email: user.email || '',
      mobile: user.mobile || '',
      role: user.role || 'staff',
      password: ''
    });
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    try {
      setModalLoading(true);
      const payload = {
        name: editFormData.name.trim(),
        email: editFormData.email.trim(),
        mobile: editFormData.mobile.trim(),
        role: editFormData.role
      };
      if (editFormData.password.trim()) {
        payload.password = editFormData.password.trim();
        if (typeof window !== 'undefined' && editFormData.email) {
          localStorage.setItem(`portal_pwd_${editFormData.email.toLowerCase()}`, editFormData.password.trim());
        }
      }

      await api.put(`/users/${editTarget.id}`, payload);
      toast.success(
        payload.password
          ? `User updated and password reset successfully!`
          : 'User updated successfully'
      );
      setEditTarget(null);
      loadUsers(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!statusTarget) return;
    try {
      setModalLoading(true);
      const newStatus = statusTarget.status === 'active' ? 'inactive' : 'active';
      await api.patch(`/users/${statusTarget.id}/status`, { status: newStatus });
      toast.success(`User marked as ${newStatus}`);
      setStatusTarget(null);
      loadUsers(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status change failed');
      setStatusTarget(null);
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    try {
      setModalLoading(true);
      await api.delete(`/users/${deleteTarget.id}`);
      toast.success('User deleted successfully');
      setDeleteTarget(null);
      loadUsers(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
      setDeleteTarget(null);
    } finally {
      setModalLoading(false);
    }
  };

  const columns = [
    {
      header: 'Team Member',
      accessor: 'name',
      render: (row) => (
        <div>
          <div className="fw-semibold text-dark">{row.name}</div>
          <div className="text-muted extra-small">ID: #{row.id}</div>
        </div>
      )
    },
    {
      header: 'Login Credentials',
      accessor: 'email',
      render: (row) => {
        const isVisible = Boolean(visiblePasswords[row.id]);
        const pwd = getStaffPassword(row);
        return (
          <div>
            <div className="d-flex align-items-center gap-1 mb-1">
              <span className="badge bg-light text-primary border border-primary-subtle font-monospace" title="Login Email">
                ✉️ {row.email}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary py-0 px-1"
                title="Copy Login Email"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(row.email);
                    toast.info(`Copied ${row.email} to clipboard`);
                  }
                }}
              >
                📋
              </button>
            </div>
            <div className="d-flex align-items-center gap-1">
              <span className="badge bg-light text-dark border border-secondary-subtle font-monospace" title="Login Password">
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
          </div>
        );
      }
    },
    {
      header: 'Mobile',
      accessor: 'mobile',
      render: (row) => row.mobile || <span className="text-muted">—</span>
    },
    {
      header: 'Role',
      accessor: 'role',
      render: (row) => (
        <span className={`badge ${row.role === 'admin' ? 'bg-dark' : 'bg-primary'}`}>
          {row.role === 'admin' ? '🛡️ Administrator' : '👔 Staff Recruiter'}
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      header: 'Actions',
      width: '240px',
      render: (row) => {
        const isSelf = String(row.id) === String(currentUser?.id);

        return (
          <div className="btn-group btn-group-sm">
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => handleOpenEdit(row)}
              title="Edit details or reset password"
            >
              ✏️ Edit
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={isSelf}
              onClick={() => setStatusTarget(row)}
            >
              {row.status === 'active' ? 'Deactivate' : 'Activate'}
            </button>
            <button
              type="button"
              className="btn btn-outline-danger"
              disabled={isSelf}
              onClick={() => setDeleteTarget(row)}
            >
              Delete
            </button>
          </div>
        );
      }
    }
  ];

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Staff & Administrator Directory</h1>
          <p className="text-muted small mb-0">Manage internal recruiter team access, administrative permissions, and security roles</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          + Add New Team Member
        </button>
      </div>

      <FilterBar
        search={search}
        onSearchChange={(val) => setSearch(val)}
        filters={[
          {
            label: 'Role',
            value: roleFilter,
            onChange: (val) => setRoleFilter(val),
            options: [
              { label: 'Administrator', value: 'admin' },
              { label: 'Recruiter Staff', value: 'staff' }
            ]
          },
          {
            label: 'Status',
            value: statusFilter,
            onChange: (val) => setStatusFilter(val),
            options: [
              { label: 'Active', value: 'active' },
              { label: 'Inactive', value: 'inactive' },
              { label: 'Blocked', value: 'blocked' }
            ]
          }
        ]}
        onReset={() => {
          setSearch('');
          setRoleFilter('');
          setStatusFilter('');
        }}
      />

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => loadUsers(p)}
      />

      {/* Add User Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
        <Form onSubmit={handleCreateUser}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Add Team Member</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Full Name *</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                autoFocus
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Email Address *</Form.Label>
              <Form.Control
                type="email"
                placeholder="e.g. jdoe@portal.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Mobile Number</Form.Label>
              <Form.Control
                type="text"
                placeholder="+91-9876543210"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Role *</Form.Label>
              <Form.Select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="staff">Staff (Recruiter)</option>
                <option value="admin">Administrator (Full Access)</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label className="small fw-semibold">Initial Password (Optional)</Form.Label>
              <div className="input-group">
                <Form.Control
                  type={showAddPassword ? 'text' : 'password'}
                  placeholder="Leave blank to auto-generate temporary password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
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
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowAddModal(false)} disabled={modalLoading}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={modalLoading}>
              {modalLoading ? 'Creating...' : 'Create Account'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Status Toggle Modal */}
      <ConfirmModal
        show={Boolean(statusTarget)}
        onHide={() => setStatusTarget(null)}
        onConfirm={handleToggleStatus}
        title="Change Account Status"
        message={`Are you sure you want to ${statusTarget?.status === 'active' ? 'deactivate' : 'activate'} ${statusTarget?.name}'s access?`}
        confirmText="Confirm Status Change"
        confirmVariant={statusTarget?.status === 'active' ? 'warning' : 'success'}
        loading={modalLoading}
      />

      {/* Delete User Modal */}
      <ConfirmModal
        show={Boolean(deleteTarget)}
        onHide={() => setDeleteTarget(null)}
        onConfirm={handleDeleteUser}
        title="Delete User Account"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This action soft-deletes the user and terminates all active sessions.`}
        confirmText="Delete User"
        confirmVariant="danger"
        loading={modalLoading}
      />

      {/* Edit User Modal */}
      <Modal show={Boolean(editTarget)} onHide={() => setEditTarget(null)} centered>
        <Form onSubmit={handleUpdateUser}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Edit Team Member</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Full Name *</Form.Label>
              <Form.Control
                type="text"
                placeholder="Full Name"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Login Email *</Form.Label>
              <Form.Control
                type="email"
                placeholder="user@portal.com"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Mobile Number</Form.Label>
              <Form.Control
                type="text"
                placeholder="+91-9876543210"
                value={editFormData.mobile}
                onChange={(e) => setEditFormData({ ...editFormData, mobile: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Role *</Form.Label>
              <Form.Select
                value={editFormData.role}
                onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
              >
                <option value="staff">Staff (Recruiter)</option>
                <option value="admin">Administrator (Full Access)</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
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
                Enter a new password (min. 6 characters) if you want to reset this user&apos;s login password.
              </Form.Text>
            </Form.Group>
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

      {/* Account Credentials Created Modal */}
      <Modal show={Boolean(createdCredentials)} onHide={() => setCreatedCredentials(null)} centered>
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title className="h5 fw-bold">✓ Credentials Created Successfully</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <p className="mb-3">
            Account created for <strong>{createdCredentials?.name}</strong> (<em>{createdCredentials?.role?.toUpperCase()}</em>). Below are the login credentials:
          </p>
          <div className="bg-light p-3 rounded border mb-3">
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
                      toast.info('Email copied');
                    }
                  }}
                >
                  Copy
                </button>
              </div>
            </div>
            <div>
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
          </div>
          <div className="alert alert-info py-2 px-3 small mb-0">
            ℹ The team member can use these credentials to log in at <code>/login</code>.
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={() => setCreatedCredentials(null)}>
            Done
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}


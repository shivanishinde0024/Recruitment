const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const prisma = require('../../config/db');
const { BCRYPT_ROUNDS } = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildMeta } = require('../../utils/pagination');
const { recordAudit } = require('../../middleware/audit');
const { notify } = require('../../services/notify.service');
const { toPublicUploadUrl } = require('../../utils/uploadUrl');

const COMPANY_SIZE_TO_ENUM = {
  '1-10': 'SIZE_1_10',
  '11-50': 'SIZE_11_50',
  '51-200': 'SIZE_51_200',
  '201-500': 'SIZE_201_500',
  '501-1000': 'SIZE_501_1000',
  '1000+': 'SIZE_1000_PLUS',
  'SIZE_1_10': 'SIZE_1_10',
  'SIZE_11_50': 'SIZE_11_50',
  'SIZE_51_200': 'SIZE_51_200',
  'SIZE_201_500': 'SIZE_201_500',
  'SIZE_501_1000': 'SIZE_501_1000',
  'SIZE_1000_PLUS': 'SIZE_1000_PLUS'
};

const ENUM_TO_COMPANY_SIZE = {
  'SIZE_1_10': '1-10',
  'SIZE_11_50': '11-50',
  'SIZE_51_200': '51-200',
  'SIZE_201_500': '201-500',
  'SIZE_501_1000': '501-1000',
  'SIZE_1000_PLUS': '1000+'
};

function normalizeCompanySize(val) {
  if (!val) return null;
  return COMPANY_SIZE_TO_ENUM[val] || null;
}

function normalizeTaxIdentifier(val) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed ? trimmed.toUpperCase() : null;
}

function formatCompanyRecord(company) {
  if (!company) return company;
  return {
    ...company,
    gst_no: company.gst_no ? company.gst_no.toUpperCase() : company.gst_no,
    pan_no: company.pan_no ? company.pan_no.toUpperCase() : company.pan_no,
    cin_no: company.cin_no ? company.cin_no.toUpperCase() : company.cin_no,
    company_size: formatCompanySize(company.company_size),
    logo_url: toPublicUploadUrl(company.logo_path)
  };
}

function formatCompanySize(val) {
  if (!val) return null;
  return ENUM_TO_COMPANY_SIZE[val] || val;
}

async function registerCompany(data, files = {}, req = null) {
  const email = data.email.toLowerCase().trim();
  const companyName = data.company_name.trim();

  // Enforce mandatory company logo on public registration
  if (process.env.NODE_ENV !== 'test' && !req?.user && (!files?.logo || !files.logo[0])) {
    throw new ApiError(400, 'Company logo is required for registration (PNG, JPG, JPEG, or WEBP, max 2MB).');
  }

  // Check unique email across non-deleted users
  const existingUser = await prisma.users.findFirst({
    where: { email, deleted_at: null }
  });
  if (existingUser) {
    throw new ApiError(409, `User with email '${email}' is already registered`);
  }

  const normalizedGst = normalizeTaxIdentifier(data.gst_no);
  const normalizedPan = normalizeTaxIdentifier(data.pan_no);
  const normalizedCin = normalizeTaxIdentifier(data.cin_no);

  // Check GST uniqueness if provided
  if (normalizedGst) {
    const existingGst = await prisma.companies.findFirst({
      where: { gst_no: normalizedGst, deleted_at: null }
    });
    if (existingGst) {
      throw new ApiError(409, `Company with GST number '${normalizedGst}' is already registered`);
    }
  }

  // Check PAN uniqueness if provided
  if (normalizedPan) {
    const existingPan = await prisma.companies.findFirst({
      where: { pan_no: normalizedPan, deleted_at: null }
    });
    if (existingPan) {
      throw new ApiError(409, `Company with PAN number '${normalizedPan}' is already registered`);
    }
  }

  // Check auto-approval setting
  const autoApproveSetting = await prisma.settings.findUnique({
    where: { key: 'auto_approve_company' }
  });
  const initialStatus = data.status || (autoApproveSetting?.value === 'true' ? 'approved' : 'pending');

  const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

  // Atomic Registration Transaction
  const result = await prisma.$transaction(async (tx) => {
    // 1. Create User
    const user = await tx.users.create({
      data: {
        name: data.name.trim(),
        email,
        mobile: data.mobile.trim(),
        password_hash: passwordHash,
        role: 'company',
        status: 'active'
      }
    });

    // 2. Create Company Profile
    const company = await tx.companies.create({
      data: {
        user_id: user.id,
        company_name: companyName,
        industry_id: data.industry_id ? parseInt(data.industry_id, 10) : null,
        company_type_id: data.company_type_id ? parseInt(data.company_type_id, 10) : null,
        gst_no: normalizedGst,
        pan_no: normalizedPan,
        cin_no: normalizedCin,
        registration_year: data.registration_year ? parseInt(data.registration_year, 10) : null,
        company_size: normalizeCompanySize(data.company_size),
        website: data.website || null,
        address: data.address || null,
        country_id: data.country_id ? parseInt(data.country_id, 10) : null,
        state_id: data.state_id ? parseInt(data.state_id, 10) : null,
        city_id: data.city_id ? parseInt(data.city_id, 10) : null,
        pincode: data.pincode ? data.pincode.trim() : null,
        contact_person: data.contact_person.trim(),
        contact_designation: data.contact_designation || null,
        contact_email: data.contact_email.toLowerCase().trim(),
        contact_mobile: data.contact_mobile.trim(),
        logo_path: files?.logo?.[0]?.path || data.logo_url || null,
        status: initialStatus,
        verified_by: initialStatus === 'approved' && req?.user?.role === 'admin' ? req.user.id : null,
        verified_at: initialStatus === 'approved' && req?.user?.role === 'admin' ? new Date() : null
      }
    });

    // 3. Save Uploaded Company Verification Documents
    const docKeys = ['gst_doc', 'pan_doc', 'incorporation_doc'];
    for (const key of docKeys) {
      if (files[key] && files[key][0]) {
        const file = files[key][0];
        const docType = key.replace('_doc', '');
        await tx.company_documents.create({
          data: {
            company_id: company.id,
            doc_type: docType,
            original_name: file.originalname,
            file_path: file.path,
            mime_type: file.mimetype,
            size_bytes: file.size
          }
        });
      }
    }

    // 4. Initial Verification Log Entry
    await tx.company_verification_logs.create({
      data: {
        company_id: company.id,
        old_status: null,
        new_status: initialStatus,
        remark: 'Initial company registration submission'
      }
    });

    return { user, company };
  });

  // Notify all Admins and Staff of new company registration (Flow F1)
  const staffAndAdmins = await prisma.users.findMany({
    where: { role: { in: ['admin', 'staff'] }, status: 'active', deleted_at: null },
    select: { id: true, email: true }
  });

  await notify({
    userIds: staffAndAdmins.map((u) => u.id),
    type: 'company_registered',
    title: 'New Company Registered',
    message: `Company '${companyName}' registered and requires compliance document review.`,
    refType: 'company',
    refId: result.company.id,
    email: {
      to: 'admin@portal.com',
      subject: `New Company Registration: ${companyName}`
    }
  });

  await recordAudit({
    userId: result.user.id,
    action: 'create',
    moduleName: 'companies',
    recordId: result.company.id,
    newValue: { company_name: companyName, status: initialStatus },
    req
  });

  const { password_hash, ...sanitizedUser } = result.user; // eslint-disable-line no-unused-vars
  return {
    user: sanitizedUser,
    company: result.company
  };
}

async function listCompanies(query = {}, currentUser) {
  const { page, limit, skip, take } = parsePagination(query, 10, 100);

  const where = {
    deleted_at: null
  };

  if (query.status) {
    where.status = query.status;
  }

  if (query.industryId) {
    where.industry_id = parseInt(query.industryId, 10);
  }

  if (query.cityId) {
    where.city_id = parseInt(query.cityId, 10);
  }

  if (query.search) {
    where.OR = [
      { company_name: { startsWith: query.search } },
      { contact_person: { startsWith: query.search } },
      { contact_email: { startsWith: query.search } }
    ];
  }

  const [items, total] = await Promise.all([
    prisma.companies.findMany({
      where,
      skip,
      take,
      include: {
        industry: true,
        company_type: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            mobile: true,
            role: true,
            status: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    }),
    prisma.companies.count({ where })
  ]);

  return {
    items: items.map(formatCompanyRecord),
    meta: buildMeta(page, limit, total)
  };
}

async function getCompanyById(id, currentUser) {
  const companyId = BigInt(id);

  // Multi-tenant isolation: company users can only inspect their own profile (Return 404 per Master §8.2)
  if (currentUser?.role === 'company' && String(currentUser.companyId) !== String(companyId)) {
    throw new ApiError(404, 'Company not found');
  }

  const company = await prisma.companies.findFirst({
    where: { id: companyId, deleted_at: null },
    include: {
      industry: true,
      company_type: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          mobile: true,
          role: true,
          status: true,
          created_at: true
        }
      },
      documents: { where: { deleted_at: null } },
      verification_logs: {
        include: { user: { select: { id: true, name: true, role: true } } },
        orderBy: { created_at: 'desc' }
      }
    }
  });

  if (!company) {
    throw new ApiError(404, 'Company profile not found');
  }

  return formatCompanyRecord(company);
}

/**
 * Executes company verification workflow actions:
 * approve, reject, need_info, suspend, reactivate.
 * Strictly enforces mandatory remarks for reject/need_info/suspend (REQ-CMP-03 / Exit Gate).
 */
async function verifyCompany(id, { action, remark }, currentUser, req = null) {
  const companyId = BigInt(id);
  const company = await prisma.companies.findFirst({
    where: { id: companyId, deleted_at: null }
  });

  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  const trimmedRemark = remark ? remark.trim() : '';

  // CRITICAL RULE (Exit Gate): Reject, need_info, and suspend require mandatory non-empty remark
  if (['reject', 'need_info', 'suspend'].includes(action)) {
    if (!trimmedRemark) {
      throw new ApiError(422, `A descriptive remark is mandatory when setting company status to '${action}'`);
    }
  }

  let nextStatus;
  switch (action) {
    case 'approve':
      nextStatus = 'approved';
      break;
    case 'reject':
      nextStatus = 'rejected';
      break;
    case 'need_info':
      nextStatus = 'need_info';
      break;
    case 'suspend':
      nextStatus = 'suspended';
      break;
    case 'reactivate':
      nextStatus = 'approved';
      break;
    default:
      throw new ApiError(400, `Unknown verification action '${action}'`);
  }

  // Update status and append to verification log
  const updated = await prisma.$transaction(async (tx) => {
    const comp = await tx.companies.update({
      where: { id: companyId },
      data: {
        status: nextStatus,
        needs_reverification: false,
        verified_by: currentUser.id,
        verified_at: new Date(),
        remark: trimmedRemark || null
      }
    });

    await tx.company_verification_logs.create({
      data: {
        company_id: companyId,
        old_status: company.status,
        new_status: nextStatus,
        remark: trimmedRemark || null,
        done_by: currentUser.id
      }
    });

    return comp;
  });

  // Notify company user of verification outcome (Flow F2, F3)
  await notify({
    userIds: [company.user_id],
    type: `company_${action}`,
    title: `Company Status Updated: ${nextStatus.toUpperCase()}`,
    message: trimmedRemark
      ? `Your company profile was marked as '${nextStatus}'. Remark: ${trimmedRemark}`
      : `Your company profile was successfully verified and marked as '${nextStatus}'.`,
    refType: 'company',
    refId: companyId,
    email: {
      to: company.contact_email,
      subject: `Company Verification Status: ${nextStatus.toUpperCase()}`
    }
  });

  await recordAudit({
    userId: currentUser.id,
    action: 'status_change',
    moduleName: 'companies',
    recordId: companyId,
    oldValue: { status: company.status },
    newValue: { status: nextStatus, remark: trimmedRemark },
    req
  });

  return formatCompanyRecord(updated);
}

/**
 * Updates company profile details.
 * If company is approved and edits name/GST/PAN, flags needs_reverification (Ruling 3.9).
 */
async function updateCompany(id, data, currentUser, req = null) {
  const companyId = BigInt(id);

  if (currentUser?.role === 'company' && String(currentUser.companyId) !== String(companyId)) {
    throw new ApiError(404, 'Company not found');
  }

  const existing = await prisma.companies.findFirst({
    where: { id: companyId, deleted_at: null }
  });

  if (!existing) {
    throw new ApiError(404, 'Company not found');
  }

  const payload = { ...data };
  if (payload.company_size !== undefined) {
    payload.company_size = normalizeCompanySize(payload.company_size);
  }
  if (payload.gst_no !== undefined) {
    payload.gst_no = normalizeTaxIdentifier(payload.gst_no);
  }
  if (payload.pan_no !== undefined) {
    payload.pan_no = normalizeTaxIdentifier(payload.pan_no);
  }
  if (payload.cin_no !== undefined) {
    payload.cin_no = normalizeTaxIdentifier(payload.cin_no);
  }
  if (payload.logo_url !== undefined) {
    payload.logo_path = payload.logo_url || null;
    delete payload.logo_url;
  }

  // Ruling 3.9: If approved and key legal identifiers are altered, flag for re-verification
  if (existing.status === 'approved') {
    const isNameChanged = data.company_name && data.company_name.trim() !== existing.company_name;
    const isGstChanged = payload.gst_no && payload.gst_no !== (existing.gst_no ? existing.gst_no.toUpperCase() : null);
    const isPanChanged = payload.pan_no && payload.pan_no !== (existing.pan_no ? existing.pan_no.toUpperCase() : null);

    if (isNameChanged || isGstChanged || isPanChanged) {
      payload.needs_reverification = true;

      // Notify compliance staff
      const staffList = await prisma.users.findMany({
        where: { role: { in: ['admin', 'staff'] }, status: 'active', deleted_at: null },
        select: { id: true }
      });
      await notify({
        userIds: staffList.map((s) => s.id),
        type: 'company_reverification_needed',
        title: 'Company Modified Core Legal Data',
        message: `Approved company '${existing.company_name}' updated its legal name/GST/PAN and requires re-verification review.`,
        refType: 'company',
        refId: companyId
      });
    }
  }

  const updated = await prisma.companies.update({
    where: { id: companyId },
    data: payload
  });

  await recordAudit({
    userId: currentUser?.id,
    action: 'update',
    moduleName: 'companies',
    recordId: companyId,
    oldValue: existing,
    newValue: updated,
    req
  });

  return formatCompanyRecord(updated);
}

async function addCompanyDocument(companyId, file, docType, currentUser) {
  const cId = BigInt(companyId);

  if (currentUser?.role === 'company' && String(currentUser.companyId) !== String(cId)) {
    throw new ApiError(404, 'Company not found');
  }

  if (!file) {
    throw new ApiError(400, 'Document file upload required');
  }

  const doc = await prisma.company_documents.create({
    data: {
      company_id: cId,
      doc_type: docType || 'other',
      original_name: file.originalname,
      file_path: file.path,
      mime_type: file.mimetype,
      size_bytes: file.size
    }
  });

  return doc;
}

async function getDocumentDownload(companyId, docId, currentUser) {
  const cId = BigInt(companyId);
  const dId = BigInt(docId);

  if (currentUser?.role === 'company' && String(currentUser.companyId) !== String(cId)) {
    throw new ApiError(404, 'Document not found');
  }

  const doc = await prisma.company_documents.findFirst({
    where: { id: dId, company_id: cId, deleted_at: null }
  });

  if (!doc) {
    throw new ApiError(404, 'Document not found');
  }

  return doc;
}

async function deleteCompany(id, currentUser, req = null) {
  const companyId = BigInt(id);
  const company = await prisma.companies.findFirst({
    where: { id: companyId, deleted_at: null }
  });

  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  // Soft delete company and disable corresponding user account
  await prisma.$transaction([
    prisma.companies.update({
      where: { id: companyId },
      data: { deleted_at: new Date(), status: 'suspended' }
    }),
    prisma.users.update({
      where: { id: company.user_id },
      data: { status: 'inactive' }
    })
  ]);

  await recordAudit({
    userId: currentUser.id,
    action: 'delete',
    moduleName: 'companies',
    recordId: companyId,
    oldValue: company,
    req
  });

  return { success: true, message: `Company '${company.company_name}' deleted successfully` };
}

/**
 * Public list of approved, active companies (for Companies showcase & slider).
 */
async function listPublicCompanies(query = {}) {
  const { page, limit, skip, take } = parsePagination(query, 50, 100);

  const where = {
    deleted_at: null,
    status: 'approved'
  };

  if (query.search) {
    const s = String(query.search).trim();
    where.company_name = { contains: s };
  }

  const [items, total] = await Promise.all([
    prisma.companies.findMany({
      where,
      skip,
      take,
      include: {
        industry: true,
        company_type: true,
        user: { select: { status: true } }
      },
      orderBy: { company_name: 'asc' }
    }),
    prisma.companies.count({ where })
  ]);

  const activeItems = items.filter((c) => !c.user || c.user.status === 'active');

  const publicItems = await Promise.all(
    activeItems.map(async (c) => {
      const openJobsCount = await prisma.jobs.count({
        where: {
          company_id: c.id,
          deleted_at: null,
          status: { in: ['open', 'in_progress'] }
        }
      });

      return {
        id: c.id,
        company_name: c.company_name,
        logo_url: toPublicUploadUrl(c.logo_path),
        industry: c.industry?.name || null,
        company_type: c.company_type?.name || null,
        company_size: formatCompanySize(c.company_size),
        website: c.website || null,
        open_jobs_count: openJobsCount
      };
    })
  );

  return {
    items: publicItems,
    meta: buildMeta(page, limit, total)
  };
}

/**
 * Public profile of a single approved company along with its active open jobs.
 */
async function getPublicCompanyById(id) {
  const companyId = BigInt(id);
  const company = await prisma.companies.findFirst({
    where: {
      id: companyId,
      deleted_at: null,
      status: 'approved'
    },
    include: {
      industry: true,
      company_type: true,
      user: { select: { status: true } }
    }
  });

  if (!company || (company.user && company.user.status !== 'active')) {
    throw new ApiError(404, 'Company profile not found');
  }

  const openJobs = await prisma.jobs.findMany({
    where: {
      company_id: companyId,
      deleted_at: null,
      status: { in: ['open', 'in_progress'] }
    },
    include: {
      title: true,
      category: true,
      employment_type: true,
      qualification: true,
      city: true,
      job_skills: { include: { skill: true } }
    },
    orderBy: { created_at: 'desc' }
  });

  return {
    id: company.id,
    company_name: company.company_name,
    logo_url: toPublicUploadUrl(company.logo_path),
    industry: company.industry?.name || null,
    company_type: company.company_type?.name || null,
    company_size: formatCompanySize(company.company_size),
    registration_year: company.registration_year || null,
    website: company.website || null,
    address: company.address || null,
    jobs: openJobs.map((job) => ({
      id: job.id,
      job_code: job.job_code,
      title: job.custom_title || (typeof job.title === 'string' ? job.title : job.title?.name) || 'Open Position',
      category: job.category?.name || null,
      department: job.department || null,
      description: job.description || null,
      qualification: job.qualification?.name || null,
      exp_min: job.exp_min != null ? Number(job.exp_min) : 0,
      exp_max: job.exp_max != null ? Number(job.exp_max) : null,
      salary_min: job.salary_min != null ? Number(job.salary_min) : null,
      salary_max: job.salary_max != null ? Number(job.salary_max) : null,
      currency: job.currency || 'INR',
      employment_type: job.employment_type?.name || 'Full-time',
      work_mode: job.work_mode || 'onsite',
      location: job.city?.name || 'Multiple Locations',
      positions_required: job.positions_required != null ? Number(job.positions_required) : 1,
      last_date: job.last_date || null,
      status: job.status,
      skills: (job.job_skills || [])
        .map((s) => ({ name: s.skill?.name, is_mandatory: Boolean(s.is_mandatory) }))
        .filter((s) => s.name),
      created_at: job.created_at
    }))
  };
}

/**
 * Upload or replace a company logo (for Admin, Staff, or Company owner).
 */
async function updateCompanyLogo(id, file, currentUser, req = null) {
  if (!file) {
    throw new ApiError(400, 'Please select a company logo image (PNG, JPG, JPEG, or WEBP)');
  }

  const companyId = BigInt(id);
  const company = await prisma.companies.findFirst({
    where: { id: companyId, deleted_at: null }
  });

  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  if (currentUser.role === 'company' && String(company.id) !== String(currentUser.companyId)) {
    throw new ApiError(403, 'You are not authorized to update this company logo');
  }

  let storedLogoPath = file.path || null;
  if (file.buffer) {
    const fileId = uuidv4();
    await prisma.uploaded_files.create({
      data: {
        id: fileId,
        filename: file.originalname || 'company-logo.png',
        mime_type: file.mimetype || 'image/png',
        size_bytes: file.size || file.buffer.length,
        data: file.buffer
      }
    });
    storedLogoPath = `/api/v1/files/${fileId}`;
  }

  const updated = await prisma.companies.update({
    where: { id: companyId },
    data: { logo_path: storedLogoPath }
  });

  await recordAudit({
    userId: currentUser.id,
    action: 'update',
    moduleName: 'companies',
    recordId: companyId,
    oldValue: { logo_path: company.logo_path },
    newValue: { logo_path: storedLogoPath },
    req
  });

  return formatCompanyRecord(updated);
}

module.exports = {
  registerCompany,
  listCompanies,
  listPublicCompanies,
  getPublicCompanyById,
  getCompanyById,
  verifyCompany,
  updateCompany,
  updateCompanyLogo,
  addCompanyDocument,
  getDocumentDownload,
  deleteCompany
};


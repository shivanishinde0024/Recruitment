const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/app');
const prisma = require('../../src/config/db');
const { JWT_ACCESS_SECRET } = require('../../src/config/env');

function signToken(payload) {
  return jwt.sign(payload, JWT_ACCESS_SECRET, { expiresIn: '15m' });
}

describe('Website Management, Public Jobs & Public Companies Endpoints', () => {
  let adminToken;
  let companyToken;
  let staffToken;
  let approvedCompany;
  let pendingCompany;

  beforeAll(async () => {
    const adminUser = await prisma.users.create({
      data: {
        name: 'Website Admin',
        email: 'webadmin@portal.com',
        mobile: '9999990001',
        password_hash: 'hash',
        role: 'admin',
        status: 'active'
      }
    });

    const staffUser = await prisma.users.create({
      data: {
        name: 'Staff User',
        email: 'webstaff@portal.com',
        mobile: '9999990002',
        password_hash: 'hash',
        role: 'staff',
        status: 'active'
      }
    });

    const compUser1 = await prisma.users.create({
      data: {
        name: 'Approved Co User',
        email: 'approvedco@portal.com',
        mobile: '9999990003',
        password_hash: 'hash',
        role: 'company',
        status: 'active'
      }
    });

    const compUser2 = await prisma.users.create({
      data: {
        name: 'Pending Co User',
        email: 'pendingco@portal.com',
        mobile: '9999990004',
        password_hash: 'hash',
        role: 'company',
        status: 'active'
      }
    });

    approvedCompany = await prisma.companies.create({
      data: {
        user_id: compUser1.id,
        company_name: 'TechNova Solutions',
        contact_person: 'Jane',
        contact_email: 'hr@technova.com',
        contact_mobile: '9999990003',
        logo_path: 'uploads/logos/2026/12/technova.png',
        status: 'approved'
      }
    });

    pendingCompany = await prisma.companies.create({
      data: {
        user_id: compUser2.id,
        company_name: 'Hidden Pending Corp',
        contact_person: 'Bob',
        contact_email: 'hr@hidden.com',
        contact_mobile: '9999990004',
        status: 'pending'
      }
    });

    // Create 5 open jobs for approvedCompany & 1 for pendingCompany
    for (let i = 1; i <= 5; i += 1) {
      await prisma.jobs.create({
        data: {
          job_code: `JOB-PUB-${i}`,
          company_id: approvedCompany.id,
          custom_title: `Public Role ${i}`,
          status: 'open',
          positions_required: 2,
          created_by: adminUser.id
        }
      });
    }

    await prisma.jobs.create({
      data: {
        job_code: 'JOB-HIDDEN-1',
        company_id: pendingCompany.id,
        custom_title: 'Hidden Pending Job',
        status: 'open',
        positions_required: 1,
        created_by: adminUser.id
      }
    });

    adminToken = signToken({ sub: String(adminUser.id), role: 'admin', email: adminUser.email });
    staffToken = signToken({ sub: String(staffUser.id), role: 'staff', email: staffUser.email });
    companyToken = signToken({
      sub: String(compUser1.id),
      role: 'company',
      email: compUser1.email,
      companyId: String(approvedCompany.id)
    });
  });

  test('GET /api/v1/settings/public returns active slides, about, contact, sections without SMTP secrets', async () => {
    const res = await request(app).get('/api/v1/settings/public');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.slides)).toBe(true);
    expect(res.body.data.about).toHaveProperty('mission');
    expect(res.body.data.contact).toHaveProperty('email');
    expect(res.body.data.sections).toHaveProperty('hero_slider');
    expect(res.body.data).not.toHaveProperty('smtp_pass');
  });

  test('Admin can update slides/about/contact and non-admin is blocked with 403', async () => {
    const unauthRes = await request(app)
      .put('/api/v1/settings')
      .send({ about_heading: 'Hacked' });
    expect(unauthRes.status).toBe(401);

    const staffRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ about_heading: 'Hacked' });
    expect(staffRes.status).toBe(403);

    const compRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${companyToken}`)
      .send({ about_heading: 'Hacked' });
    expect(compRes.status).toBe(403);

    const slides = [
      { id: 's1', heading: 'Active Banner', is_active: true, display_order: 1, image_url: '/img1.png' },
      { id: 's2', heading: 'Inactive Banner', is_active: false, display_order: 2, image_url: '/img2.png' }
    ];

    const adminRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        about_heading: 'Dynamic Admin Heading',
        contact_email: 'desk@technova.com',
        website_slides: JSON.stringify(slides)
      });
    expect(adminRes.status).toBe(200);

    const pubRes = await request(app).get('/api/v1/settings/public');
    expect(pubRes.status).toBe(200);
    expect(pubRes.body.data.about.heading).toBe('Dynamic Admin Heading');
    expect(pubRes.body.data.contact.email).toBe('desk@technova.com');
    expect(pubRes.body.data.slides.length).toBe(1);
    expect(pubRes.body.data.slides[0].heading).toBe('Active Banner');
  });

  test('GET /api/v1/jobs/public returns approved company name & logo_url and respects limit=4', async () => {
    const res = await request(app).get('/api/v1/jobs/public?limit=4');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(4);
    expect(res.body.data[0].company_name).toBe('TechNova Solutions');
    expect(res.body.data[0].company_logo_url).toBe('/uploads/logos/2026/12/technova.png');
    expect(res.body.data.some((j) => j.job_code === 'JOB-HIDDEN-1')).toBe(false);
  });

  test('GET /api/v1/companies/public returns only approved active companies with logo_url', async () => {
    const res = await request(app).get('/api/v1/companies/public');
    expect(res.status).toBe(200);
    const names = res.body.data.map((c) => c.company_name);
    expect(names).toContain('TechNova Solutions');
    expect(names).not.toContain('Hidden Pending Corp');

    const profileRes = await request(app).get(`/api/v1/companies/public/${approvedCompany.id}`);
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.company_name).toBe('TechNova Solutions');
    expect(profileRes.body.data.jobs.length).toBe(5);

    const hiddenProfileRes = await request(app).get(`/api/v1/companies/public/${pendingCompany.id}`);
    expect(hiddenProfileRes.status).toBe(404);
  });
});

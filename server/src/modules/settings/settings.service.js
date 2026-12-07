const prisma = require('../../config/db');
const ApiError = require('../../utils/ApiError');
const { recordAudit } = require('../../middleware/audit');
const nodemailer = require('nodemailer');
const env = require('../../config/env');

// Default system + website settings map
const DEFAULT_SLIDES = [
  {
    id: 'slide-1',
    heading: 'Your Career Launchpad: Learn, Grow, Get Hired & Build',
    subheading:
      'Connecting ambitious talent with verified corporate employers, curated skill certifications, and live placement drives.',
    image_url:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80',
    primary_btn_text: 'Explore Open Jobs',
    primary_btn_url: '/jobs',
    secondary_btn_text: 'Partner Companies',
    secondary_btn_url: '/companies',
    is_active: true,
    display_order: 1
  },
  {
    id: 'slide-2',
    heading: 'Hire Pre-Screened, Industry-Ready Talent Faster',
    subheading:
      'Register your organization, publish verified requisitions, and review algorithmically matched candidates from one unified portal.',
    image_url:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1920&q=80',
    primary_btn_text: 'Register Company',
    primary_btn_url: '/register',
    secondary_btn_text: 'Contact Placement Desk',
    secondary_btn_url: '/contact',
    is_active: true,
    display_order: 2
  },
  {
    id: 'slide-3',
    heading: 'Applied AI, Data Analytics & Career Readiness Labs',
    subheading:
      'Master in-demand technical skills, practice 1-on-1 mock interviews, and validate your credentials with our interactive tools.',
    image_url:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1920&q=80',
    primary_btn_text: 'Explore Courses',
    primary_btn_url: '/courses',
    secondary_btn_text: 'Try Interactive Tools',
    secondary_btn_url: '/tools',
    is_active: true,
    display_order: 3
  }
];

const DEFAULT_ABOUT_OBJECTIVES = [
  'Deliver milestone-based career roadmaps from academic foundations to executive placement.',
  'Bridge classroom learning and corporate expectations through applied technical certifications.',
  'Connect verified talent directly with approved hiring partners through transparent matching.',
  'Empower emerging entrepreneurs with market intelligence and venture validation support.'
];

const DEFAULT_WHY_CHOOSE_US = [
  'Algorithmic talent-to-job matching with transparent skill scoring.',
  'Verified & approved corporate employers across diverse industries.',
  'Dedicated recruiter facilitation from application to confirmed offer.',
  'Built-in AI prompt labs, unit economics calculators, and credential verification.'
];

const DEFAULT_TOOLS_CONFIG = {
  unit_economics: {
    enabled: true,
    badge: 'Interactive Lab 1',
    title: 'Start-up Unit Economics & Runway Calculator',
    subtitle: "Model your venture's CAC, LTV, payback period, and monthly burn runway in real-time."
  },
  ai_prompt_sandbox: {
    enabled: true,
    badge: 'Interactive Lab 2',
    title: 'Applied AI & Prompt Engineering Sandbox',
    subtitle: "Preview enterprise-grade prompt framework orchestration taught in SQA's Applied AI certification."
  },
  certificate_verifier: {
    enabled: true,
    badge: 'Verifiable Credentials',
    title: 'Digital Certificate & Seal Authentication',
    subtitle: 'Real-time credential lookup stamped with the official Success Quest Academy embossed seal.',
    default_code: 'SQA-2026-AI01',
    image_url: ''
  },
  custom_tools: []
};

const DEFAULT_SETTINGS = {
  auto_approve_company: 'false',
  default_lock_minutes: '15',
  max_failed_logins: '5',
  jwt_access_expiry_minutes: '15',
  hide_candidate_contact_until_confirmed: 'true',
  smtp_host: env.SMTP_HOST || 'smtp.example.com',
  smtp_port: String(env.SMTP_PORT || 587),
  smtp_user: env.SMTP_USER || 'no-reply@portal.com',
  smtp_pass: '',
  mail_from: env.MAIL_FROM || 'Recruitment Portal <no-reply@portal.com>',
  daily_reminder_hour: '9',

  // Website Management Defaults
  website_slides: JSON.stringify(DEFAULT_SLIDES),
  about_heading: 'Nurturing Young Minds & Connecting Talent With Opportunity',
  about_intro:
    'Success Quest Academy (SQA) & Recruitment Portal is an integrated career launchpad and enterprise staffing platform guiding students, professionals, and hiring partners from day one to confirmed placement.',
  about_image_url:
    'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80',
  about_mission:
    'To empower students and rising professionals with industry-grade skills, structured career roadmaps, and direct corporate placement pathways while giving employers a reliable, pre-screened hiring pipeline.',
  about_vision:
    'To be the premier catalyst for career excellence, corporate readiness, and entrepreneurial innovation across every stage of professional growth.',
  about_objectives: JSON.stringify(DEFAULT_ABOUT_OBJECTIVES),
  about_why_choose_us: JSON.stringify(DEFAULT_WHY_CHOOSE_US),

  contact_org_name: 'Success Quest Academy (SQA)',
  contact_email: 'successquestacademy@gmail.com',
  contact_phone: '+91 8956690129',
  contact_alt_phone: '+91 8552870414',
  contact_address: 'Mumbai-Pune Expressway, Ravet, Pune 412101',
  contact_maps_url: '',
  contact_website_url: 'https://recruitment-six-beige.vercel.app',
  contact_description:
    'Reach out to our Corporate Placement Desk, Admissions Counselors, or Employer Partnership Team for hiring support and career guidance.',
  contact_working_hours: 'Mon - Sat: 9:30 AM - 6:30 PM IST',
  contact_social_links: JSON.stringify({
    linkedin: '',
    twitter: '',
    instagram: '',
    facebook: ''
  }),

  section_visibility: JSON.stringify({
    hero_slider: true,
    current_openings: true,
    companies_showcase: true,
    about_preview: true,
    courses_section: true,
    tools_section: true
  }),
  tools_config: JSON.stringify(DEFAULT_TOOLS_CONFIG),
  courses_config: JSON.stringify({ custom_courses: [] })
};

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function getPublicWebsiteConfig() {
  const s = await getAllSettings();
  const allSlides = safeJsonParse(s.website_slides, DEFAULT_SLIDES);
  const activeSlides = (Array.isArray(allSlides) ? allSlides : DEFAULT_SLIDES)
    .filter((slide) => slide && slide.is_active !== false)
    .sort((a, b) => Number(a.display_order || 0) - Number(b.display_order || 0));

  return {
    slides: activeSlides,
    about: {
      heading: s.about_heading || DEFAULT_SETTINGS.about_heading,
      intro: s.about_intro || DEFAULT_SETTINGS.about_intro,
      image_url: s.about_image_url || DEFAULT_SETTINGS.about_image_url,
      mission: s.about_mission || DEFAULT_SETTINGS.about_mission,
      vision: s.about_vision || DEFAULT_SETTINGS.about_vision,
      objectives: safeJsonParse(s.about_objectives, DEFAULT_ABOUT_OBJECTIVES),
      why_choose_us: safeJsonParse(s.about_why_choose_us, DEFAULT_WHY_CHOOSE_US)
    },
    contact: {
      org_name: s.contact_org_name || DEFAULT_SETTINGS.contact_org_name,
      email: s.contact_email || DEFAULT_SETTINGS.contact_email,
      phone: s.contact_phone || DEFAULT_SETTINGS.contact_phone,
      alt_phone: s.contact_alt_phone || '',
      address: s.contact_address || DEFAULT_SETTINGS.contact_address,
      maps_url: s.contact_maps_url || '',
      website_url: s.contact_website_url || '',
      description: s.contact_description || DEFAULT_SETTINGS.contact_description,
      working_hours: s.contact_working_hours || '',
      social_links: safeJsonParse(s.contact_social_links, {})
    },
    sections: safeJsonParse(s.section_visibility, {
      hero_slider: true,
      current_openings: true,
      companies_showcase: true,
      about_preview: true,
      courses_section: true,
      tools_section: true
    }),
    tools: safeJsonParse(s.tools_config, DEFAULT_TOOLS_CONFIG),
    courses: safeJsonParse(s.courses_config, { custom_courses: [] })
  };
}

async function getAllSettings() {
  const dbSettings = await prisma.settings.findMany();
  const settingsMap = { ...DEFAULT_SETTINGS };

  dbSettings.forEach(s => {
    settingsMap[s.key] = s.value;
  });

  return settingsMap;
}

async function updateSettings(newSettings, currentUser, req = null) {
  if (!newSettings || typeof newSettings !== 'object') {
    throw new ApiError(400, 'Settings payload must be an object of key-value pairs');
  }

  const oldSettings = await getAllSettings();
  const updatedKeys = [];

  for (const [key, value] of Object.entries(newSettings)) {
    const strValue = typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value ?? '');

    // Upsert setting using key (@id in schema.prisma)
    const existing = await prisma.settings.findFirst({ where: { key } });
    if (existing) {
      await prisma.settings.update({
        where: { key },
        data: { value: strValue, updated_by: currentUser?.id ? BigInt(currentUser.id) : null }
      });
    } else {
      await prisma.settings.create({
        data: { key, value: strValue, updated_by: currentUser?.id ? BigInt(currentUser.id) : null }
      });
    }
    updatedKeys.push(key);
  }

  await recordAudit({
    userId: currentUser.id,
    action: 'update_settings',
    moduleName: 'settings',
    recordId: null,
    oldValue: oldSettings,
    newValue: newSettings,
    req
  });

  return await getAllSettings();
}

async function sendTestEmail({ to, subject, body = 'This is an automated SMTP verification message from Recruitment Portal.' }) {
  if (!to || !to.includes('@')) {
    throw new ApiError(400, 'Valid recipient email address is required');
  }

  const settings = await getAllSettings();
  const host = settings.smtp_host || env.SMTP_HOST;
  const port = parseInt(settings.smtp_port, 10) || env.SMTP_PORT;
  const user = settings.smtp_user || env.SMTP_USER;
  const pass = settings.smtp_pass || env.SMTP_PASS;
  const from = settings.mail_from || env.MAIL_FROM;

  console.log(`[SMTP Test Email] From: ${from} | To: ${to} | Host: ${host}:${port}`);

  // In test environment or offline environments, return simulated success
  if (process.env.NODE_ENV === 'test' || !pass) {
    return {
      success: true,
      simulated: true,
      to,
      subject: subject || 'Test Email from Recruitment Portal',
      message: 'SMTP configuration validated (simulated dispatch in test/dev mode).'
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user ? { user, pass } : undefined
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject: subject || 'Test Email from Recruitment Portal',
      text: body,
      html: `<p>${body}</p>`
    });

    return {
      success: true,
      messageId: info.messageId,
      to,
      message: 'Test email successfully dispatched via SMTP.'
    };
  } catch (err) {
    throw new ApiError(500, `SMTP dispatch failed: ${err.message}`);
  }
}

module.exports = {
  getPublicWebsiteConfig,
  getAllSettings,
  updateSettings,
  sendTestEmail
};


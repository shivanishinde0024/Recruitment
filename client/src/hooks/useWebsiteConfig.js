'use client';

import { useEffect, useState } from 'react';
import api from '../services/api';

const FALLBACK_CONFIG = {
  slides: [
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
    }
  ],
  about: {
    heading: 'Nurturing Young Minds & Connecting Talent With Opportunity',
    intro:
      'Success Quest Academy (SQA) & Recruitment Portal is an integrated career launchpad and enterprise staffing platform guiding students, professionals, and hiring partners from day one to confirmed placement.',
    image_url:
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80',
    mission:
      'To empower students and rising professionals with industry-grade skills, structured career roadmaps, and direct corporate placement pathways.',
    vision:
      'To be the premier catalyst for career excellence, corporate readiness, and entrepreneurial innovation.',
    objectives: [
      'Deliver milestone-based career roadmaps from academic foundations to executive placement.',
      'Bridge classroom learning and corporate expectations through applied technical certifications.',
      'Connect verified talent directly with approved hiring partners through transparent matching.'
    ],
    why_choose_us: [
      'Algorithmic talent-to-job matching with transparent skill scoring.',
      'Verified & approved corporate employers across diverse industries.',
      'Dedicated recruiter facilitation from application to confirmed offer.'
    ]
  },
  contact: {
    org_name: 'Success Quest Academy (SQA)',
    email: 'successquestacademy@gmail.com',
    phone: '+91 8956690129',
    alt_phone: '+91 8552870414',
    address: 'Mumbai-Pune Expressway, Ravet, Pune 412101',
    maps_url: '',
    website_url: 'https://recruitment-six-beige.vercel.app',
    description:
      'Reach out to our Corporate Placement Desk, Admissions Counselors, or Employer Partnership Team for hiring support and career guidance.',
    working_hours: 'Mon - Sat: 9:30 AM - 6:30 PM IST',
    social_links: {}
  },
  sections: {
    hero_slider: true,
    current_openings: true,
    companies_showcase: true,
    about_preview: true,
    courses_section: true,
    tools_section: true
  },
  tools: {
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
      default_code: 'SQA-2026-AI01'
    },
    custom_tools: []
  },
  courses: {
    custom_courses: []
  }
};

export default function useWebsiteConfig() {
  const [config, setConfig] = useState(FALLBACK_CONFIG);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadConfig = async () => {
      try {
        const res = await api.get('/settings/public');
        if (active && res.data?.success && res.data.data) {
          setConfig(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch public website config:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadConfig();
    return () => {
      active = false;
    };
  }, []);

  return { config, loading };
}

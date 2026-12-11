'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../services/api';
import { toast } from 'react-toastify';
import StatusBadge from '../../../components/ui/StatusBadge';
import { COURSE_CATEGORIES, BUILTIN_COURSES } from '../../../config/defaultCourses';

const TABS = [
  { id: 'slider', label: 'Hero Slider', icon: '🖼️' },
  { id: 'about', label: 'About Us', icon: 'ℹ️' },
  { id: 'companies', label: 'Companies & Logos', icon: '🏢' },
  { id: 'contact', label: 'Contact Info', icon: '📞' },
  { id: 'courses', label: 'Courses', icon: '📚' },
  { id: 'tools', label: 'Tools', icon: '🛠️' },
  { id: 'sections', label: 'Landing Sections', icon: '🧩' }
];

const EMPTY_SLIDE = {
  id: '',
  heading: '',
  subheading: '',
  image_url: '',
  primary_btn_text: 'Explore Jobs',
  primary_btn_url: '/jobs',
  secondary_btn_text: '',
  secondary_btn_url: '',
  is_active: true,
  display_order: 1
};

function safeJson(raw, fallback) {
  if (!raw) return fallback;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export default function AdminWebsiteManagementPage() {
  const [activeTab, setActiveTab] = useState('slider');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // A. Slides State
  const [slides, setSlides] = useState([]);
  const [editingSlide, setEditingSlide] = useState(null);
  const [previewSlide, setPreviewSlide] = useState(null);
  const [deleteSlideTarget, setDeleteSlideTarget] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // B. About Us State
  const [about, setAbout] = useState({
    heading: '',
    intro: '',
    image_url: '',
    mission: '',
    vision: '',
    objectivesText: '',
    whyChooseUsText: ''
  });

  // C. Companies State
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [uploadingLogoId, setUploadingLogoId] = useState(null);

  // D. Contact State
  const [contact, setContact] = useState({
    org_name: '',
    email: '',
    phone: '',
    alt_phone: '',
    address: '',
    maps_url: '',
    website_url: '',
    working_hours: '',
    description: '',
    linkedin: '',
    twitter: '',
    instagram: '',
    facebook: '',
    whatsapp: ''
  });

  // E. Section Visibility State
  const [sections, setSections] = useState({
    hero_slider: true,
    current_openings: true,
    companies_showcase: true,
    about_preview: true,
    courses_section: true,
    tools_section: true
  });

  // F. Tools Management State
  const [toolsConfig, setToolsConfig] = useState({
    unit_economics: {
      enabled: true,
      badge: 'Interactive Lab 1',
      title: 'Start-up Unit Economics & Runway Calculator',
      subtitle: "Model your venture's CAC, LTV, payback period, and monthly burn runway in real-time.",
      image_url: ''
    },
    ai_prompt_sandbox: {
      enabled: true,
      badge: 'Interactive Lab 2',
      title: 'Applied AI & Prompt Engineering Sandbox',
      subtitle: "Preview enterprise-grade prompt framework orchestration taught in SQA's Applied AI certification.",
      image_url: ''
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
  });
  const [editingTool, setEditingTool] = useState(null);
  const [deleteToolTarget, setDeleteToolTarget] = useState(null);

  // G. Courses Management State
  const [coursesConfig, setCoursesConfig] = useState({
    builtin_overrides: {},
    custom_courses: [],
    custom_categories: []
  });
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCourse, setEditingCourse] = useState(null);
  const [deleteCourseTarget, setDeleteCourseTarget] = useState(null);

  const allCourseCategories = Array.from(
    new Set([...COURSE_CATEGORIES, ...(coursesConfig.custom_categories || [])])
  );

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/settings');
      if (res.data?.success && res.data.data) {
        const s = res.data.data;
        const parsedSlides = safeJson(s.website_slides, []);
        setSlides(
          (Array.isArray(parsedSlides) ? parsedSlides : []).sort(
            (a, b) => Number(a.display_order || 0) - Number(b.display_order || 0)
          )
        );

        const objs = safeJson(s.about_objectives, []);
        const why = safeJson(s.about_why_choose_us, []);
        setAbout({
          heading: s.about_heading || '',
          intro: s.about_intro || '',
          image_url: s.about_image_url || '',
          mission: s.about_mission || '',
          vision: s.about_vision || '',
          objectivesText: Array.isArray(objs) ? objs.join('\n') : '',
          whyChooseUsText: Array.isArray(why) ? why.join('\n') : ''
        });

        const socials = safeJson(s.contact_social_links, {});
        setContact({
          org_name: s.contact_org_name || '',
          email: s.contact_email || '',
          phone: s.contact_phone || '',
          alt_phone: s.contact_alt_phone || '',
          address: s.contact_address || '',
          maps_url: s.contact_maps_url || '',
          website_url: s.contact_website_url || '',
          working_hours: s.contact_working_hours || '',
          description: s.contact_description || '',
          linkedin: socials.linkedin || '',
          twitter: socials.twitter || '',
          instagram: socials.instagram || '',
          facebook: socials.facebook || '',
          whatsapp: socials.whatsapp || ''
        });

        const sec = safeJson(s.section_visibility, {});
        setSections({
          hero_slider: sec.hero_slider !== false,
          current_openings: sec.current_openings !== false,
          companies_showcase: sec.companies_showcase !== false,
          about_preview: sec.about_preview !== false,
          courses_section: sec.courses_section !== false,
          tools_section: sec.tools_section !== false
        });

        const parsedTools = safeJson(s.tools_config, null);
        if (parsedTools && typeof parsedTools === 'object') {
          setToolsConfig((prev) => ({
            unit_economics: { ...prev.unit_economics, ...(parsedTools.unit_economics || {}) },
            ai_prompt_sandbox: { ...prev.ai_prompt_sandbox, ...(parsedTools.ai_prompt_sandbox || {}) },
            certificate_verifier: { ...prev.certificate_verifier, ...(parsedTools.certificate_verifier || {}) },
            custom_tools: Array.isArray(parsedTools.custom_tools) ? parsedTools.custom_tools : []
          }));
        }

        const parsedCourses = safeJson(s.courses_config, null);
        if (parsedCourses && typeof parsedCourses === 'object') {
          setCoursesConfig({
            builtin_overrides:
              parsedCourses.builtin_overrides && typeof parsedCourses.builtin_overrides === 'object'
                ? parsedCourses.builtin_overrides
                : {},
            custom_courses: Array.isArray(parsedCourses.custom_courses) ? parsedCourses.custom_courses : [],
            custom_categories: Array.isArray(parsedCourses.custom_categories)
              ? parsedCourses.custom_categories
              : []
          });
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load website settings');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCompanies = useCallback(async () => {
    setLoadingCompanies(true);
    try {
      const res = await api.get('/companies?limit=100');
      if (res.data?.success) {
        setCompanies(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load companies:', err);
    } finally {
      setLoadingCompanies(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
    loadCompanies();
  }, [loadSettings, loadCompanies]);

  const persistSettings = async (payload, successText) => {
    setSaving(true);
    try {
      const res = await api.put('/settings', payload);
      if (res.data?.success) {
        toast.success(successText);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (file, onSuccessUrl) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/settings/upload-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success && res.data.data?.url) {
        onSuccessUrl(res.data.data.url);
        toast.success('Image uploaded successfully');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  // --- Slide Helpers ---
  const openNewSlide = () => {
    setEditingSlide({
      ...EMPTY_SLIDE,
      id: `slide-${Date.now()}`,
      display_order: slides.length + 1
    });
  };

  const handleSaveSlideForm = async (e) => {
    e.preventDefault();
    if (!editingSlide.heading?.trim() || !editingSlide.image_url?.trim()) {
      toast.warning('Slide heading and banner image are required.');
      return;
    }

    const exists = slides.some((s) => s.id === editingSlide.id);
    const updated = exists
      ? slides.map((s) => (s.id === editingSlide.id ? editingSlide : s))
      : [...slides, editingSlide];

    const sorted = [...updated].sort(
      (a, b) => Number(a.display_order || 0) - Number(b.display_order || 0)
    );
    setSlides(sorted);
    setEditingSlide(null);
    await persistSettings({ website_slides: JSON.stringify(sorted) }, 'Hero slides updated!');
  };

  const handleToggleSlideActive = async (slideId) => {
    const updated = slides.map((s) =>
      s.id === slideId ? { ...s, is_active: s.is_active === false } : s
    );
    setSlides(updated);
    await persistSettings({ website_slides: JSON.stringify(updated) }, 'Slide status updated!');
  };

  const handleMoveSlide = async (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const copy = [...slides];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    const reindexed = copy.map((s, i) => ({ ...s, display_order: i + 1 }));
    setSlides(reindexed);
    await persistSettings({ website_slides: JSON.stringify(reindexed) }, 'Slide order updated!');
  };

  const handleConfirmDeleteSlide = async () => {
    if (!deleteSlideTarget) return;
    const remaining = slides
      .filter((s) => s.id !== deleteSlideTarget.id)
      .map((s, i) => ({ ...s, display_order: i + 1 }));
    setSlides(remaining);
    setDeleteSlideTarget(null);
    await persistSettings({ website_slides: JSON.stringify(remaining) }, 'Slide deleted!');
  };

  // --- Tools Helpers ---
  const openNewCustomTool = () => {
    setEditingTool({
      mode: 'custom',
      id: `tool-${Date.now()}`,
      image_url: '',
      title: '',
      description: '',
      enabled: true
    });
  };

  const openEditCustomTool = (tool) => {
    setEditingTool({
      mode: 'custom',
      id: tool.id,
      image_url: tool.image_url || '',
      title: tool.title || '',
      description: tool.description || '',
      enabled: tool.enabled !== false
    });
  };

  const openEditBuiltinTool = (key, label) => {
    const cfg = toolsConfig[key] || {};
    setEditingTool({
      mode: 'builtin',
      key,
      label,
      image_url: cfg.image_url || '',
      badge: cfg.badge || '',
      title: cfg.title || '',
      description: cfg.subtitle || '',
      enabled: cfg.enabled !== false
    });
  };

  const handleSaveToolModal = async (e) => {
    e.preventDefault();
    if (!editingTool) return;
    if (!editingTool.title?.trim() || !editingTool.description?.trim()) {
      toast.warning('Tool title and description are required.');
      return;
    }

    let nextToolsConfig = toolsConfig;
    if (editingTool.mode === 'builtin') {
      nextToolsConfig = {
        ...toolsConfig,
        [editingTool.key]: {
          ...toolsConfig[editingTool.key],
          image_url: editingTool.image_url || '',
          badge: editingTool.badge || '',
          title: editingTool.title.trim(),
          subtitle: editingTool.description.trim(),
          enabled: editingTool.enabled !== false
        }
      };
    } else {
      const customList = Array.isArray(toolsConfig.custom_tools) ? toolsConfig.custom_tools : [];
      const exists = customList.some((t) => t.id === editingTool.id);
      const newToolObj = {
        id: editingTool.id,
        image_url: editingTool.image_url || '',
        title: editingTool.title.trim(),
        description: editingTool.description.trim(),
        enabled: editingTool.enabled !== false
      };
      const updatedCustom = exists
        ? customList.map((t) => (t.id === editingTool.id ? newToolObj : t))
        : [newToolObj, ...customList];
      nextToolsConfig = {
        ...toolsConfig,
        custom_tools: updatedCustom
      };
    }

    setToolsConfig(nextToolsConfig);
    setEditingTool(null);
    await persistSettings({ tools_config: JSON.stringify(nextToolsConfig) }, 'Tools configuration saved!');
  };

  const handleToggleBuiltinTool = async (key, checked) => {
    const nextToolsConfig = {
      ...toolsConfig,
      [key]: { ...toolsConfig[key], enabled: checked }
    };
    setToolsConfig(nextToolsConfig);
    await persistSettings({ tools_config: JSON.stringify(nextToolsConfig) }, 'Tool status updated!');
  };

  const handleToggleCustomTool = async (toolId, checked) => {
    const customList = Array.isArray(toolsConfig.custom_tools) ? toolsConfig.custom_tools : [];
    const nextToolsConfig = {
      ...toolsConfig,
      custom_tools: customList.map((t) => (t.id === toolId ? { ...t, enabled: checked } : t))
    };
    setToolsConfig(nextToolsConfig);
    await persistSettings({ tools_config: JSON.stringify(nextToolsConfig) }, 'Tool status updated!');
  };

  const handleConfirmDeleteTool = async () => {
    if (!deleteToolTarget) return;
    const customList = Array.isArray(toolsConfig.custom_tools) ? toolsConfig.custom_tools : [];
    const nextToolsConfig = {
      ...toolsConfig,
      custom_tools: customList.filter((t) => t.id !== deleteToolTarget.id)
    };
    setToolsConfig(nextToolsConfig);
    setDeleteToolTarget(null);
    await persistSettings({ tools_config: JSON.stringify(nextToolsConfig) }, 'Tool deleted!');
  };

  // --- Courses Helpers ---
  const openNewCourse = () => {
    setEditingCourse({
      mode: 'custom',
      id: `course-${Date.now()}`,
      category: COURSE_CATEGORIES[0],
      title: '',
      badge: '',
      image_url: '',
      description: '',
      highlightsText: '',
      enabled: true
    });
  };

  const openEditCourse = (course) => {
    setEditingCourse({
      mode: 'custom',
      id: course.id,
      category: course.category || COURSE_CATEGORIES[0],
      title: course.title || '',
      badge: course.badge || '',
      image_url: course.image_url || '',
      description: course.description || '',
      highlightsText: Array.isArray(course.highlights) ? course.highlights.join('\n') : '',
      enabled: course.enabled !== false
    });
  };

  const openEditBuiltinCourse = (course) => {
    const ov = coursesConfig.builtin_overrides?.[course.id] || {};
    const merged = { ...course, ...ov };
    setEditingCourse({
      mode: 'builtin',
      id: course.id,
      category: course.category,
      title: merged.title || '',
      badge: merged.badge || '',
      image_url: merged.image_url || '',
      description: merged.description || '',
      highlightsText: Array.isArray(merged.highlights) ? merged.highlights.join('\n') : '',
      enabled: merged.enabled !== false
    });
  };

  const handleSaveCourseModal = async (e) => {
    e.preventDefault();
    if (!editingCourse) return;
    if (!editingCourse.title?.trim() || !editingCourse.description?.trim()) {
      toast.warning('Course title and description are required.');
      return;
    }

    const highlights = (editingCourse.highlightsText || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    let nextConfig = coursesConfig;

    if (editingCourse.mode === 'builtin') {
      nextConfig = {
        ...coursesConfig,
        builtin_overrides: {
          ...(coursesConfig.builtin_overrides || {}),
          [editingCourse.id]: {
            category: editingCourse.category || COURSE_CATEGORIES[0],
            title: editingCourse.title.trim(),
            badge: (editingCourse.badge || '').trim(),
            image_url: editingCourse.image_url || '',
            description: editingCourse.description.trim(),
            highlights,
            enabled: editingCourse.enabled !== false
          }
        }
      };
    } else {
      const list = Array.isArray(coursesConfig.custom_courses) ? coursesConfig.custom_courses : [];
      const exists = list.some((c) => c.id === editingCourse.id);

      const newCourseObj = {
        id: editingCourse.id,
        category: editingCourse.category || COURSE_CATEGORIES[0],
        title: editingCourse.title.trim(),
        badge: (editingCourse.badge || '').trim(),
        image_url: editingCourse.image_url || '',
        description: editingCourse.description.trim(),
        highlights,
        enabled: editingCourse.enabled !== false
      };

      const updated = exists
        ? list.map((c) => (c.id === editingCourse.id ? newCourseObj : c))
        : [newCourseObj, ...list];

      nextConfig = { ...coursesConfig, custom_courses: updated };
    }

    setCoursesConfig(nextConfig);
    setEditingCourse(null);
    await persistSettings({ courses_config: JSON.stringify(nextConfig) }, 'Courses saved!');
  };

  const handleAddCourseCategory = async (e) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    if (allCourseCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      toast.info('This category already exists.');
      return;
    }
    const nextConfig = {
      ...coursesConfig,
      custom_categories: [...(coursesConfig.custom_categories || []), trimmed]
    };
    setCoursesConfig(nextConfig);
    setNewCategoryName('');
    await persistSettings({ courses_config: JSON.stringify(nextConfig) }, 'Course category added!');
  };

  const handleEditCourseCategory = async (oldName) => {
    const nextName = window.prompt('Rename course category:', oldName);
    if (!nextName || !nextName.trim() || nextName.trim() === oldName) return;
    const trimmed = nextName.trim();
    if (allCourseCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      toast.info('This category already exists.');
      return;
    }
    const nextCustomCats = (coursesConfig.custom_categories || []).map((c) =>
      c === oldName ? trimmed : c
    );
    const nextCustomCourses = (coursesConfig.custom_courses || []).map((c) =>
      c.category === oldName ? { ...c, category: trimmed } : c
    );
    const nextOverrides = { ...(coursesConfig.builtin_overrides || {}) };
    Object.keys(nextOverrides).forEach((k) => {
      if (nextOverrides[k]?.category === oldName) {
        nextOverrides[k] = { ...nextOverrides[k], category: trimmed };
      }
    });
    const nextConfig = {
      ...coursesConfig,
      custom_categories: nextCustomCats,
      custom_courses: nextCustomCourses,
      builtin_overrides: nextOverrides
    };
    setCoursesConfig(nextConfig);
    await persistSettings({ courses_config: JSON.stringify(nextConfig) }, 'Course category renamed!');
  };

  const handleDeleteCourseCategory = async (catName) => {
    if (!window.confirm(`Delete category "${catName}"?`)) return;
    const nextConfig = {
      ...coursesConfig,
      custom_categories: (coursesConfig.custom_categories || []).filter((c) => c !== catName)
    };
    setCoursesConfig(nextConfig);
    await persistSettings({ courses_config: JSON.stringify(nextConfig) }, 'Course category deleted!');
  };

  const handleToggleBuiltinCourse = async (courseId, checked) => {
    const existing = coursesConfig.builtin_overrides?.[courseId] || {};
    const nextConfig = {
      ...coursesConfig,
      builtin_overrides: {
        ...(coursesConfig.builtin_overrides || {}),
        [courseId]: { ...existing, enabled: checked }
      }
    };
    setCoursesConfig(nextConfig);
    await persistSettings({ courses_config: JSON.stringify(nextConfig) }, 'Course status updated!');
  };

  const handleToggleCourse = async (courseId, checked) => {
    const list = Array.isArray(coursesConfig.custom_courses) ? coursesConfig.custom_courses : [];
    const nextConfig = {
      ...coursesConfig,
      custom_courses: list.map((c) => (c.id === courseId ? { ...c, enabled: checked } : c))
    };
    setCoursesConfig(nextConfig);
    await persistSettings({ courses_config: JSON.stringify(nextConfig) }, 'Course status updated!');
  };

  const handleConfirmDeleteCourse = async () => {
    if (!deleteCourseTarget) return;
    const list = Array.isArray(coursesConfig.custom_courses) ? coursesConfig.custom_courses : [];
    const nextConfig = {
      ...coursesConfig,
      custom_courses: list.filter((c) => c.id !== deleteCourseTarget.id)
    };
    setCoursesConfig(nextConfig);
    setDeleteCourseTarget(null);
    await persistSettings({ courses_config: JSON.stringify(nextConfig) }, 'Course deleted!');
  };

  // --- Company Helpers ---
  const handleCompanyLogoUpdate = async (companyId, file) => {
    if (!file) return;
    setUploadingLogoId(companyId);
    try {
      const fd = new FormData();
      fd.append('logo', file);
      const res = await api.post(`/companies/${companyId}/logo`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success) {
        toast.success('Company logo updated!');
        loadCompanies();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update company logo');
    } finally {
      setUploadingLogoId(null);
    }
  };

  const handleCompanyVerifyAction = async (company, action) => {
    let remark = '';
    if (['reject', 'suspend'].includes(action)) {
      remark = window.prompt(`Enter reason to ${action} ${company.company_name}:`) || '';
      if (!remark.trim()) return;
    }
    try {
      const res = await api.patch(`/companies/${company.id}/verify`, { action, remark });
      if (res.data?.success) {
        toast.success(`Company status updated!`);
        loadCompanies();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <div className="text-muted small mt-2">Loading Website Management...</div>
      </div>
    );
  }

  const activeSlidesCount = slides.filter((s) => s.is_active !== false).length;
  const approvedCompaniesCount = companies.filter((c) => c.status === 'approved').length;
  const activeSectionsCount = Object.values(sections).filter(Boolean).length;

  return (
    <div
      className="container-fluid p-3 p-md-4 rounded-4"
      style={{
        background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
        border: '1px solid #e2e8f0',
        minHeight: 'calc(100vh - 110px)'
      }}
    >
      {/* Top Header Card */}
      <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
        <div
          className="p-4"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #f0fdfa 100%)',
            borderBottom: '1px solid #e2e8f0'
          }}
        >
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
            <div className="d-flex align-items-start gap-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                style={{
                  width: '48px',
                  height: '48px',
                  backgroundColor: '#0f766e',
                  color: '#ffffff',
                  fontSize: '1.35rem'
                }}
              >
                🌐
              </div>
              <div>
                <h1 className="h4 fw-bold mb-1 text-dark">Website Management</h1>
                <p className="text-muted small mb-2">
                  Centralized control for your public landing page slider, About Us, partner logos, contact info, and section visibility
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <span className="badge bg-white text-dark border fw-semibold px-2.5 py-1">
                    🖼️ {activeSlidesCount} Active {activeSlidesCount === 1 ? 'Slide' : 'Slides'}
                  </span>
                  <span className="badge bg-white text-dark border fw-semibold px-2.5 py-1">
                    🏢 {approvedCompaniesCount} Approved {approvedCompaniesCount === 1 ? 'Company' : 'Companies'}
                  </span>
                  <span className="badge bg-white text-dark border fw-semibold px-2.5 py-1">
                    🧩 {activeSectionsCount}/6 Sections Visible
                  </span>
                </div>
              </div>
            </div>
            <div className="d-flex gap-2">
              <Link href="/" target="_blank" className="btn btn-primary btn-sm px-3 fw-semibold">
                ↗ View Public Site
              </Link>
              <Link href="/admin/settings" className="btn btn-outline-secondary btn-sm px-3 fw-semibold">
                ⚙ System Settings
              </Link>
            </div>
          </div>
        </div>

        {/* Sub-section Tabs inside Header Card */}
        <div className="px-3 py-2 bg-white">
          <ul className="nav nav-pills flex-wrap gap-1.5 mb-0">
            {TABS.map((t) => (
              <li className="nav-item" key={t.id}>
                <button
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`nav-link btn-sm fw-semibold d-flex align-items-center gap-1.5 px-3 py-2 rounded-3 ${
                    activeTab === t.id ? 'active shadow-sm' : 'text-secondary bg-light border'
                  }`}
                >
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* TAB A: HERO SLIDER MANAGEMENT */}
      {activeTab === 'slider' && (
        <div className="card shadow-sm border-0 p-4">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-0">Landing Page Hero Slider</h5>
              <span className="text-muted small">
                Configure active banners, headings, CTA links, and display order.
              </span>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={openNewSlide}>
              + Add New Slide
            </button>
          </div>

          {slides.length === 0 ? (
            <div className="text-center py-5 border rounded bg-light text-muted small">
              No slides configured yet. Click &ldquo;+ Add New Slide&rdquo; to create your first banner.
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {slides.map((slide, idx) => (
                <div
                  key={slide.id || idx}
                  className="border rounded p-3 bg-white d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
                >
                  <div className="d-flex align-items-center gap-3 min-w-0">
                    <img
                      src={slide.image_url}
                      alt={slide.heading}
                      className="rounded border flex-shrink-0"
                      style={{ width: '110px', height: '64px', objectFit: 'cover' }}
                    />
                    <div className="min-w-0">
                      <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                        <span className="badge bg-secondary">Order #{slide.display_order || idx + 1}</span>
                        <span
                          className={`badge ${
                            slide.is_active !== false ? 'bg-success' : 'bg-warning text-dark'
                          }`}
                        >
                          {slide.is_active !== false ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="fw-bold text-dark text-truncate">{slide.heading}</div>
                      <div className="text-muted small text-truncate" style={{ maxWidth: '480px' }}>
                        {slide.subheading}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-1 flex-shrink-0">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      disabled={idx === 0 || saving}
                      onClick={() => handleMoveSlide(idx, -1)}
                      title="Move Up"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      disabled={idx === slides.length - 1 || saving}
                      onClick={() => handleMoveSlide(idx, 1)}
                      title="Move Down"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-info text-dark"
                      onClick={() => setPreviewSlide(slide)}
                    >
                      👁 Preview
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => setEditingSlide({ ...slide })}
                    >
                      ✏ Edit
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        slide.is_active !== false ? 'btn-outline-warning text-dark' : 'btn-outline-success'
                      }`}
                      onClick={() => handleToggleSlideActive(slide.id)}
                      disabled={saving}
                    >
                      {slide.is_active !== false ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => setDeleteSlideTarget(slide)}
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB B: ABOUT US MANAGEMENT */}
      {activeTab === 'about' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const objectives = about.objectivesText
              .split('\n')
              .map((l) => l.trim())
              .filter(Boolean);
            const whyChoose = about.whyChooseUsText
              .split('\n')
              .map((l) => l.trim())
              .filter(Boolean);
            persistSettings(
              {
                about_heading: about.heading,
                about_intro: about.intro,
                about_image_url: about.image_url,
                about_mission: about.mission,
                about_vision: about.vision,
                about_objectives: JSON.stringify(objectives),
                about_why_choose_us: JSON.stringify(whyChoose)
              },
              'About Us content saved!'
            );
          }}
        >
          <div className="row g-4">
            {/* Left Column: Visual Image Card */}
            <div className="col-lg-4">
              <div className="card shadow-sm border-0 rounded-4 p-4 h-100">
                <h6 className="fw-bold text-dark mb-1">About Us Feature Image</h6>
                <p className="text-muted extra-small mb-3">
                  Displayed on the left column of the public About Us page and Home preview.
                </p>
                <div
                  className="rounded-3 border bg-light overflow-hidden mb-3 d-flex align-items-center justify-content-center"
                  style={{ height: '210px' }}
                >
                  {about.image_url ? (
                    <img
                      src={about.image_url}
                      alt="About Preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span className="text-muted small">No image selected</span>
                  )}
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Upload New Image</label>
                  <input
                    type="file"
                    className="form-control form-control-sm"
                    accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                    disabled={uploadingImage}
                    onChange={(e) =>
                      handleImageUpload(e.target.files?.[0], (url) =>
                        setAbout((p) => ({ ...p, image_url: url }))
                      )
                    }
                  />
                </div>
                <div>
                  <label className="form-label small fw-semibold">Image URL</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={about.image_url}
                    onChange={(e) => setAbout((p) => ({ ...p, image_url: e.target.value }))}
                    placeholder="/uploads/website/... or https://..."
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Content Fields */}
            <div className="col-lg-8">
              <div className="card shadow-sm border-0 rounded-4 p-4">
                <h6 className="fw-bold text-dark mb-3">Story, Mission, Vision &amp; Highlights</h6>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Main Heading *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={about.heading}
                      onChange={(e) => setAbout((p) => ({ ...p, heading: e.target.value }))}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Organization Introduction *</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      required
                      value={about.intro}
                      onChange={(e) => setAbout((p) => ({ ...p, intro: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Our Mission *</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      required
                      value={about.mission}
                      onChange={(e) => setAbout((p) => ({ ...p, mission: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Our Vision *</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      required
                      value={about.vision}
                      onChange={(e) => setAbout((p) => ({ ...p, vision: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Our Objectives (One per line)</label>
                    <textarea
                      rows={4}
                      className="form-control"
                      value={about.objectivesText}
                      onChange={(e) => setAbout((p) => ({ ...p, objectivesText: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Why Choose Us (One per line)</label>
                    <textarea
                      rows={4}
                      className="form-control"
                      value={about.whyChooseUsText}
                      onChange={(e) => setAbout((p) => ({ ...p, whyChooseUsText: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="mt-4 pt-3 border-top text-end">
                  <button type="submit" className="btn btn-primary px-4 fw-semibold" disabled={saving}>
                    {saving ? 'Saving...' : 'Save About Us Content'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB C: COMPANY & LOGO MANAGEMENT */}
      {activeTab === 'companies' && (
        <div className="card shadow-sm border-0 p-4">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-0">Registered Companies &amp; Logos</h5>
              <span className="text-muted small">
                Manage company approvals, status, and upload missing logos for public showcase &amp; jobs.
              </span>
            </div>
            <Link href="/admin/companies" className="btn btn-outline-primary btn-sm">
              Open Full Company Console →
            </Link>
          </div>

          {loadingCompanies ? (
            <div className="text-center py-4 text-muted small">Loading companies...</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light small text-uppercase text-muted">
                  <tr>
                    <th>Logo</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map((c) => (
                    <tr key={c.id}>
                      <td style={{ width: '72px' }}>
                        <div
                          className="rounded border bg-light d-flex align-items-center justify-content-center overflow-hidden"
                          style={{ width: '48px', height: '48px' }}
                        >
                          {c.logo_url ? (
                            <img
                              src={c.logo_url}
                              alt={c.company_name}
                              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                            />
                          ) : (
                            <span className="text-muted small">N/A</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="fw-bold text-dark">{c.company_name}</div>
                        <div className="text-muted small">{c.contact_email}</div>
                      </td>
                      <td>
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="text-end">
                        <div className="d-flex justify-content-end gap-1 flex-wrap">
                          <label
                            className="btn btn-sm btn-outline-secondary mb-0"
                            style={{ cursor: 'pointer' }}
                          >
                            {uploadingLogoId === c.id ? 'Uploading...' : c.logo_url ? 'Change Logo' : 'Upload Logo'}
                            <input
                              type="file"
                              className="d-none"
                              accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                              onChange={(e) => handleCompanyLogoUpdate(c.id, e.target.files?.[0])}
                            />
                          </label>
                          {c.status !== 'approved' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success"
                              onClick={() => handleCompanyVerifyAction(c, 'approve')}
                            >
                              Approve
                            </button>
                          )}
                          {c.status === 'approved' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-warning text-dark"
                              onClick={() => handleCompanyVerifyAction(c, 'suspend')}
                            >
                              Deactivate
                            </button>
                          )}
                          <Link
                            href={`/admin/companies/${c.id}`}
                            className="btn btn-sm btn-outline-primary"
                          >
                            Manage
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB D: CONTACT INFORMATION MANAGEMENT */}
      {activeTab === 'contact' && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const socialEntries = [
              ['linkedin', 'LinkedIn URL', contact.linkedin],
              ['twitter', 'Twitter / X URL', contact.twitter],
              ['instagram', 'Instagram URL', contact.instagram],
              ['facebook', 'Facebook URL', contact.facebook],
              ['whatsapp', 'WhatsApp URL', contact.whatsapp]
            ];
            const normalizedSocials = {};
            for (const [key, label, raw] of socialEntries) {
              const trimmed = (raw || '').trim();
              if (trimmed) {
                try {
                  const parsed = new URL(trimmed);
                  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    toast.error(`${label} must start with http:// or https://`);
                    return;
                  }
                } catch {
                  toast.error(`Please enter a valid URL for ${label}`);
                  return;
                }
              }
              normalizedSocials[key] = trimmed;
            }
            persistSettings(
              {
                contact_org_name: contact.org_name,
                contact_email: contact.email,
                contact_phone: contact.phone,
                contact_alt_phone: contact.alt_phone,
                contact_address: contact.address,
                contact_maps_url: contact.maps_url,
                contact_website_url: contact.website_url,
                contact_working_hours: contact.working_hours,
                contact_description: contact.description,
                contact_social_links: JSON.stringify(normalizedSocials)
              },
              'Contact information saved!'
            );
          }}
        >
          <div className="row g-4">
            {/* Group 1: Organization & Support Channels */}
            <div className="col-lg-6">
              <div className="card shadow-sm border-0 rounded-4 p-4 h-100">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <span className="badge bg-primary-subtle text-primary p-2 rounded-3">📞</span>
                  <div>
                    <h6 className="fw-bold mb-0 text-dark">Organization &amp; Support Channels</h6>
                    <span className="text-muted extra-small">Shown in the Contact page and public website footer</span>
                  </div>
                </div>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Organization Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={contact.org_name}
                      onChange={(e) => setContact((p) => ({ ...p, org_name: e.target.value }))}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Contact Email *</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">✉️</span>
                      <input
                        type="email"
                        className="form-control"
                        required
                        value={contact.email}
                        onChange={(e) => setContact((p) => ({ ...p, email: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Primary Phone *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={contact.phone}
                      onChange={(e) => setContact((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Alternate Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={contact.alt_phone}
                      onChange={(e) => setContact((p) => ({ ...p, alt_phone: e.target.value }))}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Working Hours</label>
                    <input
                      type="text"
                      className="form-control"
                      value={contact.working_hours}
                      onChange={(e) => setContact((p) => ({ ...p, working_hours: e.target.value }))}
                      placeholder="e.g. Mon - Sat: 9:30 AM - 6:30 PM IST"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Group 2: Location, Web & Description */}
            <div className="col-lg-6">
              <div className="card shadow-sm border-0 rounded-4 p-4 h-100">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <span className="badge bg-success-subtle text-success p-2 rounded-3">📍</span>
                  <div>
                    <h6 className="fw-bold mb-0 text-dark">Location &amp; Web Presence</h6>
                    <span className="text-muted extra-small">Physical address, website URL, and Google Maps embed</span>
                  </div>
                </div>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Office Address *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={contact.address}
                      onChange={(e) => setContact((p) => ({ ...p, address: e.target.value }))}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Website URL</label>
                    <input
                      type="url"
                      className="form-control"
                      value={contact.website_url}
                      onChange={(e) => setContact((p) => ({ ...p, website_url: e.target.value }))}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Google Maps Embed URL</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://www.google.com/maps/embed?pb=..."
                      value={contact.maps_url}
                      onChange={(e) => setContact((p) => ({ ...p, maps_url: e.target.value }))}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Contact Page Description</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={contact.description}
                      onChange={(e) => setContact((p) => ({ ...p, description: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Group 3: Social Media Links */}
            <div className="col-12">
              <div className="card shadow-sm border-0 rounded-4 p-4">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <span className="badge bg-info-subtle text-info-emphasis p-2 rounded-3">🔗</span>
                  <div>
                    <h6 className="fw-bold mb-0 text-dark">Social Media Links</h6>
                    <span className="text-muted extra-small">Optional official social profiles displayed on the Contact page</span>
                  </div>
                </div>
                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">LinkedIn URL</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://linkedin.com/company/..."
                      value={contact.linkedin}
                      onChange={(e) => setContact((p) => ({ ...p, linkedin: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Twitter / X URL</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://x.com/..."
                      value={contact.twitter}
                      onChange={(e) => setContact((p) => ({ ...p, twitter: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Instagram URL</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://instagram.com/..."
                      value={contact.instagram}
                      onChange={(e) => setContact((p) => ({ ...p, instagram: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Facebook URL</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://facebook.com/..."
                      value={contact.facebook}
                      onChange={(e) => setContact((p) => ({ ...p, facebook: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">WhatsApp URL</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://wa.me/919876543210"
                      value={contact.whatsapp}
                      onChange={(e) => setContact((p) => ({ ...p, whatsapp: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="mt-4 pt-3 border-top d-flex justify-content-end">
                  <button type="submit" className="btn btn-primary px-4 fw-semibold" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Contact Information'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB: COURSES MANAGEMENT */}
      {activeTab === 'courses' && (
        <div className="d-flex flex-column gap-4">
          <div className="card shadow-sm border-0 rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
              <div>
                <h5 className="fw-bold mb-1">Courses &amp; Programs Management</h5>
                <p className="text-muted small mb-0">
                  Add new courses under available categories (Career Roadmap, Professional Skill Certifications, Personality Development &amp; Soft skills, Corporate Internship &amp; placement support).
                </p>
              </div>
              <div className="d-flex gap-2 flex-wrap">
                <Link href="/courses" target="_blank" className="btn btn-outline-primary btn-sm">
                  ↗ Preview Courses Page
                </Link>
                <button
                  type="button"
                  className="btn btn-primary btn-sm fw-semibold"
                  onClick={openNewCourse}
                >
                  + Add New Course
                </button>
              </div>
            </div>

            {/* Add New Course Category */}
            <form onSubmit={handleAddCourseCategory} className="mb-4 p-3 rounded-3 bg-light border d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span className="small fw-semibold text-dark me-1">Categories:</span>
                {allCourseCategories.map((cat) => {
                  const isCustomCat = (coursesConfig.custom_categories || []).includes(cat);
                  return (
                    <span
                      key={cat}
                      className="badge bg-white text-dark border d-inline-flex align-items-center gap-1.5 py-1.5 px-2"
                    >
                      <span>{cat}</span>
                      {isCustomCat && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEditCourseCategory(cat)}
                            className="btn btn-link p-0 text-primary text-decoration-none"
                            style={{ fontSize: '0.75rem', lineHeight: 1 }}
                            title="Rename category"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourseCategory(cat)}
                            className="btn btn-link p-0 text-danger text-decoration-none"
                            style={{ fontSize: '0.75rem', lineHeight: 1 }}
                            title="Delete category"
                          >
                            ✕
                          </button>
                        </>
                      )}
                    </span>
                  );
                })}
              </div>
              <div className="input-group input-group-sm" style={{ maxWidth: '300px' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="New category name..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
                <button type="submit" className="btn btn-outline-primary fw-semibold" disabled={saving}>
                  + Add Category
                </button>
              </div>
            </form>

            {(!coursesConfig.custom_courses || coursesConfig.custom_courses.length === 0) ? (
              <div className="text-center py-4 border rounded-3 bg-light text-muted small mb-4">
                No custom courses added yet. Click &ldquo;+ Add New Course&rdquo; to publish a new course under any category.
              </div>
            ) : (
              <div className="d-flex flex-column gap-3 mb-4">
                {coursesConfig.custom_courses.map((course) => {
                  const isEnabled = course.enabled !== false;
                  return (
                    <div
                      key={course.id}
                      className="border rounded-3 p-3 bg-white d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
                    >
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        {course.image_url ? (
                          <img
                            src={course.image_url}
                            alt={course.title}
                            className="rounded border flex-shrink-0"
                            style={{ width: '88px', height: '60px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            className="rounded border bg-light d-flex align-items-center justify-content-center flex-shrink-0 text-muted"
                            style={{ width: '88px', height: '60px', fontSize: '1.5rem' }}
                          >
                            📚
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                            <span className="badge bg-primary-subtle text-primary">{course.category}</span>
                            {course.badge && (
                              <span className="badge bg-info-subtle text-info-emphasis">{course.badge}</span>
                            )}
                            <span
                              className={`badge ${
                                isEnabled ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'
                              }`}
                            >
                              {isEnabled ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <div className="fw-bold text-dark text-truncate">{course.title}</div>
                          <div className="text-muted small text-truncate" style={{ maxWidth: '520px' }}>
                            {course.description}
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <div className="form-check form-switch mb-0 me-1" title="Toggle visibility">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={isEnabled}
                            onChange={(e) => handleToggleCourse(course.id, e.target.checked)}
                          />
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openEditCourse(course)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteCourseTarget(course)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Built-in Courses (Editable) */}
            <div>
              <h6 className="fw-bold text-dark mb-3">Built-in Courses ({BUILTIN_COURSES.length})</h6>
              <div className="d-flex flex-column gap-3">
                {BUILTIN_COURSES.map((base) => {
                  const ov = coursesConfig.builtin_overrides?.[base.id] || {};
                  const course = { ...base, ...ov };
                  const isEnabled = course.enabled !== false;
                  return (
                    <div
                      key={base.id}
                      className="border rounded-3 p-3 bg-light d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
                    >
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        {course.image_url ? (
                          <img
                            src={course.image_url}
                            alt={course.title}
                            className="rounded border flex-shrink-0 bg-white"
                            style={{ width: '88px', height: '60px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            className="rounded border bg-white d-flex align-items-center justify-content-center flex-shrink-0 text-muted"
                            style={{ width: '88px', height: '60px', fontSize: '1.5rem' }}
                          >
                            🎓
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                            <span className="badge bg-primary-subtle text-primary">{base.category}</span>
                            {course.badge && (
                              <span className="badge bg-info-subtle text-info-emphasis">{course.badge}</span>
                            )}
                            <span
                              className={`badge ${
                                isEnabled ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'
                              }`}
                            >
                              {isEnabled ? 'Enabled' : 'Disabled'}
                            </span>
                          </div>
                          <div className="fw-bold text-dark text-truncate">{course.title}</div>
                          <div className="text-muted small text-truncate" style={{ maxWidth: '520px' }}>
                            {course.description}
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <div className="form-check form-switch mb-0 me-1" title="Enable / Disable course">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={isEnabled}
                            onChange={(e) => handleToggleBuiltinCourse(base.id, e.target.checked)}
                          />
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openEditBuiltinCourse(base)}
                        >
                          ✏️ Edit
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB E: TOOLS MANAGEMENT */}
      {activeTab === 'tools' && (
        <div className="d-flex flex-column gap-4">
          <div className="card shadow-sm border-0 rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
              <div>
                <h5 className="fw-bold mb-1">Interactive Tools &amp; Labs Management</h5>
                <p className="text-muted small mb-0">
                  Edit existing tools or add new tools (Upload Image, Title, Description) displayed on the public Tools page.
                </p>
              </div>
              <div className="d-flex gap-2 flex-wrap">
                <Link href="/tools" target="_blank" className="btn btn-outline-primary btn-sm">
                  ↗ Preview Tools Page
                </Link>
                <button
                  type="button"
                  className="btn btn-primary btn-sm fw-semibold"
                  onClick={openNewCustomTool}
                >
                  + Add New Tool
                </button>
              </div>
            </div>

            {/* Custom Tools Added by Admin */}
            <div className="mb-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold text-dark mb-0">Custom Tools ({(toolsConfig.custom_tools || []).length})</h6>
              </div>

              {(!toolsConfig.custom_tools || toolsConfig.custom_tools.length === 0) ? (
                <div className="text-center py-4 border rounded-3 bg-light text-muted small">
                  No custom tools added yet. Click &ldquo;+ Add New Tool&rdquo; to add a tool with Image, Title, and Description.
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {toolsConfig.custom_tools.map((tool) => {
                    const isEnabled = tool.enabled !== false;
                    return (
                      <div
                        key={tool.id}
                        className="border rounded-3 p-3 bg-white d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
                      >
                        <div className="d-flex align-items-center gap-3 min-w-0">
                          {tool.image_url ? (
                            <img
                              src={tool.image_url}
                              alt={tool.title}
                              className="rounded border flex-shrink-0"
                              style={{ width: '88px', height: '60px', objectFit: 'cover' }}
                            />
                          ) : (
                            <div
                              className="rounded border bg-light d-flex align-items-center justify-content-center flex-shrink-0 text-muted"
                              style={{ width: '88px', height: '60px', fontSize: '1.5rem' }}
                            >
                              🛠️
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                              <span
                                className={`badge ${
                                  isEnabled ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'
                                }`}
                              >
                                {isEnabled ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <div className="fw-bold text-dark text-truncate">{tool.title}</div>
                            <div className="text-muted small text-truncate" style={{ maxWidth: '520px' }}>
                              {tool.description}
                            </div>
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-2 flex-shrink-0">
                          <div className="form-check form-switch mb-0 me-1" title="Toggle visibility">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={isEnabled}
                              onChange={(e) => handleToggleCustomTool(tool.id, e.target.checked)}
                            />
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => openEditCustomTool(tool)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => setDeleteToolTarget(tool)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Built-in Interactive Tools */}
            <div>
              <h6 className="fw-bold text-dark mb-3">Built-in Interactive Labs</h6>
              <div className="d-flex flex-column gap-3">
                {[
                  {
                    key: 'unit_economics',
                    name: 'Start-up Unit Economics & Runway Calculator',
                    locationHint: 'Shown on Tools page',
                    icon: '📊'
                  },
                  {
                    key: 'ai_prompt_sandbox',
                    name: 'Applied AI & Prompt Engineering Sandbox',
                    locationHint: 'Shown on Home & Tools pages',
                    icon: '🤖'
                  },
                  {
                    key: 'certificate_verifier',
                    name: 'Digital Certificate & Seal Authentication',
                    locationHint: 'Shown on Home & Tools pages',
                    icon: '🛡️'
                  }
                ].map((meta) => {
                  const cfg = toolsConfig[meta.key] || {};
                  const isEnabled = cfg.enabled !== false;
                  return (
                    <div
                      key={meta.key}
                      className="border rounded-3 p-3 bg-light d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
                    >
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        {cfg.image_url ? (
                          <img
                            src={cfg.image_url}
                            alt={cfg.title || meta.name}
                            className="rounded border flex-shrink-0 bg-white"
                            style={{ width: '88px', height: '60px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            className="rounded border bg-white d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{ width: '88px', height: '60px', fontSize: '1.5rem' }}
                          >
                            {meta.icon}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                            {cfg.badge && <span className="badge bg-primary-subtle text-primary">{cfg.badge}</span>}
                            <span
                              className={`badge ${
                                isEnabled ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'
                              }`}
                            >
                              {isEnabled ? 'Enabled' : 'Disabled'}
                            </span>
                            <span className="text-muted extra-small">{meta.locationHint}</span>
                          </div>
                          <div className="fw-bold text-dark text-truncate">{cfg.title || meta.name}</div>
                          <div className="text-muted small text-truncate" style={{ maxWidth: '520px' }}>
                            {cfg.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <div className="form-check form-switch mb-0 me-1" title="Enable / Disable tool">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={isEnabled}
                            onChange={(e) => handleToggleBuiltinTool(meta.key, e.target.checked)}
                          />
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openEditBuiltinTool(meta.key, meta.name)}
                        >
                          ✏️ Edit
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB F: LANDING SECTION VISIBILITY */}
      {activeTab === 'sections' && (
        <div className="card shadow-sm border-0 rounded-4 p-4">
          <h5 className="fw-bold mb-1">Landing Page Section Visibility</h5>
          <p className="text-muted small mb-4">
            Enable or disable sections on the public landing page without modifying code.
          </p>
          <div className="row g-3">
            {[
              { key: 'hero_slider', label: 'Hero Banner Slider', desc: 'Full-width dynamic carousel at the top of Home' },
              { key: 'about_preview', label: 'About Us Preview Section', desc: 'Two-column organization story, mission & vision' },
              { key: 'current_openings', label: 'Current Openings (Latest 3 Jobs)', desc: 'Shows the 3 newest active jobs + View More Jobs' },
              { key: 'companies_showcase', label: 'Partner Companies Carousel', desc: 'Approved corporate logos slider + View More' },
              { key: 'courses_section', label: 'Strategic Courses & Pillars', desc: 'Roadmaps, certifications, soft skills & placements' },
              { key: 'tools_section', label: 'Interactive Calculators & Tools', desc: 'AI Prompt Sandbox and Certificate Verification' }
            ].map((item) => {
              const isOn = Boolean(sections[item.key]);
              return (
                <div className="col-md-6" key={item.key}>
                  <div className="border rounded-3 p-3 d-flex justify-content-between align-items-center bg-light h-100">
                    <div>
                      <div className="fw-semibold small text-dark">{item.label}</div>
                      <div className="text-muted extra-small">{item.desc}</div>
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                      <span className={`badge ${isOn ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                        {isOn ? 'Visible' : 'Hidden'}
                      </span>
                      <div className="form-check form-switch mb-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={isOn}
                          onChange={(e) =>
                            setSections((p) => ({ ...p, [item.key]: e.target.checked }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-3 border-top text-end">
            <button
              type="button"
              className="btn btn-primary px-4 fw-semibold"
              disabled={saving}
              onClick={() =>
                persistSettings(
                  { section_visibility: JSON.stringify(sections) },
                  'Landing page section visibility saved!'
                )
              }
            >
              {saving ? 'Saving...' : 'Save Section Visibility'}
            </button>
          </div>
        </div>
      )}

      {/* SLIDE ADD/EDIT MODAL */}
      {editingSlide && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <form className="modal-content border-0 shadow" onSubmit={handleSaveSlideForm}>
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {slides.some((s) => s.id === editingSlide.id) ? 'Edit Hero Slide' : 'Add Hero Slide'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditingSlide(null)}
                />
              </div>
              <div className="modal-body p-4">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Main Heading *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editingSlide.heading}
                      onChange={(e) =>
                        setEditingSlide((p) => ({ ...p, heading: e.target.value }))
                      }
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Subheading / Description</label>
                    <textarea
                      rows={2}
                      className="form-control"
                      value={editingSlide.subheading}
                      onChange={(e) =>
                        setEditingSlide((p) => ({ ...p, subheading: e.target.value }))
                      }
                    />
                  </div>
                  <div className="col-md-7">
                    <label className="form-label small fw-semibold">Banner Image URL *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editingSlide.image_url}
                      onChange={(e) =>
                        setEditingSlide((p) => ({ ...p, image_url: e.target.value }))
                      }
                      placeholder="/uploads/website/... or https://..."
                    />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label small fw-semibold">Upload Banner Image</label>
                    <input
                      type="file"
                      className="form-control"
                      accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                      disabled={uploadingImage}
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], (url) =>
                          setEditingSlide((p) => ({ ...p, image_url: url }))
                        )
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Primary Button Text</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingSlide.primary_btn_text}
                      onChange={(e) =>
                        setEditingSlide((p) => ({ ...p, primary_btn_text: e.target.value }))
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Primary Button URL</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingSlide.primary_btn_url}
                      onChange={(e) =>
                        setEditingSlide((p) => ({ ...p, primary_btn_url: e.target.value }))
                      }
                      placeholder="/jobs"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Secondary Button Text</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingSlide.secondary_btn_text}
                      onChange={(e) =>
                        setEditingSlide((p) => ({ ...p, secondary_btn_text: e.target.value }))
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Secondary Button URL</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingSlide.secondary_btn_url}
                      onChange={(e) =>
                        setEditingSlide((p) => ({ ...p, secondary_btn_url: e.target.value }))
                      }
                      placeholder="/companies"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Display Order</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control"
                      value={editingSlide.display_order}
                      onChange={(e) =>
                        setEditingSlide((p) => ({
                          ...p,
                          display_order: Number(e.target.value) || 1
                        }))
                      }
                    />
                  </div>
                  <div className="col-md-6 d-flex align-items-end">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={editingSlide.is_active !== false}
                        onChange={(e) =>
                          setEditingSlide((p) => ({ ...p, is_active: e.target.checked }))
                        }
                      />
                      <label className="form-check-label small fw-semibold">
                        Slide Active (Visible on Landing Page)
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-info btn-sm text-dark me-auto"
                  onClick={() => setPreviewSlide(editingSlide)}
                >
                  👁 Preview Slide
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEditingSlide(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SLIDE PREVIEW MODAL */}
      {previewSlide && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
          onClick={() => setPreviewSlide(null)}
        >
          <div
            className="modal-dialog modal-xl modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 overflow-hidden shadow-lg">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Slide Preview</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setPreviewSlide(null)}
                />
              </div>
              <div className="position-relative" style={{ height: '380px', backgroundColor: '#0f172a' }}>
                <img
                  src={previewSlide.image_url}
                  alt={previewSlide.heading}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  className="position-absolute inset-0 d-flex align-items-center p-5"
                  style={{
                    inset: 0,
                    background:
                      'linear-gradient(90deg, rgba(2,6,23,0.88) 0%, rgba(15,23,42,0.65) 60%, rgba(15,23,42,0.25) 100%)'
                  }}
                >
                  <div className="text-white" style={{ maxWidth: '600px' }}>
                    <h2 className="fw-bold mb-2">{previewSlide.heading}</h2>
                    <p className="text-light small mb-3">{previewSlide.subheading}</p>
                    <div className="d-flex gap-2">
                      {previewSlide.primary_btn_text && (
                        <span className="btn btn-primary btn-sm">{previewSlide.primary_btn_text}</span>
                      )}
                      {previewSlide.secondary_btn_text && (
                        <span className="btn btn-light btn-sm">{previewSlide.secondary_btn_text}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE SLIDE CONFIRMATION MODAL */}
      {deleteSlideTarget && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Confirm Delete Slide</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setDeleteSlideTarget(null)}
                />
              </div>
              <div className="modal-body">
                Are you sure you want to delete the slide{' '}
                <strong>{deleteSlideTarget.heading}</strong>?
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setDeleteSlideTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmDeleteSlide}
                >
                  Delete Slide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT TOOL MODAL */}
      {editingTool && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <form className="modal-content border-0 shadow" onSubmit={handleSaveToolModal}>
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {editingTool.mode === 'builtin'
                    ? `Edit Tool: ${editingTool.label}`
                    : (toolsConfig.custom_tools || []).some((t) => t.id === editingTool.id)
                      ? 'Edit Tool'
                      : 'Add New Tool'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditingTool(null)}
                />
              </div>
              <div className="modal-body p-4">
                <div className="row g-3">
                  <div className="col-md-7">
                    <label className="form-label small fw-semibold">Upload Image</label>
                    <input
                      type="file"
                      className="form-control"
                      accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                      disabled={uploadingImage}
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], (url) =>
                          setEditingTool((p) => ({ ...p, image_url: url }))
                        )
                      }
                    />
                    <div className="mt-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Or paste image URL (/uploads/website/... or https://...)"
                        value={editingTool.image_url}
                        onChange={(e) =>
                          setEditingTool((p) => ({ ...p, image_url: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <div className="col-md-5 d-flex align-items-center justify-content-center">
                    {editingTool.image_url ? (
                      <img
                        src={editingTool.image_url}
                        alt={editingTool.title || 'Tool preview'}
                        className="rounded border img-fluid"
                        style={{ maxHeight: '110px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div className="border rounded bg-light text-muted small d-flex align-items-center justify-content-center w-100" style={{ height: '100px' }}>
                        No image uploaded
                      </div>
                    )}
                  </div>

                  {editingTool.mode === 'builtin' && (
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Section Badge</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editingTool.badge || ''}
                        onChange={(e) =>
                          setEditingTool((p) => ({ ...p, badge: e.target.value }))
                        }
                      />
                    </div>
                  )}

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="Enter tool title..."
                      value={editingTool.title}
                      onChange={(e) =>
                        setEditingTool((p) => ({ ...p, title: e.target.value }))
                      }
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Description *</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      required
                      placeholder="Describe what this tool does..."
                      value={editingTool.description}
                      onChange={(e) =>
                        setEditingTool((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </div>

                  <div className="col-12">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="toolActiveSwitch"
                        checked={editingTool.enabled !== false}
                        onChange={(e) =>
                          setEditingTool((p) => ({ ...p, enabled: e.target.checked }))
                        }
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="toolActiveSwitch">
                        Active (Visible on public website)
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEditingTool(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary fw-semibold" disabled={saving || uploadingImage}>
                  {saving ? 'Saving...' : 'Save Tool'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE TOOL CONFIRMATION MODAL */}
      {deleteToolTarget && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Confirm Delete Tool</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setDeleteToolTarget(null)}
                />
              </div>
              <div className="modal-body">
                Are you sure you want to delete the tool{' '}
                <strong>{deleteToolTarget.title}</strong>?
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setDeleteToolTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmDeleteTool}
                >
                  Delete Tool
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT COURSE MODAL */}
      {editingCourse && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <form className="modal-content border-0 shadow" onSubmit={handleSaveCourseModal}>
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {editingCourse.mode === 'builtin' ||
                  (coursesConfig.custom_courses || []).some((c) => c.id === editingCourse.id)
                    ? 'Edit Course'
                    : 'Add New Course'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditingCourse(null)}
                />
              </div>
              <div className="modal-body p-4">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Course Category *</label>
                    <select
                      className="form-select"
                      required
                      value={editingCourse.category}
                      onChange={(e) =>
                        setEditingCourse((p) => ({ ...p, category: e.target.value }))
                      }
                    >
                      {allCourseCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Badge / Tag (Optional)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Certification Track, Flagship"
                      value={editingCourse.badge}
                      onChange={(e) =>
                        setEditingCourse((p) => ({ ...p, badge: e.target.value }))
                      }
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Course Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="Enter course title..."
                      value={editingCourse.title}
                      onChange={(e) =>
                        setEditingCourse((p) => ({ ...p, title: e.target.value }))
                      }
                    />
                  </div>

                  <div className="col-md-7">
                    <label className="form-label small fw-semibold">Upload Image (Optional)</label>
                    <input
                      type="file"
                      className="form-control"
                      accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                      disabled={uploadingImage}
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], (url) =>
                          setEditingCourse((p) => ({ ...p, image_url: url }))
                        )
                      }
                    />
                    <div className="mt-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Or paste image URL (/api/v1/files/... or https://...)"
                        value={editingCourse.image_url}
                        onChange={(e) =>
                          setEditingCourse((p) => ({ ...p, image_url: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <div className="col-md-5 d-flex align-items-center justify-content-center">
                    {editingCourse.image_url ? (
                      <img
                        src={editingCourse.image_url}
                        alt={editingCourse.title || 'Course preview'}
                        className="rounded border img-fluid"
                        style={{ maxHeight: '110px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div className="border rounded bg-light text-muted small d-flex align-items-center justify-content-center w-100" style={{ height: '100px' }}>
                        No image uploaded
                      </div>
                    )}
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Description *</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      required
                      placeholder="Describe what students will learn..."
                      value={editingCourse.description}
                      onChange={(e) =>
                        setEditingCourse((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Key Highlights (One per line, optional)</label>
                    <textarea
                      rows={2}
                      className="form-control"
                      placeholder={'Live Capstone Projects\nIndustry Mentorship'}
                      value={editingCourse.highlightsText}
                      onChange={(e) =>
                        setEditingCourse((p) => ({ ...p, highlightsText: e.target.value }))
                      }
                    />
                  </div>

                  <div className="col-12">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="courseActiveSwitch"
                        checked={editingCourse.enabled !== false}
                        onChange={(e) =>
                          setEditingCourse((p) => ({ ...p, enabled: e.target.checked }))
                        }
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="courseActiveSwitch">
                        Active (Visible on public Home &amp; Courses pages)
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEditingCourse(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary fw-semibold" disabled={saving || uploadingImage}>
                  {saving ? 'Saving...' : 'Save Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE COURSE CONFIRMATION MODAL */}
      {deleteCourseTarget && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Confirm Delete Course</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setDeleteCourseTarget(null)}
                />
              </div>
              <div className="modal-body">
                Are you sure you want to delete the course{' '}
                <strong>{deleteCourseTarget.title}</strong>?
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setDeleteCourseTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmDeleteCourse}
                >
                  Delete Course
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

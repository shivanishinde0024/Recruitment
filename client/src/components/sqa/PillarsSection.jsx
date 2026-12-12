// Generated Pillars Section from SQA HTML
'use client';

import React, { useEffect, useRef } from 'react';
import CurrentOpeningsSection from './CurrentOpeningsSection';
import StartupResearchSection from './StartupResearchSection';
import { BUILTIN_COURSES } from '../../config/defaultCourses';
import {
  Cpu,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const CERT_STYLES = {
  'cert-1': {
    icon: Cpu,
    iconBg: 'bg-brand-accent/20 text-brand-accent',
    badgeColor: 'text-emerald-600',
    btnGradient: 'from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white'
  },
  'cert-2': {
    icon: Sparkles,
    iconBg: 'bg-brand-teal/20 text-brand-teal',
    badgeColor: 'text-teal-600',
    btnGradient: 'from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white'
  },
  'cert-3': {
    icon: Layers,
    iconBg: 'bg-amber-500/20 text-amber-400',
    badgeColor: 'text-amber-500',
    btnGradient: 'from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950'
  }
};

export default function PillarsSection({
  onOpenConsultation,
  onOpenApply,
  includeCurrentOpenings = false,
  includeStartup = true,
  coursesConfig = null,
  singleEnquiryPerSection = false
}) {
  const overrides = coursesConfig?.builtin_overrides || {};
  const customCategories = Array.isArray(coursesConfig?.custom_categories)
    ? coursesConfig.custom_categories
    : [];
  const allCustomCourses = Array.isArray(coursesConfig?.custom_courses)
    ? coursesConfig.custom_courses.filter((c) => c && c.enabled !== false)
    : [];

  const sectionRefs = useRef({});
  const scrollSection = (key, delta) => {
    const el = sectionRefs.current[key];
    if (el) el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const renderScrollControls = (key) => {
    if (!singleEnquiryPerSection) return null;
    return (
      <div className="flex items-center justify-end gap-2 mb-4">
        <button
          type="button"
          onClick={() => scrollSection(key, -320)}
          aria-label={`Scroll ${key} left`}
          className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:border-teal-500 text-slate-700 flex items-center justify-center shadow-sm transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollSection(key, 320)}
          aria-label={`Scroll ${key} right`}
          className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:border-teal-500 text-slate-700 flex items-center justify-center shadow-sm transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  };

  const homeScrollRowClass = singleEnquiryPerSection
    ? 'flex gap-6 overflow-x-auto no-scrollbar pb-2'
    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6';
  const homeCardSizeClass = singleEnquiryPerSection ? 'shrink-0 w-[280px] sm:w-[300px]' : '';

  useEffect(() => {
    if (!singleEnquiryPerSection) return undefined;
    const pausedSet = new WeakSet();
    const cleanups = [];

    const els = Object.values(sectionRefs.current).filter(Boolean);
    els.forEach((el) => {
      const halfWidth = el.scrollWidth / 2;
      if (el.scrollLeft <= 1 && halfWidth > 0) {
        el.scrollLeft = halfWidth;
      }
      const onEnter = () => pausedSet.add(el);
      const onLeave = () => pausedSet.delete(el);
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
      });
    });

    let rafId;
    let lastTime = performance.now();
    const speedPxPerSec = 110;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      Object.values(sectionRefs.current).forEach((el) => {
        if (!el || pausedSet.has(el)) return;
        const half = el.scrollWidth / 2;
        if (half > 0) {
          el.scrollLeft -= speedPxPerSec * dt;
          if (el.scrollLeft <= 0) {
            el.scrollLeft += half;
          }
        }
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      cleanups.forEach((fn) => fn());
    };
  }, [singleEnquiryPerSection]);

  const getCoursesForCategory = (categoryName) => {
    const builtins = BUILTIN_COURSES
      .filter((c) => c.category === categoryName)
      .map((c) => ({ ...c, ...(overrides[c.id] || {}) }))
      .filter((c) => c.enabled !== false);

    const customs = allCustomCourses.filter(
      (c) => (c.category || '').toLowerCase() === categoryName.toLowerCase()
    );

    return { builtins, customs };
  };

  const renderCustomCourseCards = (customs, categoryName) => {
    if (!customs || customs.length === 0) return null;
    return customs.map((course) => (
      <div
        key={course.id}
        className={`${homeCardSizeClass} bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col justify-between hover:border-brand-accent transition group`}
      >
        <div>
          {course.image_url && (
            <div className="relative h-44 overflow-hidden">
              <img
                src={course.image_url}
                alt={course.title}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              {course.badge && (
                <span className="absolute top-3 left-3 bg-white/95 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-slate-200 shadow-sm">
                  {course.badge}
                </span>
              )}
            </div>
          )}
          <div className="p-6 space-y-2">
            {!course.image_url && course.badge && (
              <span className="inline-block bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">
                {course.badge}
              </span>
            )}
            <h3 className="font-serif font-bold text-base text-slate-900">{course.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{course.description}</p>
            {Array.isArray(course.highlights) && course.highlights.length > 0 && (
              <ul className="text-[11px] text-slate-700 space-y-1.5 pt-2">
                {course.highlights.map((h, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-teal shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {!singleEnquiryPerSection && (
          <div className="p-6 pt-0">
            <button
              type="button"
              onClick={() => onOpenConsultation(course.category || categoryName, course.title)}
              className="sqa-card-btn bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800"
            >
              <span>Enquire Now</span>
              <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
            </button>
          </div>
        )}
      </div>
    ));
  };

  const roadmapData = getCoursesForCategory('Career Roadmap');
  const certData = getCoursesForCategory('Professional Skill Certifications');
  const softData = getCoursesForCategory('Personality Development & Soft skills');
  const placeData = getCoursesForCategory('Corporate Internship & placement support');

  return (
    <>
      {/* Custom Course Categories (Rendered Above Career Roadmap) */}
      {customCategories.map((catName) => {
        const catData = getCoursesForCategory(catName);
        if (catData.customs.length === 0 && catData.builtins.length === 0) return null;
        return (
          <section
            key={catName}
            className="py-8 border-b border-slate-200 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          >
            <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-teal">
                Featured Category
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">
                {catName}
              </h2>
            </div>

            {renderScrollControls(catName)}
            <div ref={(el) => { sectionRefs.current[catName] = el; }} className={homeScrollRowClass}>
              {renderCustomCourseCards(catData.customs, catName)}
            </div>

            {singleEnquiryPerSection && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => onOpenConsultation(catName, catName)}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs sm:text-sm shadow-md transition border-0 cursor-pointer"
                >
                  <span>Enquiry for {catName}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        );
      })}

      {/* Strategic Pillar 1: Career Roadmap */}
      <section id="pillar-roadmap" style={{ scrollMarginTop: '76px' }} className="py-8 border-b border-slate-200 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-accent">Strategic Pillar 1</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">Career Roadmap</h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">&ldquo;Eliminate guesswork with structured, industry-aligned career mapping designed around your strengths and emerging market trends.&rdquo;</p>
        </div>

        {renderScrollControls('roadmap')}
        <div ref={(el) => { sectionRefs.current['roadmap'] = el; }} className={homeScrollRowClass}>
          {(singleEnquiryPerSection && (roadmapData.builtins.length + roadmapData.customs.length) > 1
            ? [0, 1]
            : [0]
          ).map((dupIdx) => (
            <React.Fragment key={`roadmap-dup-${dupIdx}`}>
              {roadmapData.builtins.map((course) => (
                <div key={`${course.id}-${dupIdx}`} className={`${homeCardSizeClass} relative bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden shadow-xl flex flex-col justify-between hover:border-brand-accent transition group`}>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-teal-500/25 to-emerald-500/15 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-in-out"
                  />
                  <div>
                    {course.image_url && (
                      <div className="relative h-44 overflow-hidden">
                        <img
                          src={course.image_url}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500 filter brightness-90"
                        />
                        {course.badge && (
                          <span className="absolute top-3 left-3 bg-white/95 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-slate-200 shadow-sm">
                            {course.badge}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-6 space-y-2">
                      <h3 className="font-serif font-bold text-base text-slate-900">{course.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{course.description}</p>
                      {Array.isArray(course.highlights) && course.highlights.length > 0 && (
                        <ul className="text-[11px] text-slate-700 space-y-1.5 pt-2">
                          {course.highlights.map((h, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-brand-teal shrink-0" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                  {!singleEnquiryPerSection && (
                    <div className="p-6 pt-0">
                      <button
                        type="button"
                        onClick={() => onOpenConsultation('Career Roadmap', course.title || course.track)}
                        className="sqa-card-btn bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800"
                      >
                        <span>{course.cta || 'Enquire Now'}</span>
                        <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {renderCustomCourseCards(roadmapData.customs, 'Career Roadmap')}
            </React.Fragment>
          ))}
        </div>

        {singleEnquiryPerSection && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => onOpenConsultation('Career Roadmap', 'Career Roadmap')}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs sm:text-sm shadow-md transition border-0 cursor-pointer"
            >
              <span>Enquiry for Career Roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Strategic Pillar 2: Professional Skill Certifications */}
      <section id="pillar-certifications" style={{ scrollMarginTop: '76px' }} className="py-[40px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]">
        <div className="text-center max-w-3xl mx-auto mb-[32px] space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-teal">Strategic Pillar 2</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">Professional Skill Certifications</h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">&ldquo;Gain tangible, employer-demanded technical and managerial credentials that validate your competence from day one.&rdquo;</p>
        </div>

        {renderScrollControls('certifications')}
        <div ref={(el) => { sectionRefs.current['certifications'] = el; }} className={singleEnquiryPerSection ? homeScrollRowClass : 'grid grid-cols-1 md:grid-cols-3 gap-[24px]'}>
          {(singleEnquiryPerSection && (certData.builtins.length + certData.customs.length) > 1
            ? [0, 1]
            : [0]
          ).map((dupIdx) => (
            <React.Fragment key={`certifications-dup-${dupIdx}`}>
              {certData.builtins.map((course) => {
                const style = CERT_STYLES[course.id] || CERT_STYLES['cert-1'];
                const IconComp = style.icon;
                return (
                  <article key={`${course.id}-${dupIdx}`} className={`${homeCardSizeClass} relative bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-xl hover:border-brand-accent transition-all duration-200 group flex flex-col overflow-hidden`}>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-teal-500/25 to-emerald-500/15 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-in-out"
                    />
                    {course.image_url && (
                      <div className="relative h-40 overflow-hidden">
                        <img src={course.image_url} alt={course.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <header className="px-[20px] pt-[18px] pb-[14px] bg-slate-50/70 border-b border-slate-100 flex items-start gap-[12px]">
                      <div className={`w-11 h-11 rounded-2xl ${style.iconBg} flex items-center justify-center flex-shrink-0`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      <h3 className="font-serif font-bold text-[18px] text-slate-900 leading-snug mb-0">
                        {course.title}
                      </h3>
                    </header>

                    <div className="px-[20px] py-[16px] flex-1 flex flex-col gap-[14px]">
                      <p className="text-[12.5px] text-slate-600 leading-[1.55] mb-0">{course.description}</p>
                      {Array.isArray(course.highlights) && course.highlights.length > 0 && (
                        <div className="px-[14px] py-[12px] bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-[7px] mt-auto">
                          {course.highlights.map((h, i) => (
                            <div key={i} className="flex items-center gap-[8px]">
                              <Check className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                              <span>{h}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {!singleEnquiryPerSection && (
                      <footer className="px-[20px] py-[13px] bg-slate-50/70 border-t border-slate-200 flex items-center justify-between gap-[12px]">
                        <span className={`text-xs font-mono ${style.badgeColor} font-bold`}>{course.badge || 'Certification Track'}</span>
                        <button
                          type="button"
                          onClick={() => onOpenConsultation('Professional Skill Certifications', course.title || course.track)}
                          className={`px-[16px] py-[9px] bg-gradient-to-r ${style.btnGradient} font-bold text-xs rounded-xl shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-1.5 border-0 cursor-pointer active:scale-[0.99] whitespace-nowrap`}
                        >
                          <span>{course.cta || 'Enquire Now'}</span>
                          <span className="font-bold">→</span>
                        </button>
                      </footer>
                    )}
                  </article>
                );
              })}
              {renderCustomCourseCards(certData.customs, 'Professional Skill Certifications')}
            </React.Fragment>
          ))}
        </div>

        {singleEnquiryPerSection && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => onOpenConsultation('Professional Skill Certifications', 'Professional Skill Certifications')}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold text-xs sm:text-sm shadow-md transition border-0 cursor-pointer"
            >
              <span>Enquiry for Skill Certifications</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Strategic Pillar 3: Personality Development & Soft skills */}
      <section id="pillar-softskills" style={{ scrollMarginTop: '76px' }} className="py-[40px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]">
        <div className="text-center max-w-3xl mx-auto mb-[32px] space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Strategic Pillar 3</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">Personality Development &amp; Soft skills</h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">&ldquo;Master high-stakes communication, leadership dynamics, emotional intelligence, and executive presence to lead in any room.&rdquo;</p>
        </div>

        {renderScrollControls('softskills')}
        <div ref={(el) => { sectionRefs.current['softskills'] = el; }} className={singleEnquiryPerSection ? homeScrollRowClass : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[20px]'}>
          {(singleEnquiryPerSection && (softData.builtins.length + softData.customs.length) > 1
            ? [0, 1]
            : [0]
          ).map((dupIdx) => (
            <React.Fragment key={`softskills-dup-${dupIdx}`}>
              {softData.builtins.map((card, idx) => (
                <article
                  key={`${card.id}-${dupIdx}`}
                  className={`${homeCardSizeClass} relative bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-xl hover:border-emerald-400 transition-all duration-200 group flex flex-col overflow-hidden`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-teal-500/25 to-emerald-500/15 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-in-out"
                  />
                  {card.image_url && (
                    <div className="relative h-36 overflow-hidden">
                      <img src={card.image_url} alt={card.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <header className="px-[18px] pt-[16px] pb-[12px] bg-slate-50/70 border-b border-slate-100 flex items-center gap-[10px]">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {card.badge || `0${idx + 1}`}
                    </div>
                    <h3 className="font-serif font-bold text-[16px] text-slate-900 leading-snug mb-0">
                      {card.title}
                    </h3>
                  </header>

                  <div className="px-[18px] py-[14px] flex-1 flex flex-col gap-[12px]">
                    <p className="text-[12px] text-slate-600 leading-[1.55] mb-0">{card.description}</p>
                    {Array.isArray(card.highlights) && card.highlights.length > 0 && (
                      <div className="px-[12px] py-[10px] bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-700 space-y-[4px] mt-auto">
                        {card.highlights.map((b) => (
                          <div key={b} className="truncate">• {b}</div>
                        ))}
                      </div>
                    )}
                  </div>

                  {!singleEnquiryPerSection && (
                    <footer className="px-[18px] py-[12px] bg-slate-50/70 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => onOpenConsultation('Personality Development & Soft skills', card.title || card.track)}
                        className="sqa-card-btn bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 whitespace-nowrap"
                      >
                        <span>{card.cta || 'Enquire Now'}</span>
                        <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
                      </button>
                    </footer>
                  )}
                </article>
              ))}
              {renderCustomCourseCards(softData.customs, 'Personality Development & Soft skills')}
            </React.Fragment>
          ))}
        </div>

        {singleEnquiryPerSection && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => onOpenConsultation('Personality Development & Soft skills', 'Personality Development & Soft skills')}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs sm:text-sm shadow-md transition border-0 cursor-pointer"
            >
              <span>Enquiry for Soft Skills</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Strategic Pillar 4: Corporate Internship & placement support */}
      <section id="pillar-placements" style={{ scrollMarginTop: '76px' }} className="py-[40px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]">
        <div className="text-center max-w-3xl mx-auto mb-[32px] space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-teal">Strategic Pillar 4</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">Corporate Internship &amp; placement support</h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">&ldquo;Move seamlessly from preparation to performance with curated corporate exposure, live internship pipelines, and dedicated placement support.&rdquo;</p>
        </div>

        {renderScrollControls('placements')}
        <div ref={(el) => { sectionRefs.current['placements'] = el; }} className={singleEnquiryPerSection ? homeScrollRowClass : 'grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-[16px]'}>
          {(singleEnquiryPerSection && (placeData.builtins.length + placeData.customs.length) > 1
            ? [0, 1]
            : [0]
          ).map((dupIdx) => (
            <React.Fragment key={`placements-dup-${dupIdx}`}>
              {placeData.builtins.map((card, idx) => (
                <article
                  key={`${card.id}-${dupIdx}`}
                  className={`${homeCardSizeClass} relative bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-lg hover:border-brand-teal transition-all duration-200 group flex flex-col overflow-hidden`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-teal-500/25 to-emerald-500/15 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-in-out"
                  />
                  {card.image_url && (
                    <div className="relative h-32 overflow-hidden">
                      <img src={card.image_url} alt={card.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <header className="px-[16px] pt-[14px] pb-[12px] bg-slate-50/70 border-b border-slate-100 flex items-center gap-[10px]">
                    <div className="w-8 h-8 rounded-xl bg-brand-teal/20 text-brand-teal flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {card.badge || `0${idx + 1}`}
                    </div>
                    <h3 className="font-serif font-bold text-[14px] text-slate-900 leading-snug mb-0">
                      {card.title}
                    </h3>
                  </header>

                  <div className="px-[16px] py-[14px] flex-1">
                    <p className="text-[11.5px] text-slate-500 font-medium leading-[1.55] mb-0">
                      {card.description}
                    </p>
                  </div>

                  {!singleEnquiryPerSection && (
                    <footer className="px-[16px] py-[12px] bg-slate-50/70 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() =>
                          card.actionType === 'apply'
                            ? onOpenApply(card.track || card.title)
                            : onOpenConsultation('Corporate Internship & placement support', card.title || card.track)
                        }
                        className="sqa-card-btn py-[8px] px-[12px] whitespace-nowrap bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                      >
                        <span>{card.cta || 'Enquire Now'}</span>
                        <span className="font-bold transition-transform duration-200 group-hover:translate-x-1">→</span>
                      </button>
                    </footer>
                  )}
                </article>
              ))}
              {renderCustomCourseCards(placeData.customs, 'Corporate Internship & placement support')}
            </React.Fragment>
          ))}
        </div>

        {singleEnquiryPerSection && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => onOpenConsultation('Corporate Internship & placement support', 'Corporate Internship & placement support')}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold text-xs sm:text-sm shadow-md transition border-0 cursor-pointer"
            >
              <span>Enquiry for Internship &amp; Placement</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Current Opening (Optional inline render) */}
      {includeCurrentOpenings && <CurrentOpeningsSection onOpenApply={onOpenApply} />}

      {/* Strategic Pillar 5: Start-up & Market Research */}
      {includeStartup && <StartupResearchSection onOpenConsultation={onOpenConsultation} />}
    </>
  );
}

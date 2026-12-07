'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import PublicLayout from '../components/sqa/PublicLayout';
import HeroSlider from '../components/sqa/HeroSlider';
import CurrentOpeningsSection from '../components/sqa/CurrentOpeningsSection';
import CompaniesCarousel from '../components/sqa/CompaniesCarousel';
import PillarsSection from '../components/sqa/PillarsSection';
import InteractiveLabs from '../components/sqa/InteractiveLabs';
import CounselorCrmView from '../components/sqa/CounselorCrmView';
import { ArrowRight, Target, Eye } from 'lucide-react';

export default function SqaLandingPage() {
  const [activeView, setActiveView] = useState('frontend'); // 'frontend' | 'backend'
  const [serverLogs, setServerLogs] = useState([
    {
      method: 'GET',
      endpoint: '/api/v1/settings/public',
      status: 200,
      latency: 14,
      time: new Date().toLocaleTimeString()
    },
    {
      method: 'GET',
      endpoint: '/api/v1/jobs/public',
      status: 200,
      latency: 18,
      time: new Date().toLocaleTimeString()
    }
  ]);

  const addServerLog = (method, endpoint, status, latency) => {
    const newLog = {
      method,
      endpoint,
      status,
      latency: latency || Math.floor(15 + Math.random() * 30),
      time: new Date().toLocaleTimeString()
    };
    setServerLogs((prev) => [newLog, ...prev.slice(0, 24)]);
  };

  return (
    <PublicLayout
      onSwitchToBackend={() => {
        setActiveView('backend');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onLeadAdded={() => addServerLog('POST', '/api/v1/sqa/leads', 201, 24)}
      onApplicationAdded={() => addServerLog('POST', '/api/v1/sqa/applications', 201, 28)}
    >
      {({ config, configLoading, onOpenConsultation, onOpenApply }) => {
        if (activeView === 'backend') {
          return (
            <CounselorCrmView
              onOpenConsultation={onOpenConsultation}
              serverLogs={serverLogs}
              onClearLogs={() => setServerLogs([])}
            />
          );
        }

        const sections = config?.sections || {};
        const about = config?.about || {};

        return (
          <div id="view-frontend">
            {/* 1. Dynamic Hero Slider */}
            {sections.hero_slider !== false && (
              <HeroSlider slides={config?.slides} loading={configLoading} />
            )}

            {/* 2. Dynamic About Us Preview */}
            {sections.about_preview !== false && (
              <section className="py-12 border-b border-slate-200 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5">
                    <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-white aspect-[4/3]">
                      <img
                        src={
                          about.image_url ||
                          'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80'
                        }
                        alt={about.heading || 'About Us'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="lg:col-span-7 space-y-4">
                    <span className="text-xs font-bold uppercase tracking-widest text-brand-teal block">
                      About Our Platform
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 mb-0">
                      {about.heading || 'Nurturing Young Minds & Connecting Talent With Opportunity'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-0">
                      {about.intro}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-1">
                        <div className="flex items-center gap-1.5 text-brand-teal font-bold text-xs uppercase tracking-wider">
                          <Target className="w-4 h-4" />
                          <span>Our Mission</span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-3 mb-0">{about.mission}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs uppercase tracking-wider">
                          <Eye className="w-4 h-4" />
                          <span>Our Vision</span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-3 mb-0">{about.vision}</p>
                      </div>
                    </div>
                    <div className="pt-2">
                      <Link
                        href="/about"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-teal hover:brightness-110 text-white font-bold text-xs shadow-sm transition no-underline"
                      >
                        <span>Read Full Story</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 3. Latest 3 Current Openings + View More Jobs */}
            {sections.current_openings !== false && (
              <CurrentOpeningsSection
                limit={3}
                showFilters={false}
                showViewMore={true}
                onOpenApply={onOpenApply}
              />
            )}

            {/* 4. Approved Partner Companies Showcase */}
            {sections.companies_showcase !== false && (
              <div className="border-b border-slate-200 bg-white/60">
                <CompaniesCarousel showHeader={true} compact={true} />
              </div>
            )}

            {/* 5. Strategic Courses & Career Pillars (Start-up & Market Research moved to /startup-research) */}
            {sections.courses_section !== false && (
              <PillarsSection
                onOpenConsultation={onOpenConsultation}
                onOpenApply={onOpenApply}
                includeCurrentOpenings={false}
                includeStartup={false}
                coursesConfig={config?.courses}
                singleEnquiryPerSection={true}
              />
            )}

            {/* 6. Latest Added Tools Section (Built-in labs remain on /tools) */}
            {sections.tools_section !== false && (
              <div className="border-t border-slate-200 bg-white/60">
                <InteractiveLabs onlyCustomTools={true} toolsConfig={config?.tools} />
              </div>
            )}
          </div>
        );
      }}
    </PublicLayout>
  );
}

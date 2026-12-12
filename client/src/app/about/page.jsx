'use client';

import React from 'react';
import Link from 'next/link';
import PublicLayout from '../../components/sqa/PublicLayout';
import { Eye, Target, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';

export default function AboutUsPage() {
  return (
    <PublicLayout>
      {({ config, configLoading }) => {
        const about = config?.about || {};
        const objectives = Array.isArray(about.objectives) ? about.objectives : [];
        const whyChooseUs = Array.isArray(about.why_choose_us) ? about.why_choose_us : [];

        return (
          <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Page Header */}
            <div className="text-center max-w-3xl mx-auto space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-teal">
                <Sparkles className="w-3.5 h-3.5" />
                About Our Organization
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-slate-900 mb-0">
                {about.heading || 'About Us'}
              </h1>
            </div>

            {configLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
                <div className="lg:col-span-5 h-80 bg-slate-200 rounded-3xl" />
                <div className="lg:col-span-7 space-y-4">
                  <div className="h-6 w-3/4 bg-slate-200 rounded" />
                  <div className="h-24 w-full bg-slate-100 rounded-2xl" />
                  <div className="h-32 w-full bg-slate-100 rounded-2xl" />
                </div>
              </div>
            ) : (
              <>
              {/* Two-Column Layout: Left Image, Right Content */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                {/* Left Column: About Us Image */}
                <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
                  <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-xl bg-white aspect-[4/3]">
                    <img
                      src={
                        about.image_url ||
                        'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80'
                      }
                      alt={about.heading || 'About Our Organization'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Right Column: About Us Content */}
                <div className="lg:col-span-7 space-y-6">
                  {/* Introduction */}
                  <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-3">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-1/3"
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='10' cy='10' r='1.2' fill='%230d9488' fill-opacity='0.14'/%3E%3C/svg%3E")`,
                        maskImage: 'linear-gradient(to left, black, transparent)',
                        WebkitMaskImage: 'linear-gradient(to left, black, transparent)'
                      }}
                    />
                    <h2 className="text-xl font-serif font-bold text-slate-900 mb-0">
                      Who We Are
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line mb-0">
                      {about.intro}
                    </p>
                  </div>

                  {/* Mission & Vision */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-2.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-teal-50 text-brand-teal flex items-center justify-center shrink-0">
                          <Target className="w-5 h-5" />
                        </div>
                        <h3 className="text-lg font-serif font-bold text-slate-900 mb-0">
                          Our Mission
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line mb-0">
                        {about.mission}
                      </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-2.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                          <Eye className="w-5 h-5" />
                        </div>
                        <h3 className="text-lg font-serif font-bold text-slate-900 mb-0">
                          Our Vision
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line mb-0">
                        {about.vision}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Full-Width Bottom Sections */}
              <div className="space-y-6 mt-8">
                {/* Our Objectives */}
                {objectives.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                      <div className="lg:col-span-7 space-y-3">
                        <h3 className="text-lg font-serif font-bold text-slate-900 mb-0">
                          Our Objectives
                        </h3>
                        <ul className="space-y-2.5 pl-0 list-none mb-0">
                          {objectives.map((obj, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600"
                            >
                              <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="lg:col-span-5">
                        <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
                          <img
                            src="/images/about-objectives.jpg"
                            alt="Our Objectives"
                            className="w-full h-56 sm:h-64 object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Why Choose Us */}
                {whyChooseUs.length > 0 && (
                  <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-3">
                    <h3 className="text-lg font-serif font-bold text-slate-900 mb-0">
                      Why Choose Us
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {whyChooseUs.map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-slate-700 font-medium"
                        >
                          <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Explore Opportunities CTA */}
                <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-teal-300">
                      Explore Opportunities
                    </div>
                    <div className="text-base sm:text-lg font-serif font-bold">
                      Connect with verified employers
                    </div>
                  </div>
                  <Link
                    href="/jobs"
                    className="px-5 py-2.5 rounded-xl bg-brand-teal hover:brightness-110 text-white text-xs sm:text-sm font-bold no-underline inline-flex items-center gap-1.5 shrink-0"
                  >
                    <span>View Jobs</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              </>
            )}
          </div>
        );
      }}
    </PublicLayout>
  );
}

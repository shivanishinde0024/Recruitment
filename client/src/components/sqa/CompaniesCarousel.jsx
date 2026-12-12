'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import { Building2, ChevronLeft, ChevronRight, Briefcase, ArrowRight } from 'lucide-react';

export default function CompaniesCarousel({ showHeader = true, compact = false }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchCompanies = async () => {
      try {
        const res = await api.get('/companies/public?limit=50');
        if (active && res.data?.success) {
          setCompanies(res.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load approved companies:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchCompanies();
    return () => {
      active = false;
    };
  }, []);

  // Fast continuous left-to-right auto-slide (pauses on hover)
  useEffect(() => {
    const el = trackRef.current;
    if (!el || isPaused || companies.length <= 1) return undefined;

    let rafId;
    let lastTime = performance.now();
    const speedPxPerSec = 110;

    // Start at the right end if at 0 so leftward scroll (visual left-to-right movement) wraps cleanly
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (el.scrollLeft <= 1 && maxScroll > 0) {
      el.scrollLeft = maxScroll;
    }

    const step = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const max = Math.max(0, el.scrollWidth - el.clientWidth);
      if (max > 0) {
        el.scrollLeft -= speedPxPerSec * dt;
        if (el.scrollLeft <= 0) {
          el.scrollLeft = max;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, companies.length]);

  const scrollByAmount = (delta) => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: delta, behavior: 'smooth' });
    }
  };

  return (
    <section
      aria-label="Approved Partner Companies"
      className={`${compact ? 'py-10' : 'py-6'} max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`}
    >
      {showHeader && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-teal block">
              Verified Hiring Partners
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 mb-0">
              Trusted Companies Hiring With Us
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mb-0">
              Explore approved corporate employers actively recruiting through our portal.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollByAmount(-300)}
              aria-label="Scroll companies left"
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:border-teal-500 text-slate-700 flex items-center justify-center shadow-sm transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(300)}
              aria-label="Scroll companies right"
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:border-teal-500 text-slate-700 flex items-center justify-center shadow-sm transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {compact && (
              <Link
                href="/companies"
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold no-underline inline-flex items-center gap-1.5 transition"
              >
                <span>View More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-white border border-slate-200 p-5 animate-pulse flex flex-col items-center justify-center gap-3"
            >
              <div className="w-16 h-16 rounded-2xl bg-slate-200" />
              <div className="h-4 w-32 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      ) : companies.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
          <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700 mb-1">
            No approved partner companies listed yet.
          </p>
          <p className="text-xs text-slate-500 mb-0">
            Employers can register and upload their company profile to get featured here.
          </p>
        </div>
      ) : (
        <div
          ref={trackRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex gap-4 overflow-x-auto no-scrollbar pb-2 justify-center"
        >
          {companies.map((company, idx) => (
            <div
              key={`${company.id}-${idx}`}
              className="relative group overflow-hidden shrink-0 w-[210px] sm:w-[225px] bg-white border border-slate-200 rounded-2xl p-3 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col items-center text-center gap-2.5"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-teal-500/25 to-emerald-500/15 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-in-out"
              />
              <div className="w-full h-24 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center p-2 overflow-hidden">
                {company.logo_url ? (
                  <img
                    src={company.logo_url}
                    alt={`${company.company_name} logo`}
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <Building2 className="w-8 h-8 text-teal-600" />
                )}
              </div>

              <div className="space-y-1 w-full">
                <h3 className="font-serif font-bold text-sm text-slate-900 truncate mb-0">
                  {company.company_name}
                </h3>
                {company.industry && (
                  <p className="text-[11px] text-slate-500 truncate mb-0">{company.industry}</p>
                )}
              </div>

              <div className="mt-auto pt-2 border-t border-slate-100 w-full flex items-center justify-center gap-1.5 text-[11px] font-semibold text-teal-700">
                <Briefcase className="w-3.5 h-3.5" />
                <span>
                  {company.open_jobs_count || 0}{' '}
                  {company.open_jobs_count === 1 ? 'Open Role' : 'Open Roles'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

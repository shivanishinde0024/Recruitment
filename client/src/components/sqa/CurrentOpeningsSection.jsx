'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import AutoScrollRow from './AutoScrollRow';
import {
  Briefcase,
  Building2,
  MapPin,
  Search,
  Sparkles,
  Calendar,
  X,
  ArrowRight
} from 'lucide-react';

const WORK_MODE_LABELS = {
  onsite: 'On-site',
  hybrid: 'Hybrid',
  remote: 'Remote'
};

function stripHtml(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/<\/(p|div|li|br|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s+/g, '\n')
    .trim();
}

function formatExperience(min, max) {
  const minVal = min != null ? Number(min) : 0;
  const maxVal = max != null ? Number(max) : null;
  if (maxVal && maxVal > minVal) return `${minVal} - ${maxVal} yrs`;
  if (minVal > 0) return `${minVal}+ yrs`;
  return 'Fresher';
}

function formatSalary(min, max, currency = 'INR') {
  if (!min && !max) return null;
  const symbol = currency === 'INR' ? '₹' : `${currency} `;
  const fmt = (v) => {
    const num = Number(v);
    if (currency === 'INR' && num >= 100000) {
      return `${(num / 100000).toFixed(1).replace(/\.0$/, '')} LPA`;
    }
    return num.toLocaleString('en-IN');
  };
  if (min && max) return `${symbol}${fmt(min)} - ${fmt(max)}`;
  if (min) return `From ${symbol}${fmt(min)}`;
  return `Up to ${symbol}${fmt(max)}`;
}

function formatPostedDate(rawDate) {
  if (!rawDate) return null;
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return null;
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

function CompanyLogo({ src, name, sizeClass = 'w-11 h-11' }) {
  const [imgError, setImgError] = useState(false);

  if (!src || imgError) {
    return (
      <div
        className={`${sizeClass} rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center flex-shrink-0 text-teal-700`}
        title={name}
      >
        <Building2 className="w-5 h-5" />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center p-1 overflow-hidden flex-shrink-0`}
    >
      <img
        src={src}
        alt={`${name || 'Company'} logo`}
        onError={() => setImgError(true)}
        className="max-w-full max-h-full object-contain"
      />
    </div>
  );
}

export default function CurrentOpeningsSection({
  onOpenApply,
  limit = null,
  showFilters = true,
  showViewMore = false,
  showLoadMore = false,
  initialCompanyId = ''
}) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(limit || 9);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchOpenings = async () => {
      setLoading(true);
      setError(null);
      try {
        const queryLimit = limit ? Math.max(limit, 4) : 100;
        const companyParam = initialCompanyId ? `&company_id=${initialCompanyId}` : '';
        const res = await api.get(`/jobs/public?limit=${queryLimit}${companyParam}`);
        if (active && res.data?.success) {
          setJobs(res.data.data || []);
        }
      } catch (err) {
        if (active) {
          console.error('Failed to load current openings:', err);
          setError('Unable to load current openings right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchOpenings();
    return () => {
      active = false;
    };
  }, [limit, initialCompanyId]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (workModeFilter !== 'all' && job.work_mode !== workModeFilter) {
        return false;
      }
      if (!q) return true;
      const skillText = (job.skills || []).map((s) => s.name).join(' ').toLowerCase();
      return (
        (job.title || '').toLowerCase().includes(q) ||
        (job.company_name || '').toLowerCase().includes(q) ||
        (job.job_code || '').toLowerCase().includes(q) ||
        (job.department || '').toLowerCase().includes(q) ||
        (job.category || '').toLowerCase().includes(q) ||
        (job.location || '').toLowerCase().includes(q) ||
        skillText.includes(q)
      );
    });
  }, [jobs, searchQuery, workModeFilter]);

  const displayedJobs = useMemo(() => {
    if (limit) return filteredJobs.slice(0, limit);
    if (showLoadMore) return filteredJobs.slice(0, visibleCount);
    return filteredJobs;
  }, [filteredJobs, limit, showLoadMore, visibleCount]);

  const hasMoreToLoad = showLoadMore && visibleCount < filteredJobs.length;

  return (
    <section
      id="current-opening"
      style={{ scrollMarginTop: '76px' }}
      className="py-[40px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]"
    >
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-[28px] space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-700">
          <Sparkles className="w-3.5 h-3.5" />
          Live Placement Desk
        </span>
        <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">
          Current Openings
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          {limit
            ? 'Explore the latest verified career opportunities from our approved hiring partners.'
            : 'Browse all active verified opportunities managed by our corporate placement desk.'}
        </p>
      </div>

      {/* Search & Work Mode Filters */}
      {showFilters && (
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-[12px] mb-[24px] bg-white border border-slate-200 rounded-2xl p-[14px] shadow-sm">
          <div className="relative flex-grow">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by role, skill, department, or city..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-[8px] text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-700 transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-[6px]">
            {[
              { id: 'all', label: 'All Modes' },
              { id: 'onsite', label: 'On-site' },
              { id: 'hybrid', label: 'Hybrid' },
              { id: 'remote', label: 'Remote' }
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setWorkModeFilter(mode.id)}
                className={`px-[12px] py-[6px] rounded-xl text-xs font-semibold transition cursor-pointer border-0 ${
                  workModeFilter === mode.id
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Openings Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 max-w-7xl mx-auto">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm p-[20px] animate-pulse flex flex-col gap-[12px]"
            >
              <div className="flex justify-between">
                <div className="h-5 w-24 bg-slate-200 rounded" />
                <div className="h-5 w-24 bg-slate-100 rounded-full" />
              </div>
              <div className="flex items-center gap-[12px]">
                <div className="w-11 h-11 rounded-xl bg-teal-50" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 w-3/4 bg-slate-200 rounded" />
                  <div className="h-3 w-1/2 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-9 w-full bg-slate-50 rounded-lg" />
              <div className="h-8 w-full bg-slate-100 rounded" />
              <div className="h-9 w-full bg-slate-200 rounded-xl" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-[32px] text-center shadow-sm">
          <p className="text-xs sm:text-sm text-slate-500 mb-0">{error}</p>
        </div>
      ) : displayedJobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-[36px] text-center shadow-sm space-y-2">
          <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="font-serif font-bold text-base text-slate-800 mb-0">
            No matching openings found
          </h3>
          <p className="text-xs text-slate-500 mb-0">
            {jobs.length === 0
              ? 'New corporate requirements are added regularly. Submit your profile to stay on our priority roster.'
              : 'Try adjusting your search keywords or work mode filter.'}
          </p>
          {jobs.length === 0 && onOpenApply && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenApply('General Placement Roster')}
                className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs border-0 cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Submit Your Profile</span>
                <span>→</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {limit ? (
            <AutoScrollRow itemClassName="shrink-0 w-[310px] sm:w-[360px]">
              {displayedJobs.map((job) => {
                const salaryLabel = formatSalary(job.salary_min, job.salary_max, job.currency);
                const modeLabel = WORK_MODE_LABELS[job.work_mode] || 'On-site';
                const cleanDesc = stripHtml(job.description);
                const allSkills = job.skills || [];
                const visibleSkills = allSkills.slice(0, 3);
                const extraSkillCount = Math.max(0, allSkills.length - 3);
                const postedDateStr = formatPostedDate(job.created_at);
                const deptOrCat = [job.department, job.category].filter(Boolean).join(' / ');

                return (
                  <article
                    key={job.id}
                    className="relative group overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-sm p-[20px] flex flex-col gap-[12px] hover:border-teal-700 hover:shadow-md transition-all duration-200 h-full"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-teal-500/25 to-emerald-500/15 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-in-out"
                    />
                    {/* PHASE 3A: Top Header Row (Job ID Left | Work Mode & Openings Right) */}
                    <div className="flex items-center justify-between gap-[8px] flex-wrap">
                      <span className="px-[8px] py-[2px] rounded bg-slate-100 text-slate-700 font-mono text-[10.5px] font-bold border border-slate-200">
                        {job.job_code}
                      </span>
                      <div className="flex items-center gap-[6px]">
                        <span className="px-[8px] py-[2px] rounded-full text-[10.5px] font-semibold bg-teal-50 text-teal-700">
                          {modeLabel}
                        </span>
                        <span className="px-[8px] py-[2px] rounded-full text-[10.5px] font-semibold bg-amber-50 text-amber-700">
                          {job.positions_required}{' '}
                          {job.positions_required === 1 ? 'Opening' : 'Openings'}
                        </span>
                      </div>
                    </div>

                    {/* PHASE 3B: Company & Job Title Row */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center shrink-0 overflow-hidden">
                        <Building2 className="w-5 h-5 text-teal-700" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-slate-900 truncate mb-0">
                          {job.title}
                        </h3>
                        {deptOrCat && (
                          <p className="text-xs text-slate-500 truncate mb-0">
                            {deptOrCat}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* PHASE 4: Compact Inline Metadata & Salary Bar */}
                    <div className="bg-slate-50/80 border border-slate-100 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
                      <span className="text-slate-600">
                        {[job.location, job.experience, job.job_type, job.qualification]
                          .filter(Boolean)
                          .join(' • ')}
                      </span>
                      {salaryLabel && (
                        <span className="text-teal-700 font-semibold whitespace-nowrap">
                          {salaryLabel}
                        </span>
                      )}
                    </div>

                    {/* PHASE 5A: 2-Line Description */}
                    {cleanDesc && (
                      <p className="line-clamp-2 text-xs text-slate-500 mb-0">
                        {cleanDesc}
                      </p>
                    )}

                    {/* PHASE 5B: Skills Tags */}
                    {visibleSkills.length > 0 && (
                      <div className="flex items-center gap-1.5 overflow-hidden">
                        {visibleSkills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 whitespace-nowrap"
                          >
                            {typeof skill === 'string' ? skill : skill?.name}
                          </span>
                        ))}
                        {extraSkillCount > 0 && (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-500 whitespace-nowrap">
                            +{extraSkillCount} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* PHASE 6: Footer */}
                    <div className="mt-auto border-t border-slate-100 pt-3 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        Posted {postedDateStr}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedJob(job)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenApply &&
                            onOpenApply(`${job.title} - ${job.company_name} (${job.job_code})`)
                          }
                          className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition border-0 cursor-pointer"
                        >
                          Apply Now →
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </AutoScrollRow>
          ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 max-w-7xl mx-auto">
            {displayedJobs.map((job) => {
              const salaryLabel = formatSalary(job.salary_min, job.salary_max, job.currency);
              const modeLabel = WORK_MODE_LABELS[job.work_mode] || 'On-site';
              const cleanDesc = stripHtml(job.description);
              const allSkills = job.skills || [];
              const visibleSkills = allSkills.slice(0, 3);
              const extraSkillCount = Math.max(0, allSkills.length - 3);
              const postedDateStr = formatPostedDate(job.created_at);
              const deptOrCat = [job.department, job.category].filter(Boolean).join(' / ');

              return (
                <article
                  key={job.id}
                  className="relative group overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-sm p-[20px] flex flex-col gap-[12px] hover:border-teal-700 hover:shadow-md transition-all duration-200"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-teal-500/25 to-emerald-500/15 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-in-out"
                  />
                  {/* PHASE 3A: Top Header Row (Job ID Left | Work Mode & Openings Right) */}
                  <div className="flex items-center justify-between gap-[8px] flex-wrap">
                    <span className="px-[8px] py-[2px] rounded bg-slate-100 text-slate-700 font-mono text-[10.5px] font-bold border border-slate-200">
                      {job.job_code}
                    </span>
                    <div className="flex items-center gap-[6px]">
                      <span className="px-[8px] py-[2px] rounded-full text-[10.5px] font-semibold bg-teal-50 text-teal-700">
                        {modeLabel}
                      </span>
                      <span className="px-[8px] py-[2px] rounded-full text-[10.5px] font-semibold bg-amber-50 text-amber-700">
                        {job.positions_required}{' '}
                        {job.positions_required === 1 ? 'Opening' : 'Openings'}
                      </span>
                    </div>
                  </div>

                  {/* PHASE 3B: Company Logo & Job Title Row */}
                  <div className="flex items-center gap-[12px] min-w-0">
                    <CompanyLogo
                      src={job.company_logo_url}
                      name={job.company_name}
                      sizeClass="w-11 h-11"
                    />
                    <div className="min-w-0 flex-1">
                      <h3
                        className="font-serif font-bold text-[15.5px] text-slate-900 truncate mb-[2px]"
                        title={job.title}
                      >
                        {job.title}
                      </h3>
                      {deptOrCat && (
                        <p className="text-[11.5px] text-slate-500 truncate mb-0">
                          {deptOrCat}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* PHASE 4: Inline Metadata & Salary Bar */}
                  <div className="bg-slate-50/80 border border-slate-100 rounded-lg px-[12px] py-[8px] min-h-[54px] flex flex-wrap items-center justify-between gap-x-[10px] gap-y-[4px] text-[11px]">
                    <div className="text-slate-600 flex flex-wrap items-center gap-x-[5px] gap-y-[2px] min-w-0">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <MapPin className="w-3 h-3 text-teal-700 flex-shrink-0" />
                        {job.location}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span>{formatExperience(job.exp_min, job.exp_max)}</span>
                      <span className="text-slate-400">•</span>
                      <span>{job.employment_type || 'Full-time'}</span>
                      <span className="text-slate-400">•</span>
                      <span>{job.qualification || 'Any Graduate'}</span>
                    </div>

                    <span className="text-teal-700 font-semibold whitespace-nowrap ml-auto">
                      {salaryLabel ? `CTC: ${salaryLabel}` : 'CTC: Competitive'}
                    </span>
                  </div>

                  {/* PHASE 5A: 2-Line Description */}
                  <p className="line-clamp-2 text-xs text-slate-500 leading-relaxed min-h-[2rem] mb-0">
                    {cleanDesc ||
                      'Exciting role with growth opportunities. Click Details to inspect full role specifications and apply directly.'}
                  </p>

                  {/* PHASE 5B: Single Horizontal Skills Row */}
                  {visibleSkills.length > 0 && (
                    <div className="flex items-center gap-[6px] flex-nowrap overflow-hidden">
                      {visibleSkills.map((skill, idx) => (
                        <span
                          key={`${job.id}-skill-${idx}`}
                          className="text-[11px] px-[8px] py-[2px] rounded bg-slate-100 text-slate-700 font-medium whitespace-nowrap truncate max-w-[115px]"
                          title={skill.name}
                        >
                          {skill.name}
                        </span>
                      ))}
                      {extraSkillCount > 0 && (
                        <span className="text-[11px] px-[8px] py-[2px] rounded bg-slate-100 text-slate-500 font-semibold whitespace-nowrap flex-shrink-0">
                          +{extraSkillCount} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* PHASE 6: Footer (Posted Date + Separator + Action Buttons) */}
                  <div className="mt-auto space-y-[10px]">
                    <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span>{postedDateStr ? `Posted ${postedDateStr}` : 'Posted date N/A'}</span>
                    </div>

                    <div className="border-t border-slate-100 pt-[12px] flex items-center gap-[8px]">
                      <button
                        type="button"
                        onClick={() => setSelectedJob(job)}
                        className="px-[14px] py-[8px] rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition cursor-pointer flex-shrink-0"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenApply &&
                          onOpenApply(`${job.title} - ${job.company_name} (${job.job_code})`)
                        }
                        className="flex-1 py-[8px] px-[14px] rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 border-0 cursor-pointer"
                      >
                        <span>Apply Now</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          )}
          {showViewMore && (
            <div className="mt-[28px] text-center">
              <Link
                href="/jobs"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-md transition no-underline"
              >
                <span>View More Jobs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* Load More on Dedicated Jobs Page */}
          {hasMoreToLoad && (
            <div className="mt-[28px] text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 9)}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-white border border-slate-300 hover:border-teal-700 text-slate-800 font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer"
              >
                <span>Load More Jobs ({filteredJobs.length - visibleCount} remaining)</span>
              </button>
            </div>
          )}
        </>
      )}

      {/* Job Details Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-[16px]"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full relative shadow-2xl max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-[24px] pt-[22px] pb-[16px] bg-slate-50 border-b border-slate-200 relative">
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="absolute top-5 right-5 text-slate-500 hover:text-slate-800 cursor-pointer border-0 bg-transparent"
                aria-label="Close job details"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-[8px] flex-wrap pr-8">
                <span className="px-[10px] py-[3px] rounded bg-white text-slate-700 font-mono text-[10.5px] font-bold border border-slate-200">
                  {selectedJob.job_code}
                </span>
                <span className="px-[10px] py-[3px] rounded-full text-[10.5px] font-semibold bg-teal-50 text-teal-700">
                  {WORK_MODE_LABELS[selectedJob.work_mode] || 'On-site'}
                </span>
                <span className="px-[10px] py-[3px] rounded-full text-[10.5px] font-semibold bg-amber-50 text-amber-700">
                  {selectedJob.positions_required}{' '}
                  {selectedJob.positions_required === 1 ? 'Opening' : 'Openings'}
                </span>
              </div>

              <div className="flex items-center gap-[12px] pt-[12px] pr-6">
                <CompanyLogo
                  src={selectedJob.company_logo_url}
                  name={selectedJob.company_name}
                  sizeClass="w-12 h-12"
                />
                <div>
                  <h3 className="font-serif font-bold text-xl text-slate-900 mb-0">
                    {selectedJob.title}
                  </h3>
                  {(selectedJob.department || selectedJob.category) && (
                    <p className="text-xs font-bold text-teal-700 mt-[2px] mb-0">
                      {[selectedJob.department, selectedJob.category].filter(Boolean).join(' / ')}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-[24px] overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-[12px] bg-slate-50/80 border border-slate-100 rounded-2xl p-[14px] text-xs text-slate-700">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Location</div>
                  <div className="font-semibold">{selectedJob.location}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Experience</div>
                  <div className="font-semibold">
                    {formatExperience(selectedJob.exp_min, selectedJob.exp_max)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Type</div>
                  <div className="font-semibold">{selectedJob.employment_type || 'Full-time'}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Qualification</div>
                  <div className="font-semibold">{selectedJob.qualification || 'Any Graduate'}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Compensation</div>
                  <div className="font-semibold text-teal-700">
                    {formatSalary(
                      selectedJob.salary_min,
                      selectedJob.salary_max,
                      selectedJob.currency
                    ) || 'Competitive'}
                  </div>
                </div>
                {formatPostedDate(selectedJob.created_at) && (
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Posted On</div>
                    <div className="font-semibold flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-teal-700" />
                      {formatPostedDate(selectedJob.created_at)}
                    </div>
                  </div>
                )}
              </div>

              {stripHtml(selectedJob.description) && (
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-0">
                    Role Overview
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line mb-0">
                    {stripHtml(selectedJob.description)}
                  </p>
                </div>
              )}

              {stripHtml(selectedJob.responsibilities) && (
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-0">
                    Key Responsibilities
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line mb-0">
                    {stripHtml(selectedJob.responsibilities)}
                  </p>
                </div>
              )}

              {(selectedJob.skills || []).length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-0">
                    Required Skills
                  </h4>
                  <div className="flex flex-wrap gap-[6px]">
                    {selectedJob.skills.map((skill, idx) => (
                      <span
                        key={`modal-skill-${idx}`}
                        className="px-[10px] py-[4px] rounded text-[11px] font-semibold bg-slate-100 text-slate-700"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-[24px] py-[14px] bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-[10px]">
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="px-[16px] py-[9px] rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = `${selectedJob.title} - ${selectedJob.company_name} (${selectedJob.job_code})`;
                  setSelectedJob(null);
                  if (onOpenApply) onOpenApply(target);
                }}
                className="py-[9px] px-[20px] rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs transition inline-flex items-center gap-1.5 border-0 cursor-pointer"
              >
                <span>Apply for this Opening</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

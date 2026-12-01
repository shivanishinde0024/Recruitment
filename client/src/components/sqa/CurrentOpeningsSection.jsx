'use client';

import React, { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import {
  Briefcase,
  MapPin,
  Clock,
  GraduationCap,
  Search,
  Sparkles,
  Calendar,
  X,
  IndianRupee
} from 'lucide-react';

const WORK_MODE_STYLES = {
  onsite: 'bg-teal-50 text-teal-700 border-teal-200',
  hybrid: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  remote: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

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
  return 'Fresher / Entry';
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

export default function CurrentOpeningsSection({ onOpenApply }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('all');
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchOpenings = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/jobs/public?limit=50');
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
  }, []);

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
        (job.job_code || '').toLowerCase().includes(q) ||
        (job.department || '').toLowerCase().includes(q) ||
        (job.category || '').toLowerCase().includes(q) ||
        (job.location || '').toLowerCase().includes(q) ||
        skillText.includes(q)
      );
    });
  }, [jobs, searchQuery, workModeFilter]);

  return (
    <section
      id="current-opening"
      style={{ scrollMarginTop: '76px' }}
      className="py-[44px] border-b border-slate-200 max-w-7xl mx-auto px-[16px] sm:px-[24px] lg:px-[32px]"
    >
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-[36px] space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-teal">
          <Sparkles className="w-3.5 h-3.5" />
          Live Placement Desk
        </span>
        <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900">
          Current Opening
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium">
          Explore active verified opportunities managed by our corporate placement desk. Submit your profile to get matched directly with hiring teams.
        </p>
      </div>

      {/* Search & Work Mode Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-[12px] mb-[28px] bg-white border border-slate-200 rounded-2xl p-[14px] shadow-sm">
        <div className="relative flex-grow">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by role, skill, department, or city..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-[8px] text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-600 transition"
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
              className={`px-[12px] py-[6px] rounded-xl text-xs font-semibold transition cursor-pointer ${
                workModeFilter === mode.id
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Openings Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[20px]">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm animate-pulse overflow-hidden flex flex-col"
            >
              <div className="p-[18px] border-b border-slate-100 bg-slate-50/70 space-y-2.5">
                <div className="flex justify-between">
                  <div className="h-5 w-24 bg-slate-200 rounded-md" />
                  <div className="h-5 w-20 bg-slate-200 rounded-full" />
                </div>
                <div className="h-5 w-3/4 bg-slate-200 rounded-md" />
                <div className="h-3.5 w-1/2 bg-slate-100 rounded-md" />
              </div>
              <div className="p-[18px] space-y-3 flex-1">
                <div className="h-16 w-full bg-slate-100 rounded-xl" />
                <div className="h-10 w-full bg-slate-100 rounded-lg" />
              </div>
              <div className="px-[18px] py-[12px] border-t border-slate-100 bg-slate-50/70">
                <div className="h-9 w-full bg-slate-200 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-[32px] text-center shadow-sm">
          <p className="text-xs sm:text-sm text-slate-500 mb-0">{error}</p>
        </div>
      ) : filteredJobs.length === 0 ? (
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
                className="sqa-card-btn max-w-xs mx-auto bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
              >
                <span>Submit Your Profile</span>
                <span>→</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[20px]">
          {filteredJobs.map((job) => {
            const salaryLabel = formatSalary(job.salary_min, job.salary_max, job.currency);
            const modeClass = WORK_MODE_STYLES[job.work_mode] || WORK_MODE_STYLES.onsite;
            const modeLabel = WORK_MODE_LABELS[job.work_mode] || 'On-site';
            const cleanDesc = stripHtml(job.description);
            const visibleSkills = (job.skills || []).slice(0, 4);
            const extraSkillCount = Math.max(0, (job.skills || []).length - 4);

            return (
              <article
                key={job.id}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden hover:border-teal-500 hover:shadow-lg transition-all duration-200"
              >
                {/* 1. JOB HEADER SECTION */}
                <header className="px-[18px] pt-[16px] pb-[14px] bg-slate-50/70 border-b border-slate-100 space-y-[10px]">
                  <div className="flex items-center justify-between gap-[8px] flex-wrap">
                    <span className="px-[10px] py-[3px] rounded-md bg-white text-slate-700 font-mono text-[10.5px] font-bold border border-slate-200">
                      {job.job_code}
                    </span>
                    <div className="flex items-center gap-[6px]">
                      <span
                        className={`px-[10px] py-[3px] rounded-full text-[10.5px] font-bold border ${modeClass}`}
                      >
                        {modeLabel}
                      </span>
                      <span className="px-[10px] py-[3px] rounded-full text-[10.5px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        {job.positions_required}{' '}
                        {job.positions_required === 1 ? 'Opening' : 'Openings'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-[17px] text-slate-900 mb-[2px] leading-snug line-clamp-2">
                      {job.title}
                    </h3>
                    {(job.department || job.category) && (
                      <p className="text-[11.5px] font-semibold text-teal-700 mb-0 truncate">
                        {[job.department, job.category].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </div>
                </header>

                {/* 2. JOB BODY SECTION */}
                <div className="px-[18px] py-[16px] flex-1 flex flex-col gap-[12px]">
                  {/* Job Information Metadata Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[12px] gap-y-[8px] bg-slate-50/80 border border-slate-100 rounded-xl px-[12px] py-[10px] text-[11.5px] text-slate-700">
                    <div className="flex items-center gap-[6px] min-w-0" title={job.location}>
                      <MapPin className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                      <span className="truncate font-medium">{job.location}</span>
                    </div>
                    <div
                      className="flex items-center gap-[6px] min-w-0"
                      title={formatExperience(job.exp_min, job.exp_max)}
                    >
                      <Clock className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                      <span className="truncate font-medium">
                        {formatExperience(job.exp_min, job.exp_max)}
                      </span>
                    </div>
                    <div
                      className="flex items-center gap-[6px] min-w-0"
                      title={job.employment_type || 'Full-time'}
                    >
                      <Briefcase className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                      <span className="truncate font-medium">
                        {job.employment_type || 'Full-time'}
                      </span>
                    </div>
                    <div
                      className="flex items-center gap-[6px] min-w-0"
                      title={job.qualification || 'Any Graduate'}
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                      <span className="truncate font-medium">
                        {job.qualification || 'Any Graduate'}
                      </span>
                    </div>
                  </div>

                  {/* Salary Section */}
                  <div className="flex items-center">
                    {salaryLabel ? (
                      <div className="inline-flex items-center gap-[6px] px-[12px] py-[5px] rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11.5px] font-bold">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span>CTC: {salaryLabel}</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-[6px] px-[12px] py-[5px] rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11.5px] font-bold">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span>CTC: Competitive / As per Industry</span>
                      </div>
                    )}
                  </div>

                  {/* Job Description (2-3 lines consistent height) */}
                  <p className="text-[12px] text-slate-500 leading-[1.55] line-clamp-3 min-h-[3.7rem] mb-0">
                    {cleanDesc ||
                      'Exciting role with growth opportunities. Click Details to inspect full role specifications and apply directly.'}
                  </p>

                  {/* Required Skills */}
                  {visibleSkills.length > 0 && (
                    <div className="flex flex-wrap items-center gap-[6px] mt-auto pt-[2px]">
                      {visibleSkills.map((skill, idx) => (
                        <span
                          key={`${job.id}-skill-${idx}`}
                          className={`px-[8px] py-[3px] rounded-md text-[10.5px] font-semibold border ${
                            skill.is_mandatory
                              ? 'bg-teal-50 text-teal-800 border-teal-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {skill.name}
                        </span>
                      ))}
                      {extraSkillCount > 0 && (
                        <span className="px-[8px] py-[3px] rounded-md text-[10.5px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                          +{extraSkillCount} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* 3. CARD FOOTER / ACTION BUTTONS */}
                <footer className="px-[18px] py-[12px] bg-slate-50/70 border-t border-slate-100 flex items-center gap-[10px]">
                  <button
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="sqa-focus px-[14px] py-[9px] rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition cursor-pointer flex-shrink-0"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenApply && onOpenApply(`${job.title} (${job.job_code})`)}
                    className="sqa-card-btn sqa-focus flex-1 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                  >
                    <span>Apply Now</span>
                    <span className="font-bold">→</span>
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {/* Job Details Modal (Header / Body / Footer Flow — Strictly without Company Details) */}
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
                className="absolute top-5 right-5 text-slate-500 hover:text-slate-800 cursor-pointer"
                aria-label="Close job details"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-[8px] flex-wrap pr-8">
                <span className="px-[10px] py-[3px] rounded-md bg-white text-slate-700 font-mono text-[10.5px] font-bold border border-slate-200">
                  {selectedJob.job_code}
                </span>
                <span
                  className={`px-[10px] py-[3px] rounded-full text-[10.5px] font-bold border ${
                    WORK_MODE_STYLES[selectedJob.work_mode] || WORK_MODE_STYLES.onsite
                  }`}
                >
                  {WORK_MODE_LABELS[selectedJob.work_mode] || 'On-site'}
                </span>
                <span className="px-[10px] py-[3px] rounded-full text-[10.5px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  {selectedJob.positions_required}{' '}
                  {selectedJob.positions_required === 1 ? 'Opening' : 'Openings'}
                </span>
              </div>

              <h3 className="font-serif font-bold text-xl text-slate-900 pt-[8px] mb-0 pr-6">
                {selectedJob.title}
              </h3>
              {(selectedJob.department || selectedJob.category) && (
                <p className="text-xs font-semibold text-teal-700 mt-[2px] mb-0">
                  {[selectedJob.department, selectedJob.category].filter(Boolean).join(' • ')}
                </p>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-[24px] overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-[12px] bg-slate-50 border border-slate-200 rounded-2xl p-[14px] text-xs text-slate-700">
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
                  <div className="font-semibold text-emerald-700">
                    {formatSalary(
                      selectedJob.salary_min,
                      selectedJob.salary_max,
                      selectedJob.currency
                    ) || 'Competitive'}
                  </div>
                </div>
                {selectedJob.last_date && (
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Apply By</div>
                    <div className="font-semibold flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-teal-600" />
                      {new Date(selectedJob.last_date).toLocaleDateString()}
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
                        className={`px-[10px] py-[4px] rounded-lg text-[11px] font-semibold border ${
                          skill.is_mandatory
                            ? 'bg-teal-50 text-teal-800 border-teal-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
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
                className="sqa-focus px-[16px] py-[9px] rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = `${selectedJob.title} (${selectedJob.job_code})`;
                  setSelectedJob(null);
                  if (onOpenApply) onOpenApply(target);
                }}
                className="sqa-card-btn sqa-focus py-[9px] px-[20px] max-w-xs bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
              >
                <span>Apply for this Opening</span>
                <span className="font-bold">→</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

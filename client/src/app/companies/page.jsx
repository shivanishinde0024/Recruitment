'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import PublicLayout from '../../components/sqa/PublicLayout';
import api from '../../services/api';
import { Building2, Search, Briefcase, Globe, ArrowRight } from 'lucide-react';

export default function PublicCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const fetchAll = async () => {
      try {
        const res = await api.get('/companies/public?limit=100');
        if (active && res.data?.success) {
          setCompanies(res.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load companies:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchAll();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (c) =>
        (c.company_name || '').toLowerCase().includes(q) ||
        (c.industry || '').toLowerCase().includes(q) ||
        (c.company_type || '').toLowerCase().includes(q)
    );
  }, [companies, search]);

  return (
    <PublicLayout>
      <div className="py-10 space-y-8">
        {/* Full Approved Companies Directory */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div>
              <h2 className="text-lg font-serif font-bold text-slate-900 mb-0">
                Approved Hiring Partners ({filtered.length})
              </h2>
              <p className="text-xs text-slate-500 mb-0">
                Click any company to view its profile and active job openings.
              </p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company or industry..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 outline-none focus:border-teal-600"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-52 rounded-2xl bg-white border border-slate-200 animate-pulse"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700 mb-0">
                No matching approved companies found.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filtered.map((company) => (
                <Link
                  key={company.id}
                  href={`/companies/${company.id}`}
                  className="bg-white border border-slate-200 hover:border-teal-500 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4 no-underline group"
                >
                  <div className="flex flex-col items-center text-center gap-3">
                    <div className="w-20 h-20 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2 overflow-hidden">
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
                    <div>
                      <h3 className="font-serif font-bold text-base text-slate-900 group-hover:text-teal-700 transition mb-0.5">
                        {company.company_name}
                      </h3>
                      {company.industry && (
                        <p className="text-[11px] text-slate-500 mb-0">{company.industry}</p>
                      )}
                      {company.company_size && (
                        <p className="text-[10.5px] text-slate-400 mt-0.5 mb-0">
                          {company.company_size} employees
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                      <Briefcase className="w-3.5 h-3.5" />
                      {company.open_jobs_count || 0} Open
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 group-hover:text-teal-700 font-semibold">
                      {company.website ? <Globe className="w-3.5 h-3.5" /> : null}
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </PublicLayout>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import PublicLayout from '../../../components/sqa/PublicLayout';
import CurrentOpeningsSection from '../../../components/sqa/CurrentOpeningsSection';
import api from '../../../services/api';
import { Building2, Globe, MapPin, Users, Calendar, ArrowLeft } from 'lucide-react';

export default function PublicCompanyDetailPage() {
  const params = useParams();
  const companyId = params.id;
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const loadCompany = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/companies/public/${companyId}`);
        if (active && res.data?.success) {
          setCompany(res.data.data);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Company profile not found.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    if (companyId) loadCompany();
    return () => {
      active = false;
    };
  }, [companyId]);

  return (
    <PublicLayout>
      {({ onOpenApply }) => (
        <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            href="/companies"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-teal-700 no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Companies</span>
          </Link>

          {loading ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-8 animate-pulse h-48" />
          ) : error || !company ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
              <h1 className="text-xl font-serif font-bold text-slate-900 mb-0">
                {error || 'Company Not Found'}
              </h1>
              <Link
                href="/companies"
                className="inline-block px-5 py-2.5 rounded-xl bg-brand-teal text-white text-xs font-bold no-underline"
              >
                Browse Approved Companies
              </Link>
            </div>
          ) : (
            <>
              {/* Company Profile Header Card */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="w-24 h-24 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-3 overflow-hidden shrink-0">
                  {company.logo_url ? (
                    <img
                      src={company.logo_url}
                      alt={`${company.company_name} logo`}
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <Building2 className="w-10 h-10 text-teal-600" />
                  )}
                </div>

                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 mb-0">
                      {company.company_name}
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                      Verified Partner
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                    {company.industry && (
                      <span className="font-semibold text-teal-700">{company.industry}</span>
                    )}
                    {company.company_type && <span>{company.company_type}</span>}
                    {company.company_size && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {company.company_size} employees
                      </span>
                    )}
                    {company.registration_year && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Est. {company.registration_year}
                      </span>
                    )}
                    {company.address && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {company.address}
                      </span>
                    )}
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-teal-700 hover:underline no-underline font-semibold"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Website</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Company's Active Job Openings */}
              <CurrentOpeningsSection
                initialCompanyId={company.id}
                showFilters={true}
                showLoadMore={true}
                onOpenApply={onOpenApply}
              />
            </>
          )}
        </div>
      )}
    </PublicLayout>
  );
}

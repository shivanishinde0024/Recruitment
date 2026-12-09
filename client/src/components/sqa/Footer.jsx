'use client';

import React from 'react';
import Link from 'next/link';
import SqaMedallion from './SqaMedallion';
import { MapPin, Building2, Phone, Mail, Calendar, Shield, Clock, Globe } from 'lucide-react';

export default function Footer({
  contact = {},
  onOpenConsultation,
  onSwitchToBackend
}) {
  const rawOrgName = contact.org_name || 'Success Quest & Academy';
  const orgName = rawOrgName.replace(/Success Quest Recruitment(?:\s*&\s*Placement Portal)?/i, 'Success Quest & Academy');
  const address = contact.address || 'Mumbai-Pune Expressway, Ravet, Pune 412101';
  const phone = contact.phone || '+91 8956690129';
  const altPhone = contact.alt_phone || '+91 8552870414';
  const email = contact.email || 'successquestacademy@gmail.com';
  const workingHours = contact.working_hours || '';
  const websiteUrl = contact.website_url || '';

  return (
    <footer
      id="contact-us"
      style={{ scrollMarginTop: '76px' }}
      className="bg-slate-900 border-t border-slate-800 py-14 text-slate-300 text-xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-800">
          {/* Brand Info */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3.5">
              <div id="footer-logo-container">
                <SqaMedallion size="w-12 h-12" />
              </div>
              <div>
                <h4 className="text-lg font-serif font-black text-white mb-0">{orgName}</h4>
                <p className="text-[11px] text-brand-tealLight font-bold tracking-wider mt-0.5 mb-0">
                  YOUR CAREER LAUNCHPAD: LEARN, GROW, GET HIRED &amp; BUILD
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mb-0">
              Nurturing Young Minds • Guiding students, professionals, and hiring partners from day one to confirmed placement.
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-[11px]">
              <Link href="/" className="text-slate-300 hover:text-brand-tealLight no-underline">Home</Link>
              <Link href="/about" className="text-slate-300 hover:text-brand-tealLight no-underline">About Us</Link>
              <Link href="/jobs" className="text-slate-300 hover:text-brand-tealLight no-underline">Jobs</Link>
              <Link href="/companies" className="text-slate-300 hover:text-brand-tealLight no-underline">Companies</Link>
              <Link href="/courses" className="text-slate-300 hover:text-brand-tealLight no-underline">Courses</Link>
              <Link href="/startup-research" className="text-slate-300 hover:text-brand-tealLight no-underline">Start-up &amp; Market Research</Link>
              <Link href="/tools" className="text-slate-300 hover:text-brand-tealLight no-underline">Tools</Link>
              <Link href="/contact" className="text-slate-300 hover:text-brand-tealLight no-underline">Contact</Link>
            </div>
          </div>

          {/* Contact Us Details */}
          <div className="md:col-span-5 space-y-3">
            <h5 className="text-sm font-serif font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-0">
              <MapPin className="w-4 h-4 text-brand-tealLight" />
              <span>Contact Us</span>
            </h5>
            <div className="space-y-2.5 text-xs text-slate-300">
              <p className="flex items-start gap-2.5 mb-0">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{address}</span>
              </p>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-brand-tealLight shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block text-[11px] uppercase tracking-wider">Call</span>
                  <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-brand-tealLight transition block text-slate-300 no-underline">
                    {phone}
                  </a>
                  {altPhone && (
                    <a href={`tel:${altPhone.replace(/\s+/g, '')}`} className="hover:text-brand-tealLight transition block text-slate-300 no-underline">
                      {altPhone}
                    </a>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block text-[11px] uppercase tracking-wider">Email</span>
                  <a
                    href={`mailto:${email}`}
                    className="hover:text-brand-accent transition text-slate-300 no-underline"
                  >
                    {email}
                  </a>
                </div>
              </div>
              {workingHours && (
                <p className="flex items-center gap-2.5 mb-0 text-slate-400">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{workingHours}</span>
                </p>
              )}
              {websiteUrl && (
                <p className="flex items-center gap-2.5 mb-0">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-brand-tealLight no-underline truncate"
                  >
                    {websiteUrl}
                  </a>
                </p>
              )}
            </div>
          </div>

          {/* Quick System Controls */}
          <div className="md:col-span-3 space-y-3">
            <h5 className="text-sm font-serif font-bold text-white uppercase tracking-wider mb-0">Platform Actions</h5>
            <div className="flex flex-col gap-2.5 text-[11px]">
              {onOpenConsultation ? (
                <button
                  type="button"
                  onClick={() => onOpenConsultation('Admissions', 'General Inquiry')}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-brand-teal hover:brightness-110 text-white font-bold transition flex items-center justify-center gap-2 border-0 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Counseling Session</span>
                </button>
              ) : (
                <Link
                  href="/contact"
                  className="w-full py-2.5 px-3.5 rounded-xl bg-brand-teal hover:brightness-110 text-white font-bold transition flex items-center justify-center gap-2 no-underline"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Contact Placement Desk</span>
                </Link>
              )}
              <Link
                href="/register"
                className="w-full py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 transition flex items-center justify-center gap-2 font-bold no-underline"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Employer Registration</span>
              </Link>
              {onSwitchToBackend && (
                <button
                  type="button"
                  onClick={onSwitchToBackend}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition flex items-center justify-center gap-2 font-bold cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Counselor CRM Console</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
          <p className="mb-0">© {new Date().getFullYear()} {orgName}. All rights reserved.</p>
          <p className="mb-0">{address}</p>
        </div>
      </div>
    </footer>
  );
}

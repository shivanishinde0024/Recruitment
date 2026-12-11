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
  const rawOrgName = contact.org_name || 'Success Quest Academy';
  const orgName = rawOrgName.replace(/Success Quest Recruitment(?:\s*&\s*Placement Portal)?/i, 'Success Quest Academy');
  const address = contact.address || 'Mumbai-Pune Expressway, Ravet, Pune 412101';
  const phone = contact.phone || '+91 8956690129';
  const altPhone = contact.alt_phone || '+91 8552870414';
  const email = contact.email || 'successquestacademy@gmail.com';
  const workingHours = contact.working_hours || '';
  const websiteUrl = contact.website_url || '';

  const isValidHttpUrl = (val) => {
    const trimmed = typeof val === 'string' ? val.trim() : '';
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? trimmed : '';
    } catch {
      return '';
    }
  };

  const rawSocials = contact.social_links || {};
  const socialItems = [
    {
      key: 'linkedin',
      label: 'LinkedIn',
      url: isValidHttpUrl(rawSocials.linkedin),
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      )
    },
    {
      key: 'twitter',
      label: 'Twitter / X',
      url: isValidHttpUrl(rawSocials.twitter),
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    },
    {
      key: 'instagram',
      label: 'Instagram',
      url: isValidHttpUrl(rawSocials.instagram),
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      )
    },
    {
      key: 'facebook',
      label: 'Facebook',
      url: isValidHttpUrl(rawSocials.facebook),
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
        </svg>
      )
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      url: isValidHttpUrl(rawSocials.whatsapp),
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.188 8.188 0 0 1-1.26-4.38c.01-4.54 3.7-8.24 8.25-8.24m-3.53 4.77c-.19 0-.5.07-.76.35-.26.29-1 1-1 2.43 0 1.43 1.03 2.81 1.18 3 .14.19 2.02 3.19 4.94 4.34 2.44.96 2.94.77 3.47.72.53-.05 1.71-.7 1.95-1.37.24-.68.24-1.25.17-1.37-.07-.12-.26-.19-.55-.34-.29-.14-1.71-.84-1.97-.94-.26-.1-.46-.14-.65.15-.19.29-.75.94-.92 1.13-.17.19-.34.22-.63.07-.29-.14-1.22-.45-2.32-1.43-.86-.77-1.44-1.71-1.61-2-.17-.29-.02-.45.13-.59.13-.13.29-.34.43-.51.14-.17.19-.29.29-.48.1-.19.05-.36-.02-.5-.08-.15-.65-1.57-.89-2.15-.23-.56-.47-.48-.65-.49z" />
        </svg>
      )
    }
  ].filter((item) => Boolean(item.url));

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
            {socialItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1" aria-label="Social media links">
                {socialItems.map((item) => (
                  <a
                    key={item.key}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    title={item.label}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-brand-teal text-slate-300 hover:text-white border border-slate-700 hover:border-brand-teal flex items-center justify-center transition-all duration-200 no-underline"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            )}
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
          <a
            href="https://www.unitglo.com/site/"
            target="_blank"
            rel="noopener noreferrer"
            className="mb-0 text-slate-500 hover:text-brand-tealLight transition no-underline"
          >
            Developed by Unitglo Solutions Pvt. Ltd.
          </a>
        </div>
      </div>
    </footer>
  );
}

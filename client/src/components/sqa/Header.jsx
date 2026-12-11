'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SqaMedallion from './SqaMedallion';
import { Sparkles, Rocket, Menu, X, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Jobs', href: '/jobs' },
  { label: 'Companies', href: '/companies' },
  { label: 'Courses', href: '/courses' },
  { label: 'Tools', href: '/tools' },
  { label: 'Contact', href: '/contact' }
];

export default function Header({
  onOpenConsultation,
  onOpenWizard,
  onSwitchToFrontend
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Prevent background body scroll when mobile overlay menu is open & close on ESC
  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = '';
      return undefined;
    }
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const isNavActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        id="main-brand-header"
        className="bg-white/95 backdrop-blur-xl border-b border-slate-200 fixed top-0 left-0 right-0 z-50 transition-[top] duration-150 w-full"
      >
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand Logo & Motto */}
        <Link
          href="/"
          onClick={() => {
            if (onSwitchToFrontend) onSwitchToFrontend();
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2 sm:gap-3 group shrink-0 no-underline min-w-0"
        >
          <div id="header-logo-container" className="shrink-0 group-hover:scale-105 transition-transform">
            <SqaMedallion size="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11" />
          </div>
          <div className="shrink-0 min-w-0">
            <div className="flex items-center gap-1 sm:gap-1.5 whitespace-nowrap">
              <span className="text-sm sm:text-lg font-black font-serif tracking-tight text-slate-900 whitespace-nowrap">
                Success Quest
              </span>
              <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-brand-teal px-1 sm:px-1.5 py-0.5 rounded bg-brand-teal/20 border border-brand-teal/40">
                Academy
              </span>
            </div>
            <p className="text-[10px] tracking-wider text-slate-400 font-semibold uppercase whitespace-nowrap mb-0 hidden xl:block">
              Nurturing Young Minds • Your Career Launchpad
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-1 bg-slate-100/90 p-1 rounded-full border border-slate-200 text-xs xl:text-sm font-bold text-slate-700 shrink-0"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (onSwitchToFrontend) onSwitchToFrontend();
                }}
                className={`px-2.5 py-1.5 rounded-full whitespace-nowrap no-underline transition ${
                  active
                    ? 'bg-white text-brand-teal shadow-xs font-bold'
                    : 'text-slate-700 hover:bg-white hover:text-brand-teal hover:shadow-xs'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenWizard && (
            <button
              type="button"
              onClick={onOpenWizard}
              className="hidden 2xl:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Diagnostic</span>
            </button>
          )}
          {onOpenConsultation ? (
            <button
              type="button"
              onClick={() => onOpenConsultation('Comprehensive Advisory', 'Launchpad Admission')}
              className="hidden sm:flex px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-gradient-to-r from-brand-teal to-brand-accent hover:brightness-110 shadow-sm transition items-center gap-1 whitespace-nowrap cursor-pointer border-0"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Launch Career</span>
            </button>
          ) : (
            <Link
              href="/register"
              className="hidden sm:flex px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-gradient-to-r from-brand-teal to-brand-accent hover:brightness-110 shadow-sm transition items-center gap-1 whitespace-nowrap no-underline"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Register Company</span>
            </Link>
          )}

          {/* Portal Login / Dashboard Button */}
          {user ? (
            <div className="flex items-center bg-slate-900 text-white rounded-xl p-0.5 shadow transition border border-slate-800 shrink-0 text-xs">
              <Link
                href={`/${user.role || 'admin'}/dashboard`}
                className="px-2 sm:px-2.5 py-1.5 rounded-lg font-bold hover:bg-slate-800 transition flex items-center gap-1.5 no-underline text-white text-xs whitespace-nowrap"
                title={`Open ${user.role?.toUpperCase()} Dashboard (${user.name || 'User'})`}
              >
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse shrink-0"></span>
                <span className="capitalize hidden md:inline">{user.role || 'Admin'} Dashboard</span>
                <span className="capitalize md:hidden">Dashboard</span>
              </Link>
              <div className="h-4 w-px bg-slate-700 mx-0.5"></div>
              <button
                type="button"
                onClick={logout}
                className="px-1.5 sm:px-2 py-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition flex items-center border-0 bg-transparent cursor-pointer"
                title="Sign out of portal"
                aria-label="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="px-2.5 sm:px-3 py-1.5 rounded-xl font-bold bg-slate-900 hover:bg-slate-800 text-white shadow transition flex items-center gap-1.5 no-underline shrink-0 text-xs whitespace-nowrap"
              title="Corporate Staffing Portal"
            >
              <LogIn className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span className="hidden sm:inline">Portal Login</span>
              <span className="sm:hidden">Login</span>
            </Link>
          )}

          {/* Mobile & Tablet Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-1.5 sm:p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 shrink-0 border-0 bg-transparent cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Nav Dropdown */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-2 shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (onSwitchToFrontend) onSwitchToFrontend();
                    setMobileMenuOpen(false);
                  }}
                  className={`block px-3 py-2 rounded-lg text-xs no-underline transition ${
                    active
                      ? 'bg-teal-50 text-brand-teal font-bold'
                      : 'text-slate-700 font-semibold hover:bg-slate-50 hover:text-brand-teal'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Mobile CTA and Auth Controls */}
          <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
            {onOpenWizard && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWizard();
                }}
                className="w-full py-2 px-3 rounded-lg text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Career Diagnostic</span>
              </button>
            )}
            {onOpenConsultation && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenConsultation('Comprehensive Advisory', 'Launchpad Admission');
                }}
                className="w-full py-2 px-3 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-brand-teal to-brand-accent flex items-center justify-center gap-1.5 border-0 cursor-pointer"
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>Launch Career Consult</span>
              </button>
            )}

            {user ? (
              <div className="flex items-center justify-between py-1 px-1">
                <Link
                  href={`/${user.role || 'admin'}/dashboard`}
                  className="text-xs font-bold text-slate-900 flex items-center gap-1.5 no-underline"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                  <span className="capitalize">{user.role || 'Admin'} Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="text-xs text-rose-600 font-semibold border-0 bg-transparent cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="block text-center py-2 px-3 rounded-lg bg-slate-900 text-white text-xs font-bold no-underline"
                onClick={() => setMobileMenuOpen(false)}
              >
                Portal Login
              </Link>
            )}
          </div>
        </div>
      )}
      </header>
      <div className="h-16 shrink-0" aria-hidden="true" />
    </>
  );
}

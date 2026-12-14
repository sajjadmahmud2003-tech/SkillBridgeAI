'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  Sparkles,
  Briefcase,
  Compass,
  BookOpen,
  User,
  Building2,
  BarChart3,
  Menu,
  X,
  ChevronDown,
  Code2,
  FileText,
  LogOut,
  LogIn,
} from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, switchUserRole, authUserId, signOut } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const candidateLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: Briefcase },
    { href: '/jobs', label: 'Jobs', icon: Compass },
    { href: '/analyzer', label: 'Portfolio Analyzer', icon: Code2 },
    { href: '/advisor', label: 'Career Advisor', icon: Sparkles },
    { href: '/roadmap', label: 'Roadmap', icon: BookOpen },
    { href: '/docs', label: 'Docs', icon: FileText },
  ];

  const employerLinks = [
    { href: '/employer', label: 'ATS Pipeline', icon: Building2 },
    { href: '/jobs', label: 'Job Listings', icon: Compass },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/docs', label: 'Docs', icon: FileText },
  ];

  const links = currentUser.role === 'employer' ? employerLinks : candidateLinks;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Navigation */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
                <Code2 className="w-4 h-4 text-cyan-400" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900">
                SkillBridge<span className="text-blue-600"> AI</span>
              </span>
            </Link>

            <nav className="hidden lg:flex items-center space-x-1">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors text-xs font-medium text-slate-800"
                aria-expanded={accountMenuOpen}
              >
                <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold text-[11px]">
                  {currentUser.full_name[0] || 'U'}
                </div>
                <div className="text-left">
                  <div className="font-semibold text-slate-900 leading-tight max-w-[130px] truncate">
                    {currentUser.full_name}
                  </div>
                  <div className="text-[10px] text-slate-500 capitalize leading-tight">
                    {currentUser.role}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {accountMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50"
                  onMouseLeave={() => setAccountMenuOpen(false)}
                >
                  <Link
                    href="/profile"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    Profile &amp; Skills
                  </Link>

                  <Link
                    href="/docs"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    Architecture &amp; Docs
                  </Link>

                  {!authUserId && (
                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <div className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Workspace View
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          switchUserRole('candidate');
                          setAccountMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-1.5 text-xs flex items-center justify-between hover:bg-slate-50 ${
                          currentUser.role === 'candidate' ? 'text-blue-600 font-semibold' : 'text-slate-700'
                        }`}
                      >
                        <span>Candidate Workspace</span>
                        {currentUser.role === 'candidate' && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          switchUserRole('employer');
                          setAccountMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-1.5 text-xs flex items-center justify-between hover:bg-slate-50 ${
                          currentUser.role === 'employer' ? 'text-blue-600 font-semibold' : 'text-slate-700'
                        }`}
                      >
                        <span>Employer Workspace</span>
                        {currentUser.role === 'employer' && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                      </button>
                    </div>
                  )}

                  <div className="border-t border-slate-100 mt-1 pt-1">
                    {authUserId ? (
                      <button
                        type="button"
                        onClick={() => {
                          signOut();
                          setAccountMenuOpen(false);
                        }}
                        className="w-full text-left flex items-center gap-2 px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50 font-medium"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    ) : (
                      <Link
                        href="/auth"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 px-3.5 py-2 text-xs text-blue-600 hover:bg-blue-50 font-semibold"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        Sign In / Create Account
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/analyzer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              Analyze Repo
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/profile"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <User className="w-4 h-4 text-slate-400" />
            Profile &amp; Skills
          </Link>
          <div className="pt-3 border-t border-slate-100 mt-2 flex items-center justify-between px-3">
            <div>
              <div className="text-xs font-semibold text-slate-900">{currentUser.full_name}</div>
              <div className="text-[11px] text-slate-500 capitalize">{currentUser.role}</div>
            </div>
            {authUserId ? (
              <button
                type="button"
                onClick={() => {
                  signOut();
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-semibold text-rose-600"
              >
                Sign Out
              </button>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs font-semibold text-blue-600"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

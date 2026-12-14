'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import {
  LayoutDashboard,
  Compass,
  Code2,
  Sparkles,
  BookOpen,
  User,
  Building2,
  BarChart3,
  FileText,
  LogOut,
  LogIn,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';

const MARKETING_ROUTES = ['/', '/auth', '/docs'];

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Overview', subtitle: 'Skills, matches, and application activity' },
  '/jobs': { title: 'Job Marketplace', subtitle: 'Roles ranked by deterministic skill compatibility' },
  '/analyzer': { title: 'Portfolio Analyzer', subtitle: 'Verify engineering skills from GitHub repositories' },
  '/advisor': { title: 'Career Advisor', subtitle: 'Source-grounded transition and project guidance' },
  '/roadmap': { title: 'Learning Roadmap', subtitle: 'Target skill gaps and course progress' },
  '/profile': { title: 'Profile & Skills', subtitle: 'Manage your public profile and technical skills' },
  '/employer': { title: 'ATS Pipeline', subtitle: 'Manage job openings and review applicant dossiers' },
  '/analytics': { title: 'Analytics', subtitle: 'Pipeline conversion and skill demand metrics' },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { currentUser, switchUserRole, authUserId, signOut } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isMarketingRoute = MARKETING_ROUTES.includes(pathname);

  if (isMarketingRoute) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    );
  }

  const candidateNav = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/jobs', label: 'Job Marketplace', icon: Compass },
    { href: '/analyzer', label: 'Portfolio Analyzer', icon: Code2 },
    { href: '/advisor', label: 'Career Advisor', icon: Sparkles },
    { href: '/roadmap', label: 'Learning Roadmap', icon: BookOpen },
    { href: '/profile', label: 'Profile & Skills', icon: User },
  ];

  const employerNav = [
    { href: '/employer', label: 'ATS Pipeline', icon: Building2 },
    { href: '/jobs', label: 'Job Listings', icon: Compass },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/profile', label: 'Organization Profile', icon: User },
  ];

  const navItems = currentUser.role === 'employer' ? employerNav : candidateNav;
  const pageMeta = ROUTE_TITLES[pathname] || {
    title: 'Workspace',
    subtitle: 'SkillBridge AI',
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
            <Code2 className="w-4 h-4 text-cyan-400" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900">
            SkillBridge<span className="text-blue-600"> AI</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Role Switcher when unauthenticated */}
      {!authUserId && (
        <div className="px-4 pt-4">
          <div className="p-1 rounded-xl bg-slate-100 grid grid-cols-2 gap-1 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => switchUserRole('candidate')}
              className={`py-1.5 rounded-lg transition-colors ${
                currentUser.role === 'candidate'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Candidate
            </button>
            <button
              type="button"
              onClick={() => switchUserRole('employer')}
              className={`py-1.5 rounded-lg transition-colors ${
                currentUser.role === 'employer'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Employer
            </button>
          </div>
        </div>
      )}

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          {currentUser.role === 'employer' ? 'Recruitment' : 'Workspace'}
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                {item.label}
              </span>
              {isActive && <ChevronRight className="w-3.5 h-3.5 text-blue-500" />}
            </Link>
          );
        })}

        <div className="pt-5 px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Resources
        </div>
        <Link
          href="/docs"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
        >
          <FileText className="w-4 h-4 text-slate-400" />
          Architecture &amp; Docs
        </Link>
      </nav>

      {/* Account Footer */}
      <div className="p-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold text-xs shrink-0">
            {currentUser.full_name[0] || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-slate-900 truncate">
              {currentUser.full_name}
            </div>
            <div className="text-[11px] text-slate-500 capitalize truncate">
              {currentUser.role} Account
            </div>
          </div>
        </div>

        {authUserId ? (
          <button
            type="button"
            onClick={signOut}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        ) : (
          <Link
            href="/auth"
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In / Register
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 truncate">{pageMeta.title}</h2>
              <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/analyzer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Analyze Repository</span>
              <span className="sm:hidden">Analyze</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}

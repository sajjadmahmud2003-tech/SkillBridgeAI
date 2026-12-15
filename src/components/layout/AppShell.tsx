'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { CommandPalette } from '@/components/ui/CommandPalette';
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
  Search,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Lock,
  ShieldAlert,
} from 'lucide-react';

const MARKETING_ROUTES = ['/', '/auth', '/docs'];
const PROTECTED_ROUTES = ['/dashboard', '/profile', '/employer', '/analytics', '/roadmap'];
const EMPLOYER_ONLY_ROUTES = ['/employer', '/analytics'];
const CANDIDATE_ONLY_ROUTES = ['/dashboard', '/roadmap'];

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Overview', subtitle: 'Verified skills, matches, and activity' },
  '/jobs': { title: 'Job Marketplace', subtitle: 'Deterministic role compatibility ranking' },
  '/analyzer': { title: 'Portfolio Analyzer', subtitle: 'GitHub evidence extraction & verification' },
  '/advisor': { title: 'Career Advisor', subtitle: 'Grounded guidance from verified skills' },
  '/roadmap': { title: 'Learning Roadmap', subtitle: 'Skill gap milestones and timelines' },
  '/profile': { title: 'Profile & Skills', subtitle: 'Public evidence profile and credentials' },
  '/employer': { title: 'ATS Pipeline', subtitle: 'Candidate review and stage transitions' },
  '/analytics': { title: 'Analytics', subtitle: 'Pipeline funnel and skill demand telemetry' },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { currentUser, switchUserRole, authUserId, isDemoMode, isAuthLoading, signOut } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const isMarketingRoute = MARKETING_ROUTES.includes(pathname);

  if (isMarketingRoute) {
    return (
      <div className="min-h-screen flex flex-col bg-base text-ink-primary">
        <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
        <Navbar onOpenCommandPalette={() => setCommandOpen(true)} />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    );
  }

  const candidateGroups = [
    {
      group: 'Workspace',
      items: [
        { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
        { href: '/analyzer', label: 'Portfolio Analyzer', icon: Code2 },
        { href: '/jobs', label: 'Job Marketplace', icon: Compass },
      ],
    },
    {
      group: 'Intelligence',
      items: [
        { href: '/advisor', label: 'Career Advisor', icon: Sparkles },
        { href: '/roadmap', label: 'Learning Roadmap', icon: BookOpen },
        { href: '/profile', label: 'Profile & Skills', icon: User },
      ],
    },
  ];

  const employerGroups = [
    {
      group: 'Recruitment',
      items: [
        { href: '/employer', label: 'ATS Pipeline', icon: Building2 },
        { href: '/jobs', label: 'Job Listings', icon: Compass },
        { href: '/analytics', label: 'Analytics', icon: BarChart3 },
        { href: '/profile', label: 'Organization', icon: User },
      ],
    },
  ];

  const navGroups = currentUser.role === 'employer' ? employerGroups : candidateGroups;
  const mobileBottomItems =
    currentUser.role === 'employer'
      ? [
          { href: '/employer', label: 'ATS', icon: Building2 },
          { href: '/jobs', label: 'Jobs', icon: Compass },
          { href: '/analytics', label: 'Analytics', icon: BarChart3 },
          { href: '/profile', label: 'Profile', icon: User },
        ]
      : [
          { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
          { href: '/analyzer', label: 'Analyzer', icon: Code2 },
          { href: '/jobs', label: 'Jobs', icon: Compass },
          { href: '/advisor', label: 'Advisor', icon: Sparkles },
        ];

  const pageMeta = ROUTE_TITLES[pathname] || {
    title: 'Workspace',
    subtitle: 'SkillBridge AI',
  };

  const renderSidebar = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;
    return (
      <div className="flex flex-col h-full bg-surface border-r border-hairline">
        {/* Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-hairline">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-elevated border border-hairline flex items-center justify-center shrink-0">
              <Code2 className="w-4 h-4 text-accent-cyan" />
            </div>
            {!isCompact && (
              <span className="text-sm font-semibold tracking-tight text-ink-primary truncate">
                SkillBridge <span className="font-mono text-accent-cyan">AI</span>
              </span>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-elevated"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-elevated transition-colors"
              aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCompact ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Role Switcher (Demo Mode Only) */}
        {isDemoMode && !authUserId && !isCompact && (
          <div className="px-3 pt-4">
            <div className="p-1 rounded-xl bg-base border border-hairline grid grid-cols-2 gap-1 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => switchUserRole('candidate')}
                className={`py-1.5 rounded-lg transition-colors ${
                  currentUser.role === 'candidate'
                    ? 'bg-elevated text-ink-primary border border-hairline font-medium'
                    : 'text-ink-muted hover:text-ink-secondary'
                }`}
              >
                Candidate
              </button>
              <button
                type="button"
                onClick={() => switchUserRole('employer')}
                className={`py-1.5 rounded-lg transition-colors ${
                  currentUser.role === 'employer'
                    ? 'bg-elevated text-ink-primary border border-hairline font-medium'
                    : 'text-ink-muted hover:text-ink-secondary'
                }`}
              >
                Employer
              </button>
            </div>
          </div>
        )}

        {/* Grouped Navigation */}
        <nav className="flex-1 px-2.5 py-4 space-y-5 overflow-y-auto">
          {navGroups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              {!isCompact && (
                <div className="px-3 pb-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  {grp.group}
                </div>
              )}
              {grp.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    title={isCompact ? item.label : undefined}
                    className={`relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      isActive
                        ? 'text-ink-primary'
                        : 'text-ink-secondary hover:text-ink-primary hover:bg-elevated/60'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-pill"
                        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-elevated border border-hairline shadow-hairline"
                      />
                    )}
                    <Icon
                      className={`relative z-10 w-4 h-4 shrink-0 ${
                        isActive ? 'text-accent-cyan' : 'text-ink-muted'
                      }`}
                    />
                    {!isCompact && <span className="relative z-10 truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}

          <div className="space-y-1 pt-2 border-t border-hairline">
            {!isCompact && (
              <div className="px-3 pb-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Resources
              </div>
            )}
            <Link
              href="/docs"
              onClick={() => setSidebarOpen(false)}
              title={isCompact ? 'Architecture & Docs' : undefined}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-ink-secondary hover:text-ink-primary hover:bg-elevated/60 transition-colors"
            >
              <FileText className="w-4 h-4 text-ink-muted shrink-0" />
              {!isCompact && <span className="truncate">Architecture &amp; Docs</span>}
            </Link>
          </div>
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-hairline space-y-2.5 bg-base/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-elevated border border-hairline text-accent-cyan flex items-center justify-center font-mono font-semibold text-xs shrink-0">
              {currentUser.full_name[0] || 'U'}
            </div>
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-ink-primary truncate">
                  {authUserId || isDemoMode ? currentUser.full_name : 'Guest'}
                </div>
                <div className="font-mono text-[10px] text-ink-muted capitalize truncate">
                  {authUserId || isDemoMode ? currentUser.role : 'Not signed in'}
                </div>
              </div>
            )}
          </div>

          {!isCompact &&
            (authUserId ? (
              <button
                type="button"
                onClick={signOut}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink-secondary hover:text-ink-primary hover:bg-elevated transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            ) : (
              <Link
                href="/auth"
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink-primary hover:bg-elevated transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 text-accent-cyan" />
                Sign in
              </Link>
            ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-base text-ink-primary">
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-64 max-w-[82vw] h-full z-10">{renderSidebar(true)}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        <header className="sticky top-0 z-30 h-16 bg-base/80 backdrop-blur-xl border-b border-hairline px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-ink-secondary hover:bg-elevated"
              aria-label="Open navigation sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink-primary truncate tracking-tight">
                {pageMeta.title}
              </h2>
              <p className="text-[11px] text-ink-muted truncate hidden sm:block">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-hairline text-xs text-ink-muted hover:text-ink-primary transition-colors"
              aria-label="Open command palette"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
              <kbd className="font-mono text-[10px]">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-surface border border-hairline text-ink-secondary hover:text-ink-primary transition-colors"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>

            <Link
              href="/analyzer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white hover:brightness-110 transition-all shadow-[0_4px_16px_-4px_rgba(6,182,212,0.4)]"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Analyze repo</span>
              <span className="sm:hidden">Analyze</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 min-w-0">
          {!isDemoMode && isAuthLoading && PROTECTED_ROUTES.includes(pathname) ? (
            <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12 space-y-4">
              <div className="h-8 w-48 rounded-lg bg-elevated animate-pulse" />
              <div className="h-36 rounded-2xl bg-surface border border-hairline animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-28 rounded-2xl bg-surface border border-hairline animate-pulse" />
                <div className="h-28 rounded-2xl bg-surface border border-hairline animate-pulse" />
              </div>
            </div>
          ) : !isDemoMode && !authUserId && PROTECTED_ROUTES.includes(pathname) ? (
            <div className="max-w-lg mx-auto px-4 py-20">
              <div className="rounded-panel bg-surface border border-hairline p-8 text-center space-y-5 shadow-2xl">
                <div className="w-12 h-12 rounded-2xl bg-elevated border border-hairline flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5 text-accent-cyan" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-xl font-bold text-ink-primary tracking-tight">
                    Sign in to access {pageMeta.title}
                  </h1>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    Your workspace is private and scoped to your verified account. Sign in or create a Candidate or Employer account to continue.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3 pt-1">
                  <Link
                    href="/auth"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white text-sm font-medium hover:brightness-110 transition-all"
                  >
                    <LogIn className="w-4 h-4" />
                    Sign in / Register
                  </Link>
                  <Link
                    href="/analyzer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-elevated border border-hairline text-sm font-medium text-ink-primary hover:border-white/20 transition-colors"
                  >
                    Try Analyzer
                  </Link>
                </div>
              </div>
            </div>
          ) : !isDemoMode && authUserId && EMPLOYER_ONLY_ROUTES.includes(pathname) && currentUser.role !== 'employer' ? (
            <div className="max-w-lg mx-auto px-4 py-20">
              <div className="rounded-panel bg-surface border border-hairline p-8 text-center space-y-5 shadow-2xl">
                <div className="w-12 h-12 rounded-2xl bg-elevated border border-hairline flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-5 h-5 text-amber-400" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-xl font-bold text-ink-primary tracking-tight">
                    Employer Access Required
                  </h1>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    You are signed in as a Candidate. {pageMeta.title} is restricted to Employer accounts.
                  </p>
                </div>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-elevated border border-hairline text-sm font-medium text-ink-primary hover:border-white/20 transition-colors"
                >
                  Return to Candidate Dashboard
                </Link>
              </div>
            </div>
          ) : !isDemoMode && authUserId && CANDIDATE_ONLY_ROUTES.includes(pathname) && currentUser.role === 'employer' ? (
            <div className="max-w-lg mx-auto px-4 py-20">
              <div className="rounded-panel bg-surface border border-hairline p-8 text-center space-y-5 shadow-2xl">
                <div className="w-12 h-12 rounded-2xl bg-elevated border border-hairline flex items-center justify-center mx-auto">
                  <Building2 className="w-5 h-5 text-accent-cyan" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-xl font-bold text-ink-primary tracking-tight">
                    Candidate Workspace
                  </h1>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    You are signed in as an Employer. Manage your roles and applicants in the ATS Pipeline.
                  </p>
                </div>
                <Link
                  href="/employer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white text-sm font-medium hover:brightness-110 transition-all"
                >
                  Open ATS Pipeline
                </Link>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-surface/95 backdrop-blur-xl border-t border-hairline grid grid-cols-4"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                isActive ? 'text-accent-cyan' : 'text-ink-muted'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

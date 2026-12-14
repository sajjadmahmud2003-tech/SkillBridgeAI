'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Code2, Menu, X, LogOut, Sparkles } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, authUserId, signOut } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const marketingLinks = [
    { href: '/#features', label: 'Features' },
    { href: '/#how-it-works', label: 'How It Works' },
    { href: '/jobs', label: 'Marketplace' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/docs', label: 'Docs' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-lg border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#4361EE] via-[#7B2FF7] to-[#EC4899] flex items-center justify-center text-white shadow-[0_4px_12px_rgba(123,47,247,0.3)] group-hover:scale-105 transition-transform duration-200">
              <Code2 className="w-4.5 h-4.5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              SkillBridge{' '}
              <span className="bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] bg-clip-text text-transparent font-extrabold">
                AI
              </span>
            </span>
          </Link>

          {/* Desktop Center Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {marketingLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'text-[#4361EE] bg-[#4361EE]/10 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            {authUserId ? (
              <>
                <Link
                  href={currentUser.role === 'employer' ? '/employer' : '/dashboard'}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  {currentUser.full_name}
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth"
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-[#4361EE] hover:bg-[#4361EE]/5 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/analyzer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] hover:brightness-110 shadow-[0_4px_14px_rgba(67,97,238,0.28)] hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Analyze Repo
                </Link>
              </>
            )}
          </div>

          {/* Mobile Toggle */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {marketingLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-[#F8F7FF]"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-100 mt-2 flex flex-col gap-2">
            {authUserId ? (
              <button
                type="button"
                onClick={() => {
                  signOut();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 rounded-xl border border-slate-200 text-xs font-semibold text-rose-600"
              >
                Sign Out ({currentUser.full_name})
              </button>
            ) : (
              <>
                <Link
                  href="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  href="/analyzer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 rounded-xl bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white text-xs font-semibold"
                >
                  Analyze Repo
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { Code2, Menu, X, LogOut, Sun, Moon, Search } from 'lucide-react';

interface NavbarProps {
  onOpenCommandPalette?: () => void;
}

export function Navbar({ onOpenCommandPalette }: NavbarProps) {
  const pathname = usePathname();
  const { currentUser, authUserId, signOut } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const marketingLinks = [
    { href: '/#how-it-works', label: 'How it works' },
    { href: '/analyzer', label: 'Analyzer' },
    { href: '/jobs', label: 'Marketplace' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/docs', label: 'Docs' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-base/80 backdrop-blur-xl border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-elevated border border-hairline flex items-center justify-center shadow-hairline group-hover:border-accent-cyan/40 transition-colors">
              <Code2 className="w-4 h-4 text-accent-cyan" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-ink-primary">
              SkillBridge <span className="font-mono text-accent-cyan">AI</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-1">
            {marketingLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'text-ink-primary bg-elevated border border-hairline'
                      : 'text-ink-secondary hover:text-ink-primary hover:bg-elevated/60'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="hidden md:flex items-center gap-2">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface border border-hairline text-xs text-ink-muted hover:text-ink-primary hover:border-white/15 transition-colors"
                aria-label="Open command palette"
              >
                <Search className="w-3.5 h-3.5" />
                <kbd className="font-mono text-[10px]">⌘K</kbd>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-surface border border-hairline text-ink-secondary hover:text-ink-primary transition-colors"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {authUserId ? (
              <>
                <Link
                  href={currentUser.role === 'employer' ? '/employer' : '/dashboard'}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-ink-primary bg-elevated border border-hairline hover:border-white/15 transition-colors"
                >
                  {currentUser.full_name}
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-hairline text-ink-secondary hover:text-ink-primary hover:bg-elevated transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth"
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink-primary transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/analyzer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium text-white bg-gradient-to-r from-[#6366F1] to-[#06B6D4] hover:brightness-110 transition-all shadow-[0_4px_16px_-4px_rgba(6,182,212,0.45)]"
                >
                  Analyze repo
                </Link>
              </>
            )}
          </div>

          {/* Mobile Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-surface border border-hairline text-ink-secondary"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-ink-secondary hover:bg-elevated"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-hairline bg-surface px-4 pt-2 pb-4 space-y-1">
          {marketingLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-ink-secondary hover:text-ink-primary hover:bg-elevated"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-hairline mt-2 flex flex-col gap-2">
            {authUserId ? (
              <button
                type="button"
                onClick={() => {
                  signOut();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 rounded-lg border border-hairline text-xs font-medium text-rose-400"
              >
                Sign out ({currentUser.full_name})
              </button>
            ) : (
              <>
                <Link
                  href="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 rounded-lg border border-hairline text-xs font-medium text-ink-primary"
                >
                  Sign in
                </Link>
                <Link
                  href="/analyzer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 rounded-lg bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white text-xs font-medium"
                >
                  Analyze repo
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import * as Dialog from '@radix-ui/react-dialog';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import {
  Search,
  LayoutDashboard,
  Code2,
  Compass,
  Sparkles,
  BookOpen,
  User,
  Building2,
  BarChart3,
  FileText,
  Sun,
  Moon,
  ArrowLeftRight,
} from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const { currentUser, switchUserRole, authUserId } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [search, setSearch] = useState('');

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || e.key === '/') {
        if (
          document.activeElement?.tagName === 'INPUT' ||
          document.activeElement?.tagName === 'TEXTAREA'
        ) {
          return;
        }
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  const navigate = (href: string) => {
    onOpenChange(false);
    setSearch('');
    router.push(href);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-[18%] z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-panel bg-surface border border-hairline shadow-2xl overflow-hidden focus:outline-none">
          <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
          <Command className="w-full" label="Global Command Menu">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-hairline">
              <Search className="w-4 h-4 text-ink-muted shrink-0" />
              <Command.Input
                value={search}
                onValueChange={setSearch}
                placeholder="Type a command or jump to a page..."
                className="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-elevated border border-hairline text-ink-muted">
                ESC
              </kbd>
            </div>

            <Command.List className="max-h-80 overflow-y-auto p-2 space-y-2">
              <Command.Empty className="py-8 text-center text-xs text-ink-muted">
                No matching commands found.
              </Command.Empty>

              <Command.Group
                heading="Navigation"
                className="text-[10px] font-mono uppercase tracking-wider text-ink-muted px-2 py-1"
              >
                {[
                  { href: '/analyzer', label: 'Portfolio Analyzer', icon: Code2 },
                  { href: '/dashboard', label: 'Overview Dashboard', icon: LayoutDashboard },
                  { href: '/jobs', label: 'Job Marketplace', icon: Compass },
                  { href: '/advisor', label: 'Career Advisor', icon: Sparkles },
                  { href: '/roadmap', label: 'Learning Roadmap', icon: BookOpen },
                  { href: '/profile', label: 'Profile & Skills', icon: User },
                  { href: '/employer', label: 'Employer ATS', icon: Building2 },
                  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
                  { href: '/docs', label: 'Architecture & Docs', icon: FileText },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Command.Item
                      key={item.href}
                      value={item.label}
                      onSelect={() => navigate(item.href)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink-secondary aria-selected:bg-elevated aria-selected:text-ink-primary cursor-pointer transition-colors"
                    >
                      <Icon className="w-4 h-4 text-accent-cyan" />
                      <span>{item.label}</span>
                    </Command.Item>
                  );
                })}
              </Command.Group>

              <Command.Group
                heading="Workspace Actions"
                className="text-[10px] font-mono uppercase tracking-wider text-ink-muted px-2 py-1"
              >
                <Command.Item
                  value="Toggle Dark / Light Theme"
                  onSelect={() => {
                    toggleTheme();
                    onOpenChange(false);
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink-secondary aria-selected:bg-elevated aria-selected:text-ink-primary cursor-pointer transition-colors"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4 text-accent-cyan" />
                  ) : (
                    <Moon className="w-4 h-4 text-accent-indigo" />
                  )}
                  <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Theme</span>
                </Command.Item>

                {!authUserId && (
                  <Command.Item
                    value="Switch Candidate / Employer Role"
                    onSelect={() => {
                      switchUserRole(currentUser.role === 'candidate' ? 'employer' : 'candidate');
                      onOpenChange(false);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink-secondary aria-selected:bg-elevated aria-selected:text-ink-primary cursor-pointer transition-colors"
                  >
                    <ArrowLeftRight className="w-4 h-4 text-accent-indigo" />
                    <span>
                      Switch to {currentUser.role === 'candidate' ? 'Employer' : 'Candidate'} View
                    </span>
                  </Command.Item>
                )}
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

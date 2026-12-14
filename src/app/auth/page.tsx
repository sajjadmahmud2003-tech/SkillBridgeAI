'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { User, Building2, CheckCircle2, AlertCircle, Code2, KeyRound } from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const { setCurrentUser, supabaseTablesReady, authUserId, signOut, refreshFromSupabase } =
    useApp();
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [selectedRole, setSelectedRole] = useState<'candidate' | 'employer'>('candidate');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const supabaseLive = isSupabaseConfigured();

  useEffect(() => {
    setErrorMsg(null);
    setMessage(null);
  }, [authMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setMessage(null);

    const supabase = supabaseLive ? createClient() : null;
    if (!supabase) {
      setErrorMsg('Authentication service is not configured.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (authMode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/auth` : undefined,
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        setMessage('Password reset instructions sent to your email.');
        return;
      }

      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name || email.split('@')[0], role: selectedRole },
          },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        if (data.user && data.session) {
          const profilePayload = {
            id: data.user.id,
            role: selectedRole,
            full_name: name || email.split('@')[0],
            headline: selectedRole === 'candidate' ? 'Software Engineer' : 'Technical Recruiter',
            target_roles: selectedRole === 'candidate' ? ['AI Engineer'] : [],
            experience_years: 2,
          };
          if (supabaseTablesReady) {
            await supabase.from('profiles').upsert(profilePayload);
          }
          setCurrentUser({ ...profilePayload, created_at: new Date().toISOString() });
          await refreshFromSupabase();
          setMessage(`Welcome, ${profilePayload.full_name}. Redirecting...`);
          setTimeout(() => {
            router.push(selectedRole === 'employer' ? '/employer' : '/dashboard');
          }, 700);
        } else {
          setMessage('Account created. Check your inbox to confirm your email address.');
        }
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErrorMsg(error.message);
        return;
      }

      let targetRole = 'candidate';
      if (data.user && supabaseTablesReady) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle();
        if (prof) {
          setCurrentUser(prof);
          targetRole = prof.role;
        }
      }
      await refreshFromSupabase();
      setMessage('Signed in. Redirecting...');
      setTimeout(() => {
        router.push(targetRole === 'employer' ? '/employer' : '/dashboard');
      }, 700);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-128px)] grid grid-cols-1 lg:grid-cols-2">
      {/* Left Form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <div className="w-9 h-9 rounded-lg bg-elevated border border-hairline flex items-center justify-center">
              <Code2 className="w-4 h-4 text-accent-cyan" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
              {authMode === 'signin'
                ? 'Sign in to SkillBridge AI'
                : authMode === 'signup'
                ? 'Create your account'
                : 'Reset password'}
            </h1>
            <p className="text-xs text-ink-secondary">
              Skills you can prove, not just claim.
            </p>
          </div>

          <div className="rounded-panel bg-surface border border-hairline p-6 space-y-5">
            {authMode !== 'reset' && (
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-base border border-hairline font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setAuthMode('signin')}
                  className={`py-2 rounded-lg transition-colors ${
                    authMode === 'signin'
                      ? 'bg-elevated text-ink-primary border border-hairline font-medium'
                      : 'text-ink-muted hover:text-ink-secondary'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`py-2 rounded-lg transition-colors ${
                    authMode === 'signup'
                      ? 'bg-elevated text-ink-primary border border-hairline font-medium'
                      : 'text-ink-muted hover:text-ink-secondary'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            {authMode === 'signup' && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole('candidate')}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    selectedRole === 'candidate'
                      ? 'border-accent-cyan/50 bg-cyan-500/10 text-ink-primary'
                      : 'border-hairline bg-base text-ink-secondary'
                  }`}
                >
                  <User className="w-4 h-4 mb-1 text-accent-cyan" />
                  <div className="text-xs font-semibold">Candidate</div>
                  <div className="text-[11px] text-ink-muted">Portfolio &amp; roles</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('employer')}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    selectedRole === 'employer'
                      ? 'border-accent-indigo/50 bg-indigo-500/10 text-ink-primary'
                      : 'border-hairline bg-base text-ink-secondary'
                  }`}
                >
                  <Building2 className="w-4 h-4 mb-1 text-accent-indigo" />
                  <div className="text-xs font-semibold">Employer</div>
                  <div className="text-[11px] text-ink-muted">Hiring &amp; ATS</div>
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {authMode === 'signup' && (
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Taylor"
                    className="w-full px-3 py-2.5 rounded-xl bg-base border border-hairline text-sm text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3 py-2.5 rounded-xl bg-base border border-hairline text-sm text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                  required
                />
              </div>

              {authMode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      Password
                    </label>
                    {authMode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => setAuthMode('reset')}
                        className="text-[11px] text-accent-cyan hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2.5 rounded-xl bg-base border border-hairline text-sm text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                    minLength={6}
                    required
                  />
                </div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting
                  ? 'Authenticating...'
                  : authMode === 'signin'
                  ? 'Sign In'
                  : authMode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
              </Button>

              {authMode === 'reset' && (
                <button
                  type="button"
                  onClick={() => setAuthMode('signin')}
                  className="w-full py-1.5 text-xs text-ink-secondary hover:text-ink-primary flex items-center justify-center gap-1"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Back to Sign In
                </button>
              )}
            </form>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {message && (
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-accent-cyan text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            <div className="pt-3 border-t border-hairline flex items-center justify-between font-mono text-[11px] text-ink-muted">
              <span>Supabase Auth</span>
              <span className={supabaseLive ? 'text-accent-cyan' : 'text-amber-400'}>
                {supabaseLive ? '● Connected' : '○ Offline'}
              </span>
            </div>
            {authUserId && (
              <div className="flex items-center justify-between font-mono text-[11px] text-ink-secondary">
                <span>UID: {authUserId.slice(0, 8)}</span>
                <button type="button" onClick={signOut} className="text-rose-400 hover:underline">
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Abstract Branded Blueprint Panel */}
      <div className="hidden lg:flex relative bg-surface border-l border-hairline items-center justify-center p-12 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"
        />
        <div className="relative z-10 max-w-md space-y-6">
          <svg viewBox="0 0 360 180" className="w-full h-44" aria-hidden="true">
            <defs>
              <linearGradient id="auth-art" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366F1" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>
            </defs>
            <rect
              x="16"
              y="20"
              width="328"
              height="140"
              rx="16"
              fill="var(--bg-elevated)"
              stroke="var(--border-hairline)"
            />
            <path
              d="M 52 92 L 130 92 L 180 56 L 245 56 L 308 92"
              fill="none"
              stroke="url(#auth-art)"
              strokeWidth="2"
            />
            <circle cx="52" cy="92" r="7" fill="#6366F1" />
            <circle cx="180" cy="56" r="7" fill="#06B6D4" />
            <circle cx="308" cy="92" r="7" fill="#06B6D4" />
          </svg>
          <div className="space-y-2">
            <div className="font-mono text-[11px] uppercase tracking-wider text-accent-cyan">
              Precision &amp; Proof
            </div>
            <h2 className="text-xl font-bold text-ink-primary tracking-tight">
              Verifiable repository evidence, deterministic hiring.
            </h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Every candidate competency is backed by real GitHub code citations and scored without black-box bias.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

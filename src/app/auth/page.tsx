'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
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
      setErrorMsg('Authentication service is not configured. Please check environment settings.');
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
        setMessage('Password reset instructions have been sent to your email address.');
        return;
      }

      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name || email.split('@')[0],
              role: selectedRole,
            },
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

          setCurrentUser({
            ...profilePayload,
            created_at: new Date().toISOString(),
          });
          await refreshFromSupabase();
          setMessage(`Welcome, ${profilePayload.full_name}. Redirecting to your workspace...`);
          setTimeout(() => {
            router.push(selectedRole === 'employer' ? '/employer' : '/dashboard');
          }, 800);
        } else {
          setMessage(
            'Account created. Please check your inbox to verify your email address before signing in.'
          );
        }
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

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
      setMessage('Signed in successfully. Redirecting...');
      setTimeout(() => {
        router.push(targetRole === 'employer' ? '/employer' : '/dashboard');
      }, 800);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication request failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden py-16 px-4">
      <div className="pointer-events-none absolute -top-24 left-1/4 w-72 h-72 rounded-full bg-[#4361EE]/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-[#7B2FF7]/15 blur-3xl" />

      <div className="max-w-md mx-auto space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4361EE] via-[#7B2FF7] to-[#EC4899] text-white flex items-center justify-center mx-auto shadow-[0_6px_18px_rgba(123,47,247,0.3)]">
            <Code2 className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            {authMode === 'signin'
              ? 'Sign in to SkillBridge AI'
              : authMode === 'signup'
              ? 'Create your account'
              : 'Reset your password'}
          </h1>
          <p className="text-xs text-slate-500">
            Access candidate portfolio verification or employer recruitment workflows
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#4361EE]/15 shadow-[0_8px_30px_rgba(67,97,238,0.08)] space-y-6">
          {authMode !== 'reset' && (
            <div className="flex rounded-xl bg-[#F8F7FF] p-1 text-xs font-semibold text-slate-600 border border-slate-200/70">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  authMode === 'signin'
                    ? 'bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white shadow-sm'
                    : 'hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  authMode === 'signup'
                    ? 'bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white shadow-sm'
                    : 'hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {authMode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole('candidate')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedRole === 'candidate'
                      ? 'border-[#4361EE] bg-[#4361EE]/5 text-[#4361EE]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <User className="w-4 h-4 mb-1 text-[#4361EE]" />
                  <div className="text-xs font-bold">Candidate</div>
                  <div className="text-[11px] text-slate-500">Portfolio &amp; roles</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('employer')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedRole === 'employer'
                      ? 'border-[#7B2FF7] bg-[#7B2FF7]/5 text-[#5B21B6]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Building2 className="w-4 h-4 mb-1 text-[#7B2FF7]" />
                  <div className="text-xs font-bold">Employer</div>
                  <div className="text-[11px] text-slate-500">Hiring &amp; ATS</div>
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Taylor"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#4361EE]/40 focus:border-[#4361EE]"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#4361EE]/40 focus:border-[#4361EE]"
                required
              />
            </div>

            {authMode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">Password</label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => setAuthMode('reset')}
                      className="text-xs text-[#4361EE] hover:text-[#7B2FF7] hover:underline font-medium"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#4361EE]/40 focus:border-[#4361EE]"
                  minLength={6}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white font-semibold text-sm hover:brightness-110 shadow-[0_4px_14px_rgba(67,97,238,0.28)] disabled:opacity-50 transition-all"
            >
              {isSubmitting
                ? 'Processing...'
                : authMode === 'signin'
                ? 'Sign In'
                : authMode === 'signup'
                ? 'Create Account'
                : 'Send Reset Link'}
            </button>

            {authMode === 'reset' && (
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className="w-full py-2 text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            )}
          </form>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {message && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
            <div className="flex items-center justify-between">
              <span>Authentication Service</span>
              <span
                className={`font-semibold ${supabaseLive ? 'text-emerald-600' : 'text-amber-600'}`}
              >
                {supabaseLive ? 'Connected' : 'Not Configured'}
              </span>
            </div>
            {authUserId && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-600">
                  Active session ({authUserId.slice(0, 8)})
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="text-rose-600 hover:underline font-semibold"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

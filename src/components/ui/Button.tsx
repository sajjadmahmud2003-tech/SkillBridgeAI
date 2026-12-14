import React from 'react';
import { clsx } from 'clsx';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'gradient' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      'bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white border border-white/10 shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_8px_24px_-6px_rgba(6,182,212,0.4)] hover:brightness-110 hover:-translate-y-0.5',
    gradient:
      'bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white border border-white/10 shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_8px_24px_-6px_rgba(6,182,212,0.4)] hover:brightness-110 hover:-translate-y-0.5',
    secondary:
      'bg-elevated text-ink-primary border border-hairline hover:border-white/20 shadow-hairline hover:-translate-y-0.5',
    outline:
      'bg-transparent text-ink-primary border border-hairline hover:bg-elevated hover:border-accent-cyan/40',
    ghost:
      'bg-transparent text-ink-secondary hover:text-ink-primary hover:bg-elevated border border-transparent',
    danger:
      'bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-xs rounded-xl',
    lg: 'px-5 py-3 text-sm rounded-xl',
  };

  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-medium tracking-tight transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/60 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

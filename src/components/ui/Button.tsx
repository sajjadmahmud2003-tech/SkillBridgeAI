import React from 'react';
import { clsx } from 'clsx';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'gradient' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  className,
  variant = 'gradient',
  size = 'md',
  children,
  ...props
}: ButtonProps) {
  const variants = {
    gradient:
      'bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white hover:brightness-110 border border-transparent shadow-[0_4px_14px_rgba(67,97,238,0.28)] hover:-translate-y-0.5',
    primary:
      'bg-[#4361EE] text-white hover:bg-[#3651D4] border border-transparent shadow-sm hover:-translate-y-0.5',
    secondary:
      'bg-slate-900 text-white hover:bg-slate-800 border border-transparent shadow-sm hover:-translate-y-0.5',
    outline:
      'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 shadow-sm hover:border-[#4361EE]/40',
    ghost:
      'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent',
    danger:
      'bg-rose-600 text-white hover:bg-rose-700 border border-transparent shadow-sm',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-xs rounded-xl',
    lg: 'px-6 py-3 text-sm rounded-xl',
  };

  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4361EE]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0',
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

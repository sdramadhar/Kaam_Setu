/**
 * Kaam Setu Design System — Reusable Production UI Components
 * Follows WCAG AAA accessible contrast, mobile-first responsive layout, and portal branding tokens.
 */
import React from 'react';
import { LucideIcon, Loader2 } from 'lucide-react';

/* =========================================================================
   1. BUTTONS & ICON BUTTONS
   ========================================================================= */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'customer';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5',
  };

  const variantClasses = {
    primary:
      'bg-emerald-800 text-white hover:bg-emerald-900 focus:ring-emerald-600 shadow-sm hover:shadow',
    secondary:
      'bg-emerald-100 text-emerald-950 hover:bg-emerald-200 focus:ring-emerald-700',
    outline:
      'border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 focus:ring-emerald-600 shadow-sm',
    ghost: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:ring-slate-400',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm',
    customer: 'bg-blue-700 text-white hover:bg-blue-800 focus:ring-blue-600 shadow-sm',
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        LeftIcon && <LeftIcon className="w-4 h-4 shrink-0" />
      )}
      <span>{children}</span>
      {!isLoading && RightIcon && <RightIcon className="w-4 h-4 shrink-0" />}
    </button>
  );
};

export const IconButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    icon: LucideIcon;
    label: string;
    variant?: 'ghost' | 'outline' | 'filled';
    size?: 'sm' | 'md' | 'lg';
  }
> = ({ icon: Icon, label, variant = 'ghost', size = 'md', className = '', ...props }) => {
  const sizeClasses = {
    sm: 'p-1.5 rounded-lg',
    md: 'p-2 rounded-xl',
    lg: 'p-2.5 rounded-xl',
  };
  const variantClasses = {
    ghost: 'text-slate-500 hover:text-slate-900 hover:bg-slate-100',
    outline: 'border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 shadow-sm',
    filled: 'bg-slate-900 text-white hover:bg-slate-800',
  };

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
};

/* =========================================================================
   2. FORM INPUTS & OTP CONTROLS
   ========================================================================= */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: LucideIcon;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon: LeftIcon, rightElement, className = '', id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-bold text-slate-700">
            {label}
          </label>
        )}
        <div className="relative rounded-xl shadow-sm">
          {LeftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <LeftIcon className="w-4 h-4" />
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`block w-full text-sm rounded-xl border transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed ${
              LeftIcon ? 'pl-9' : 'pl-3.5'
            } ${rightElement ? 'pr-10' : 'pr-3.5'} py-2.5 ${
              error
                ? 'border-red-300 text-red-900 focus:ring-red-500 focus:border-red-500 bg-red-50/20'
                : 'border-slate-300 text-slate-900 focus:ring-emerald-600 focus:border-emerald-600 bg-white'
            } ${className}`}
            {...props}
          />
          {rightElement && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              {rightElement}
            </div>
          )}
        </div>
        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
        {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

/* =========================================================================
   3. STATUS BADGES & SKILL CHIPS
   ========================================================================= */
export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'emerald';
  size?: 'sm' | 'md';
  icon?: LucideIcon;
  className?: string;
}> = ({ children, variant = 'neutral', size = 'sm', icon: Icon, className = '' }) => {
  const variantClasses = {
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    error: 'bg-red-50 text-red-800 border-red-200',
    info: 'bg-blue-50 text-blue-800 border-blue-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    emerald: 'bg-emerald-800 text-white border-transparent',
  };

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-md border ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
    >
      {Icon && <Icon className="w-3 h-3 shrink-0" />}
      <span>{children}</span>
    </span>
  );
};

export const SkillChip: React.FC<{
  label: string;
  selected?: boolean;
  onClick?: () => void;
  icon?: LucideIcon;
  count?: number;
}> = ({ label, selected = false, onClick, icon: Icon, count }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border select-none ${
        selected
          ? 'bg-emerald-800 text-white border-emerald-800 shadow-sm'
          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
      }`}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`px-1.5 py-0.2 rounded-full text-[10px] ${
            selected ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
};

/* =========================================================================
   4. CARDS & CONTAINERS
   ========================================================================= */
export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}> = ({ children, className = '', onClick, hoverable = false }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-slate-200 shadow-sm p-5 transition-all ${
        hoverable ? 'hover:shadow-md hover:border-slate-300 cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

/* =========================================================================
   5. EMPTY & ERROR STATES
   ========================================================================= */
export const EmptyState: React.FC<{
  icon: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}> = ({ icon: Icon, title, description, actionText, onAction, className = '' }) => {
  return (
    <div
      className={`rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center max-w-lg mx-auto my-6 ${className}`}
    >
      <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionText}
          </Button>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   6. RESPONSIVE PORTAL HEADER
   ========================================================================= */
export const PortalHeader: React.FC<{
  portal: 'WORKER' | 'CUSTOMER' | 'ADMIN' | 'PUBLIC';
  title: string;
  subtitle?: string;
  userFullName?: string;
  onLogout?: () => void;
  actions?: React.ReactNode;
}> = ({ portal, title, subtitle, userFullName, onLogout, actions }) => {
  const brandConfigs = {
    WORKER: {
      tag: 'KS',
      bgClass: 'bg-emerald-800',
      badge: 'Worker Portal • 0% Commission',
      borderClass: 'border-emerald-200',
    },
    CUSTOMER: {
      tag: 'KS',
      bgClass: 'bg-blue-800',
      badge: 'Employer Command Center',
      borderClass: 'border-blue-200',
    },
    ADMIN: {
      tag: 'KS',
      bgClass: 'bg-slate-900',
      badge: 'Superadmin Command Center',
      borderClass: 'border-slate-700',
    },
    PUBLIC: {
      tag: 'KS',
      bgClass: 'bg-emerald-800',
      badge: 'Hyperlocal Employment Ecosystem',
      borderClass: 'border-slate-200',
    },
  };

  const config = brandConfigs[portal];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-xl ${config.bgClass} text-white font-black text-sm flex items-center justify-center shadow-xs shrink-0`}
        >
          {config.tag}
        </div>
        <div>
          <h1 className="text-sm font-bold text-slate-900 leading-tight">
            {userFullName || title}
          </h1>
          <p className="text-[11px] text-slate-500 font-medium">{subtitle || config.badge}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {actions}
        {onLogout && (
          <Button variant="ghost" size="sm" onClick={onLogout}>
            Exit
          </Button>
        )}
      </div>
    </header>
  );
};

/* =========================================================================
   7. SKELETON LOADER
   ========================================================================= */
export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-slate-200 rounded-lg ${className}`} />
);

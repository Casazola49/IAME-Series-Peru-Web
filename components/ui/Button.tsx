'use client';

import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant = 'primary', 
    size = 'md', 
    loading = false,
    leftIcon,
    rightIcon,
    children, 
    disabled,
    ...props 
  }, ref) => {
    const baseStyles = cn(
      'inline-flex items-center justify-center rounded-lg font-medium',
      'transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
      'active:scale-95'
    );

    const variants = {
      primary: cn(
        'bg-iame-blue text-white shadow-sm',
        'hover:bg-iame-blue-600 focus:ring-iame-blue-500',
        'active:bg-iame-blue-700'
      ),
      secondary: cn(
        'bg-iame-gray-100 text-iame-gray-900 shadow-sm',
        'hover:bg-iame-gray-200 focus:ring-iame-gray-500',
        'active:bg-iame-gray-300'
      ),
      outline: cn(
        'border-2 border-iame-blue text-iame-blue bg-transparent',
        'hover:bg-iame-blue hover:text-white focus:ring-iame-blue-500',
        'active:bg-iame-blue-700'
      ),
      ghost: cn(
        'text-iame-gray-700 bg-transparent',
        'hover:bg-iame-gray-100 focus:ring-iame-gray-500',
        'active:bg-iame-gray-200'
      ),
      destructive: cn(
        'bg-iame-red text-white shadow-sm',
        'hover:bg-iame-red-600 focus:ring-iame-red-500',
        'active:bg-iame-red-700'
      ),
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm gap-1.5',
      md: 'px-4 py-2 text-sm gap-2',
      lg: 'px-6 py-3 text-base gap-2',
      xl: 'px-8 py-4 text-lg gap-3',
    };

    return (
      <button
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          className
        )}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            <span>Cargando...</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
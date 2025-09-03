'use client';

import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ 
    className, 
    variant = 'default',
    size = 'md',
    dot = false,
    children,
    ...props 
  }, ref) => {
    const baseStyles = cn(
      'inline-flex items-center font-medium rounded-full',
      'transition-colors duration-200'
    );

    const variants = {
      default: 'bg-gray-100 text-gray-800',
      primary: 'bg-blue-600 text-white',
      secondary: 'bg-gray-600 text-white',
      success: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      danger: 'bg-red-600 text-white',
      outline: 'border border-gray-300 text-gray-700 bg-transparent',
    };

    const sizes = {
      sm: dot ? 'w-2 h-2' : 'px-2 py-0.5 text-xs gap-1',
      md: dot ? 'w-2.5 h-2.5' : 'px-2.5 py-0.5 text-sm gap-1',
      lg: dot ? 'w-3 h-3' : 'px-3 py-1 text-sm gap-1.5',
    };

    if (dot) {
      return (
        <div
          className={cn(
            'rounded-full',
            variants[variant],
            sizes[size],
            className
          )}
          ref={ref}
          {...props}
        />
      );
    }

    return (
      <div
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Badge.displayName = 'Badge';

export default Badge;
'use client';

import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'filled';
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ 
    className, 
    type = 'text',
    label,
    error,
    helperText,
    leftIcon,
    rightIcon,
    variant = 'default',
    id,
    ...props 
  }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    const baseStyles = cn(
      'flex w-full rounded-lg border transition-colors duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-1',
      'disabled:cursor-not-allowed disabled:opacity-50',
      'placeholder:text-iame-gray-400'
    );

    const variants = {
      default: cn(
        'border-iame-gray-300 bg-white',
        'hover:border-iame-gray-400',
        'focus:border-iame-blue focus:ring-iame-blue-500/20',
        error && 'border-iame-red focus:border-iame-red focus:ring-iame-red-500/20'
      ),
      filled: cn(
        'border-transparent bg-iame-gray-100',
        'hover:bg-iame-gray-200',
        'focus:bg-white focus:border-iame-blue focus:ring-iame-blue-500/20',
        error && 'bg-red-50 focus:border-iame-red focus:ring-iame-red-500/20'
      ),
    };

    const inputStyles = cn(
      'flex-1 px-3 py-2 text-sm bg-transparent',
      'focus:outline-none',
      leftIcon && 'pl-0',
      rightIcon && 'pr-0'
    );

    return (
      <div className="space-y-1">
        {label && (
          <label 
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium',
              error ? 'text-iame-red' : 'text-iame-gray-700'
            )}
          >
            {label}
          </label>
        )}
        
        <div className={cn(baseStyles, variants[variant], className)}>
          {leftIcon && (
            <div className="flex items-center pl-3 text-iame-gray-400">
              {leftIcon}
            </div>
          )}
          
          <input
            type={type}
            className={inputStyles}
            ref={ref}
            id={inputId}
            {...props}
          />
          
          {rightIcon && (
            <div className="flex items-center pr-3 text-iame-gray-400">
              {rightIcon}
            </div>
          )}
        </div>

        {(error || helperText) && (
          <p className={cn(
            'text-xs',
            error ? 'text-iame-red' : 'text-iame-gray-500'
          )}>
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
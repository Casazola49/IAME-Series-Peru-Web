'use client';

import React, { useState, createContext, useContext } from 'react';
import { cn } from '../../lib/utils';

interface TabsContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  variant: 'default' | 'pills' | 'underline';
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

const useTabs = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('useTabs must be used within a Tabs component');
  }
  return context;
};

export interface TabsProps {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  className?: string;
  children: React.ReactNode;
}

export const Tabs: React.FC<TabsProps> = ({
  defaultValue,
  value,
  onValueChange,
  variant = 'default',
  className,
  children,
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  
  const activeTab = value ?? internalValue;
  
  const setActiveTab = (tab: string) => {
    if (value === undefined) {
      setInternalValue(tab);
    }
    onValueChange?.(tab);
  };

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab, variant }}>
      <div className={cn('w-full', className)}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

export interface TabsListProps {
  className?: string;
  children: React.ReactNode;
}

export const TabsList: React.FC<TabsListProps> = ({ className, children }) => {
  const { variant } = useTabs();

  const variantStyles = {
    default: 'bg-iame-gray-100 p-1 rounded-lg',
    pills: 'space-x-1',
    underline: 'border-b border-iame-gray-200',
  };

  return (
    <div
      className={cn(
        'flex',
        variantStyles[variant],
        className
      )}
      role="tablist"
    >
      {children}
    </div>
  );
};

export interface TabsTriggerProps {
  value: string;
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
}

export const TabsTrigger: React.FC<TabsTriggerProps> = ({
  value,
  className,
  disabled = false,
  children,
}) => {
  const { activeTab, setActiveTab, variant } = useTabs();
  const isActive = activeTab === value;

  const handleClick = () => {
    if (!disabled) {
      setActiveTab(value);
    }
  };

  const baseStyles = cn(
    'inline-flex items-center justify-center whitespace-nowrap',
    'px-3 py-2 text-sm font-medium transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-iame-blue-500',
    'disabled:pointer-events-none disabled:opacity-50',
    !disabled && 'cursor-pointer'
  );

  const variantStyles = {
    default: cn(
      'rounded-md',
      isActive
        ? 'bg-white text-iame-gray-900 shadow-sm'
        : 'text-iame-gray-600 hover:text-iame-gray-900 hover:bg-white/50'
    ),
    pills: cn(
      'rounded-full px-4',
      isActive
        ? 'bg-iame-blue text-white'
        : 'text-iame-gray-600 hover:text-iame-gray-900 hover:bg-iame-gray-100'
    ),
    underline: cn(
      'border-b-2 rounded-none px-1 pb-2',
      isActive
        ? 'border-iame-blue text-iame-blue'
        : 'border-transparent text-iame-gray-600 hover:text-iame-gray-900 hover:border-iame-gray-300'
    ),
  };

  return (
    <button
      role="tab"
      aria-selected={isActive}
      aria-controls={`tabpanel-${value}`}
      tabIndex={isActive ? 0 : -1}
      className={cn(
        baseStyles,
        variantStyles[variant],
        className
      )}
      onClick={handleClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export interface TabsContentProps {
  value: string;
  className?: string;
  children: React.ReactNode;
}

export const TabsContent: React.FC<TabsContentProps> = ({
  value,
  className,
  children,
}) => {
  const { activeTab } = useTabs();
  const isActive = activeTab === value;

  if (!isActive) return null;

  return (
    <div
      role="tabpanel"
      id={`tabpanel-${value}`}
      aria-labelledby={`tab-${value}`}
      className={cn(
        'mt-4 focus:outline-none',
        'animate-fade-in',
        className
      )}
      tabIndex={0}
    >
      {children}
    </div>
  );
};
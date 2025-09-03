import React from 'react';

export const OrbitControls = () => React.createElement('div', { 'data-testid': 'orbit-controls' });
export const Environment = () => React.createElement('div', { 'data-testid': 'environment' });
export const Grid = () => React.createElement('div', { 'data-testid': 'grid' });
export const Text = () => React.createElement('div', { 'data-testid': 'text' });
export const Html = ({ children }) => React.createElement('div', { 'data-testid': 'html' }, children);
export const ContactShadows = () => React.createElement('div', { 'data-testid': 'contact-shadows' });
export const Stage = ({ children }) => React.createElement('div', { 'data-testid': 'stage' }, children);

// Mock useGLTF hook
export const useGLTF = jest.fn(() => ({
  scene: {
    traverse: jest.fn(),
    clone: jest.fn(() => ({
      traverse: jest.fn(),
    })),
  },
  nodes: {},
  materials: {},
}));

// Add preload method to useGLTF
useGLTF.preload = jest.fn();
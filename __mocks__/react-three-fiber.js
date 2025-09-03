import React from 'react';

export const Canvas = ({ children }) => React.createElement('div', { 'data-testid': 'canvas' }, children);
export const useFrame = jest.fn();
export const useLoader = jest.fn(() => ({ scene: {} }));
export const useThree = jest.fn(() => ({ camera: {}, scene: {}, gl: {} }));
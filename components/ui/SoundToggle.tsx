'use client';

import { useState, useEffect } from 'react';
import { SoundEffects } from '@/lib/utils/sound-effects';

export default function SoundToggle() {
  const [soundEnabled, setSoundEnabled] = useState(false);

  useEffect(() => {
    // Check localStorage for user preference
    const savedPreference = localStorage.getItem('soundEnabled');
    const enabled = savedPreference === 'true';
    setSoundEnabled(enabled);
    SoundEffects.setEnabled(enabled);
  }, []);

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    SoundEffects.setEnabled(newState);
    localStorage.setItem('soundEnabled', newState.toString());
    
    // Play a test sound when enabling
    if (newState) {
      SoundEffects.playRevUp();
    }
  };

  return (
    <button
      onClick={toggleSound}
      className="fixed bottom-4 right-4 z-50 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full backdrop-blur-sm transition-all duration-300 group"
      title={soundEnabled ? 'Desactivar sonidos' : 'Activar sonidos'}
    >
      {soundEnabled ? (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a3 3 0 106 0v-6a3 3 0 00-6 0v6z" />
        </svg>
      ) : (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
        </svg>
      )}
      
      {/* Tooltip */}
      <div className="absolute bottom-full right-0 mb-2 px-3 py-1 bg-black/80 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
        {soundEnabled ? 'Desactivar sonidos' : 'Activar sonidos'}
      </div>
    </button>
  );
}
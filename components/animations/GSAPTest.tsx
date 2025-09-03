'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function GSAPTest() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!boxRef.current) return;

    const box = boxRef.current;

    // Simple test animation
    gsap.fromTo(box, 
      { 
        x: -100, 
        opacity: 0 
      },
      {
        x: 0,
        opacity: 1,
        duration: 2,
        scrollTrigger: {
          trigger: box,
          start: 'top 80%',
          end: 'bottom 20%',
          scrub: 1,
          markers: true // Show debug markers
        }
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <div 
        ref={boxRef}
        className="w-32 h-32 bg-blue-500 rounded-lg shadow-lg"
      >
        GSAP Test
      </div>
    </div>
  );
}
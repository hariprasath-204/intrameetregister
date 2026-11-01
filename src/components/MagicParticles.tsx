'use client';

import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
}

export const MagicParticles: React.FC = () => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    // Generate 18 ethereal golden ember particles
    const list: Particle[] = [];
    for (let i = 0; i < 18; i++) {
      list.push({
        id: i,
        left: Math.random() * 98,
        size: Math.random() * 3 + 2,
        duration: Math.random() * 9 + 8,
        delay: Math.random() * 7,
      });
    }
    setParticles(list);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {particles.map((p) => (
        <div
          key={p.id}
          className="ember-particle"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animation: `emberRise ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
};


'use client';

import React from 'react';

export const FloatingCandles: React.FC = () => {
  // Pre-configured mystical candle positions for optimal performance & visual delight
  const candles = [
    { left: '8%', top: '90px', delay: '0s', duration: '6.5s', scale: 0.9 },
    { left: '22%', top: '160px', delay: '1.2s', duration: '5.8s', scale: 1.1 },
    { left: '42%', top: '80px', delay: '2.5s', duration: '7.2s', scale: 0.8 },
    { left: '62%', top: '140px', delay: '0.8s', duration: '6.0s', scale: 1.0 },
    { left: '78%', top: '95px', delay: '1.9s', duration: '6.8s', scale: 0.85 },
    { left: '92%', top: '170px', delay: '3.1s', duration: '5.5s', scale: 0.95 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-10 opacity-70">
      {candles.map((c, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: c.left,
            top: c.top,
            animation: `candleFloat ${c.duration} ease-in-out infinite`,
            animationDelay: c.delay,
            transform: `scale(${c.scale})`,
          }}
          className="flex flex-col items-center select-none"
        >
          {/* Candle Flame Glow */}
          <div
            style={{
              width: '12px',
              height: '20px',
              borderRadius: '50% 50% 35% 35%',
              background: 'radial-gradient(ellipse at 50% 80%, #ffffff 0%, #ffe066 35%, #ff9900 70%, rgba(255, 69, 0, 0.4) 100%)',
              boxShadow: '0 0 16px 4px rgba(255, 185, 45, 0.75), 0 0 35px 8px rgba(255, 140, 0, 0.4)',
              animation: `flameFlicker ${1.4 + (i % 3) * 0.4}s ease-in-out infinite alternate`,
            }}
          />
          {/* Candle Wick */}
          <div style={{ width: '2px', height: '4px', background: '#332211' }} />
          {/* Wax Candle Body */}
          <div
            style={{
              width: '14px',
              height: '48px',
              borderRadius: '2px 2px 4px 4px',
              background: 'linear-gradient(180deg, #faf3e0 0%, #f4e8c1 60%, #dfcca1 100%)',
              boxShadow: 'inset -2px 0 3px rgba(0,0,0,0.25), 0 4px 8px rgba(0,0,0,0.4)',
            }}
          />
        </div>
      ))}
    </div>
  );
};


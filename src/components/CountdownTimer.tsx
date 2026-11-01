'use client';

import React, { useState, useEffect } from 'react';

interface CountdownProps {
  targetDate: string;
  label?: string;
}

export const CountdownTimer: React.FC<CountdownProps> = ({ targetDate, label = "The Great Trials Begin In" }) => {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isLive: false,
  });

  useEffect(() => {
    setMounted(true);
    const calculate = () => {
      const difference = +new Date(targetDate) - +new Date();
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true });
        return;
      }
      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        isLive: false,
      });
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (timeLeft.isLive) {
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          background: 'rgba(174, 0, 1, 0.25)',
          border: '1px solid #ef4444',
          borderRadius: '9999px',
          padding: '8px 24px',
          color: '#fecaca',
        }}
        className="font-cinzel animate-pulse"
      >
        <span style={{ fontSize: '18px' }}>🔥</span>
        <span style={{ fontWeight: 800, letterSpacing: '1px' }}>THE GOBLET BURNS — CODATHON IS LIVE!</span>
      </div>
    );
  }

  const units = [
    { label: 'DAYS', val: timeLeft.days },
    { label: 'HOURS', val: timeLeft.hours },
    { label: 'MINUTES', val: timeLeft.minutes },
    { label: 'SECONDS', val: timeLeft.seconds },
  ];

  return (
    <div style={{ textAlign: 'center' }}>
      <div
        className="font-cinzel"
        style={{
          fontSize: '13px',
          color: '#d4af37',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          marginBottom: '12px',
          fontWeight: 700,
        }}
      >
        ✦ {label} ✦
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
        {units.map((u, i) => (
          <div
            key={i}
            style={{
              background: 'rgba(20, 16, 35, 0.85)',
              border: '1px solid rgba(212, 175, 55, 0.4)',
              borderRadius: '12px',
              padding: '12px 16px',
              minWidth: '72px',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.5), inset 0 0 12px rgba(212, 175, 55, 0.1)',
            }}
          >
            <div
              className="font-cinzel gold-gradient-text"
              style={{
                fontSize: '28px',
                fontWeight: 900,
                lineHeight: 1,
              }}
              suppressHydrationWarning
            >
              {mounted ? String(u.val).padStart(2, '0') : '00'}
            </div>
            <div
              style={{
                fontSize: '10px',
                color: '#9ca3af',
                marginTop: '4px',
                letterSpacing: '1px',
                fontWeight: 600,
              }}
            >
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


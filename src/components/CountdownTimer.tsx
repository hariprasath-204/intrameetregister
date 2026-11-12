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
          fontSize: 'clamp(14px, 1.8vw, 18px)',
          color: '#ffd700',
          textTransform: 'uppercase',
          letterSpacing: '3px',
          marginBottom: '16px',
          fontWeight: 800,
          textShadow: '0 0 12px rgba(255, 215, 0, 0.4)',
        }}
      >
        ✦ {label} ✦
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(10px, 2vw, 20px)', flexWrap: 'wrap' }}>
        {units.map((u, i) => (
          <div
            key={i}
            style={{
              background: 'linear-gradient(145deg, rgba(22, 27, 44, 0.95) 0%, rgba(12, 14, 26, 0.98) 100%)',
              border: '1.5px solid rgba(255, 215, 0, 0.5)',
              borderRadius: '16px',
              padding: 'clamp(14px, 2vw, 20px) clamp(16px, 2.5vw, 26px)',
              minWidth: 'clamp(85px, 12vw, 110px)',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.7), inset 0 0 16px rgba(255, 215, 0, 0.15)',
            }}
          >
            <div
              className="font-cinzel gold-gradient-text"
              style={{
                fontSize: 'clamp(34px, 4.5vw, 46px)',
                fontWeight: 900,
                lineHeight: 1,
                textShadow: '0 0 20px rgba(255, 215, 0, 0.4)',
              }}
              suppressHydrationWarning
            >
              {mounted ? String(u.val).padStart(2, '0') : '00'}
            </div>
            <div
              style={{
                fontSize: 'clamp(11px, 1.2vw, 13px)',
                color: '#cbd5e1',
                marginTop: '8px',
                letterSpacing: '2px',
                fontWeight: 700,
                fontFamily: 'Cinzel, serif',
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


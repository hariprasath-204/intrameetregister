import React from 'react';
import { House } from '../types';

interface CrestProps {
  size?: number;
  className?: string;
}

// Official Hogwarts School of Witchcraft & Wizardry Coat of Arms
export const HogwartsCrest: React.FC<CrestProps> = ({ size = 64, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <radialGradient id="goldGleam" cx="50%" cy="30%" r="60%">
        <stop offset="0%" stopColor="#fff8db" />
        <stop offset="40%" stopColor="#d4af37" />
        <stop offset="85%" stopColor="#8a691e" />
        <stop offset="100%" stopColor="#3d2c07" />
      </radialGradient>
      <filter id="shieldGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#ffd700" floodOpacity="0.4" />
      </filter>
    </defs>
    {/* Outer Crest Shield */}
    <path
      d="M50 4 C68 4 86 10 90 26 C90 60 70 82 50 96 C30 82 10 60 10 26 C14 10 32 4 50 4 Z"
      fill="#0d0f1a"
      stroke="url(#goldGleam)"
      strokeWidth="3.5"
      filter="url(#shieldGlow)"
    />
    {/* Inner 4 Quadrants */}
    <clipPath id="shieldClip">
      <path d="M50 8 C65 8 82 13 86 28 C86 58 68 78 50 91 C32 78 14 58 14 28 C18 13 35 8 50 8 Z" />
    </clipPath>
    <g clipPath="url(#shieldClip)">
      {/* Top Left: Gryffindor Red */}
      <rect x="10" y="4" width="40" height="46" fill="#740001" />
      {/* Top Right: Ravenclaw Blue */}
      <rect x="50" y="4" width="40" height="46" fill="#0e1a40" />
      {/* Bottom Left: Hufflepuff Yellow */}
      <rect x="10" y="50" width="40" height="46" fill="#ecb939" />
      {/* Bottom Right: Slytherin Green */}
      <rect x="50" y="50" width="40" height="46" fill="#1a472a" />
      {/* Golden Dividing Cross */}
      <line x1="50" y1="4" x2="50" y2="96" stroke="url(#goldGleam)" strokeWidth="3" />
      <line x1="10" y1="50" x2="90" y2="50" stroke="url(#goldGleam)" strokeWidth="3" />
      {/* Center Hogwarts "H" Medallion */}
      <circle cx="50" cy="50" r="14" fill="#0a0c16" stroke="url(#goldGleam)" strokeWidth="2.5" />
      <text x="50" y="55" textAnchor="middle" fill="#ffd700" fontFamily="Cinzel, Georgia, serif" fontSize="13" fontWeight="900">
        H
      </text>
    </g>
    {/* Top Crest Crown / Scroll */}
    <path d="M35 8 Q50 2 65 8 Q50 6 35 8 Z" fill="url(#goldGleam)" />
  </svg>
);

// Authentic House Crest Component - uses high quality individual transparent house crests
export const HouseCrestBadge: React.FC<{ house: House; size?: number }> = ({ house, size = 52 }) => {
  const houseData: Record<House, { image: string; border: string; glow: string }> = {
    Gryffindor: {
      image: '/hp-assets/crest-gryffindor.png',
      border: '#eeba30',
      glow: 'rgba(238, 186, 48, 0.45)'
    },
    Hufflepuff: {
      image: '/hp-assets/crest-hufflepuff.png',
      border: '#ecb939',
      glow: 'rgba(236, 185, 57, 0.45)'
    },
    Ravenclaw: {
      image: '/hp-assets/crest-ravenclaw.png',
      border: '#5dade2',
      glow: 'rgba(93, 173, 226, 0.45)'
    },
    Slytherin: {
      image: '/hp-assets/crest-slytherin.png',
      border: '#2ecc71',
      glow: 'rgba(46, 204, 113, 0.45)'
    },
  };

  const h = houseData[house] || houseData.Gryffindor;

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size * 1.25}px`,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
      className="select-none"
      title={house}
    >
      <img
        src={h.image}
        alt={`${house} Crest`}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          filter: `drop-shadow(0 4px 10px rgba(0,0,0,0.85)) drop-shadow(0 0 6px ${h.glow})`,
        }}
      />
    </div>
  );
};


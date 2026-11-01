'use client';

import React, { useState } from 'react';

export const GoldenSnitch: React.FC = () => {
  const [caught, setCaught] = useState(false);
  const [coords, setCoords] = useState({ x: 88, y: 35 });

  const handleCatch = () => {
    setCaught(true);
    setTimeout(() => {
      // Teleport snitch to random position
      const newX = Math.floor(Math.random() * 80) + 10;
      const newY = Math.floor(Math.random() * 60) + 20;
      setCoords({ x: newX, y: newY });
      setCaught(false);
    }, 2800);
  };

  return (
    <>
      <div
        onClick={handleCatch}
        title="Catch the Golden Snitch! (+150 Galleons)"
        style={{
          position: 'fixed',
          left: `${coords.x}%`,
          top: `${coords.y}%`,
          zIndex: 40,
          cursor: 'pointer',
          transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
        className="select-none group"
      >
        <div className="relative flex items-center justify-center">
          {/* Left Wing */}
          <div
            className="snitch-wing-l"
            style={{
              width: '28px',
              height: '10px',
              background: 'linear-gradient(90deg, rgba(255,255,255,0.1), rgba(255, 235, 150, 0.85))',
              borderRadius: '50% 10% 50% 10%',
              border: '1px solid rgba(255, 220, 100, 0.7)',
              boxShadow: '0 0 10px rgba(255, 215, 0, 0.6)',
              marginRight: '-4px',
            }}
          />
          {/* Snitch Golden Sphere */}
          <div
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #fff9d2 0%, #ffd700 45%, #b8860b 85%, #664a00 100%)',
              boxShadow: '0 0 16px 5px rgba(255, 215, 0, 0.75), inset 0 0 4px #fff',
              border: '1px solid #ffe680',
            }}
            className="group-hover:scale-125 transition-transform"
          />
          {/* Right Wing */}
          <div
            className="snitch-wing-r"
            style={{
              width: '28px',
              height: '10px',
              background: 'linear-gradient(270deg, rgba(255,255,255,0.1), rgba(255, 235, 150, 0.85))',
              borderRadius: '10% 50% 10% 50%',
              border: '1px solid rgba(255, 220, 100, 0.7)',
              boxShadow: '0 0 10px rgba(255, 215, 0, 0.6)',
              marginLeft: '-4px',
            }}
          />
        </div>
      </div>

      {caught && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 100,
            background: 'rgba(20, 15, 35, 0.95)',
            border: '2px solid #ffd700',
            boxShadow: '0 0 30px rgba(255, 215, 0, 0.5)',
            borderRadius: '14px',
            padding: '16px 22px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: '#fdf5e6',
          }}
          className="font-cinzel animate-bounce"
        >
          <span style={{ fontSize: '26px' }}>🏆</span>
          <div>
            <div style={{ fontWeight: 800, color: '#ffd700', fontSize: '15px' }}>
              SNITCH CAUGHT BY WIZARD!
            </div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>
              +150 Galleons awarded to your House!
            </div>
          </div>
        </div>
      )}
    </>
  );
};


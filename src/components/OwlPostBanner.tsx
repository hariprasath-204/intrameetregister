'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Announcement } from '../types';
import { getAnnouncements, checkAdminAuth, subscribeToStore } from '../lib/store';
import { OwlIcon } from './Icons';

export const OwlPostBanner: React.FC = () => {
  const pathname = usePathname();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const load = () => {
      setAnnouncements(getAnnouncements().filter(a => a.active));
      setIsAdmin(checkAdminAuth() || (typeof window !== 'undefined' && localStorage.getItem('hogwarts_admin_auth') === 'granted'));
    };
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, [pathname]);

  // Hide Owl Post Banner when Admin is logged in or on /admin
  if (isAdmin || pathname?.startsWith('/admin') || pathname?.startsWith('/desk')) {
    return null;
  }

  if (!announcements.length) return null;

  // Build one long string of items for seamless duplication
  const items = [...announcements, ...announcements]; // duplicate for seamless loop

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #1a0e02 0%, #2c1a06 50%, #1a0e02 100%)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.4)',
        color: '#f6e2b8',
        fontSize: '13px',
        height: '46px',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        position: 'relative',
        zIndex: 30,
      }}
    >
      {/* Fixed "OWL POST" badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 700,
          color: '#ffd700',
          background: 'rgba(30, 16, 2, 0.98)',
          padding: '0 16px',
          height: '100%',
          borderRight: '1px solid rgba(212, 175, 55, 0.5)',
          flexShrink: 0,
          fontFamily: 'Cinzel, serif',
          fontSize: '13px',
          letterSpacing: '1px',
          boxShadow: '4px 0 12px rgba(0,0,0,0.5)',
          zIndex: 1,
        }}
      >
        <img
          src="/hp-assets/hedwig-transparent.png"
          alt="Hedwig"
          style={{
            width: '38px',
            height: '38px',
            objectFit: 'contain',
            filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.8))'
          }}
        />
        <span>OWL POST</span>
      </div>

      {/* Scrolling ticker */}
      <div className="owl-ticker-wrap">
        <div className="owl-ticker-track" style={{ fontFamily: 'Cinzel, serif' }}>
          {items.map((item, idx) => (
            <span key={idx} className="owl-ticker-item">
              <span style={{ color: '#ffd700', fontWeight: 700, fontSize: '12px' }}>
                {item.title}
              </span>
              <span style={{ color: '#d4c4a0', fontWeight: 400, fontSize: '12px' }}>
                — {item.content}
              </span>
              <span style={{ color: '#9c7c3a', fontSize: '11px', fontStyle: 'italic' }}>
                ({item.sender})
              </span>
              <span style={{ color: '#8c6d3b', margin: '0 16px', fontSize: '14px' }}>✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

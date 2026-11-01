'use client';

import React from 'react';
import Link from 'next/link';
import { SortingHatQuiz } from '../../components/SortingHatQuiz';

export default function SortingHatPage() {
  return (
    <div style={{ maxWidth: '1100px', margin: '40px auto 80px', padding: '0 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <span className="ww-category-badge">✦ OFFICIAL CEREMONY ✦</span>
        <h1 className="font-cinzel ww-gold-title" style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 900, marginTop: '8px' }}>
          The Sorting Ceremony
        </h1>
        <p style={{ color: '#cbd5e1', fontSize: '15px', maxWidth: '620px', margin: '10px auto 0', lineHeight: 1.6 }}>
          Place the Sorting Hat upon your head and answer its questions truthfully to discover which legendary Hogwarts house you belong to!
        </p>
      </div>

      <SortingHatQuiz />

      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        <Link href="/register" className="btn-ww-primary" style={{ padding: '12px 28px', fontSize: '13px' }}>
          <span>PROCEED TO ENROL TEAM ✦</span>
        </Link>
      </div>
    </div>
  );
}


'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldIcon, KeyIcon } from '../../../components/Icons';

export default function DeskLoginPage() {
  const router = useRouter();
  const [officerId, setOfficerId] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('codathon_desk_officer') : null;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed.id) {
          router.replace('/desk');
        }
      } catch {}
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/desk/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ officerId, password }),
      });
      const data = await res.json();

      if (res.ok && data.success && data.officer) {
        localStorage.setItem('codathon_desk_officer', JSON.stringify(data.officer));
        router.push('/desk');
      } else {
        setMsg(data.error || 'Invalid credentials or inactive account.');
      }
    } catch {
      setMsg('Server error. Please verify network connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#040714',
        backgroundImage: `radial-gradient(circle at 50% 20%, rgba(212, 175, 55, 0.12) 0%, rgba(4, 7, 20, 0.98) 70%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'rgba(12, 18, 34, 0.95)',
          border: '1.5px solid rgba(212, 175, 55, 0.4)',
          borderRadius: '16px',
          padding: '36px 30px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(212, 175, 55, 0.15)',
          backdropFilter: 'blur(10px)',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '42px', marginBottom: '10px' }}>🛡️</div>
        <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '24px', fontWeight: 900, margin: '0 0 6px' }}>
          Registration Desk Portal
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 24px' }}>
          Authorized Spot Verification Officers Only
        </p>

        {msg && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              fontSize: '12.5px',
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '20px',
              textAlign: 'left',
            }}
          >
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
          <div>
            <label style={{ display: 'block', color: '#ffd700', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
              Officer ID (Set by Admin)
            </label>
            <input
              type="text"
              required
              value={officerId}
              onChange={(e) => setOfficerId(e.target.value)}
              placeholder="e.g. OFFICER-01"
              style={{
                width: '100%',
                background: 'rgba(0, 0, 0, 0.55)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: '#fff',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
                textTransform: 'uppercase',
                fontFamily: 'monospace',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', color: '#ffd700', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
              Secret Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter desk password..."
              style={{
                width: '100%',
                background: 'rgba(0, 0, 0, 0.55)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: '#fff',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-hogwarts-primary"
            style={{
              marginTop: '8px',
              padding: '12px 24px',
              fontSize: '13px',
              letterSpacing: '1px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            <span>{loading ? 'VERIFYING...' : 'ENTER VERIFICATION DESK'}</span>
          </button>
        </form>

        <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' }}>
          <div style={{ fontSize: '11px', color: '#64748b' }}>
            🔒 All verification and check-in activities are continuously logged with your Officer ID under Admin surveillance.
          </div>
          <div style={{ marginTop: '12px' }}>
            <Link href="/" style={{ color: '#94a3b8', fontSize: '12px', textDecoration: 'none' }}>
              ← Return to Main Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}


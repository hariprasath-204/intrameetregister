'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WandIcon } from '../../components/Icons';
import { setAdminAuth, checkAdminAuth } from '../../lib/store';

export default function LoginPage() {
  const router = useRouter();
  const [emailOrTeam, setEmailOrTeam] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (checkAdminAuth()) {
      router.replace('/admin');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailOrTeam.trim(), password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('hogwarts_admin_token', data.token);
        }
        setAdminAuth(true);
        router.push('/admin');
      } else {
        setMsg(data.error || 'Invalid Admin credentials!');
      }
    } catch {
      setMsg('Server authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 120px)',
        backgroundImage: `radial-gradient(ellipse at 50% 20%, rgba(6, 8, 16, 0.85) 0%, rgba(4, 5, 12, 0.98) 85%), url('/hp-assets/rounds-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        padding: '60px 24px 90px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: 'linear-gradient(160deg, rgba(16, 20, 36, 0.95) 0%, rgba(8, 10, 20, 0.98) 100%)',
          border: '1.5px solid rgba(212, 175, 55, 0.4)',
          borderRadius: '20px',
          padding: '36px 32px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.85), 0 0 35px rgba(212, 175, 55, 0.2)',
          backdropFilter: 'blur(16px)',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        <div style={{ marginBottom: '24px' }}>
          <span
            className="ww-category-badge"
            style={{
              fontSize: '11px',
              letterSpacing: '2.5px',
              padding: '5px 18px',
              background: 'rgba(0,0,0,0.65)',
              border: '1px solid #ffd700',
              display: 'inline-block',
              marginBottom: '14px',
            }}
          >
            ✦ RESTRICTED ACCESS ✦
          </span>
          <h1
            className="font-cinzel gold-gradient-text"
            style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 6px' }}
          >
            Admin Sanctum Login
          </h1>
          <p style={{ color: '#d1c4a0', fontSize: '13px', margin: 0, fontStyle: 'italic', fontFamily: "'Playfair Display', serif" }}>
            Authorized ANJAC Codathon Administrators Only
          </p>
        </div>

        {msg && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              fontSize: '12px',
              padding: '8px 12px',
              borderRadius: '8px',
              marginBottom: '16px',
            }}
          >
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
          <div>
            <label
              className="font-cinzel"
              style={{ display: 'block', color: '#ffd700', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}
            >
              Admin Username / Email
            </label>
            <input
              type="text"
              required
              value={emailOrTeam}
              onChange={(e) => setEmailOrTeam(e.target.value)}
              placeholder="e.g. softtech.admin.st@gmail.com"
              style={{
                width: '100%',
                background: 'rgba(0, 0, 0, 0.55)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: '#fff',
                fontSize: '13.5px',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label
              className="font-cinzel"
              style={{ display: 'block', color: '#ffd700', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}
            >
              Admin Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password..."
              style={{
                width: '100%',
                background: 'rgba(0, 0, 0, 0.55)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: '#fff',
                fontSize: '13.5px',
                outline: 'none',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-ww-primary"
            style={{
              marginTop: '8px',
              padding: '12px 24px',
              fontSize: '13px',
              letterSpacing: '1.5px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            <WandIcon size={16} />
            <span>{loading ? 'VERIFYING...' : 'ENTER ADMIN SANCTUM'}</span>
          </button>
        </form>

        <div style={{ marginTop: '22px', fontSize: '12px', color: '#9ca3af' }}>
          <span>Looking for tournament details? </span>
          <Link href="/" style={{ color: '#ffd700', fontWeight: 700, textDecoration: 'underline' }}>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

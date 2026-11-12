'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WandIcon } from '../../components/Icons';
import { loginTeam, setAdminAuth, checkAdminAuth, getActiveTeamSession } from '../../lib/store';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<'participant' | 'admin'>('participant');
  const [emailOrTeam, setEmailOrTeam] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // If already authenticated, redirect straight to their respective dashboard
  useEffect(() => {
    if (checkAdminAuth()) {
      router.replace('/admin');
      return;
    }
    const team = getActiveTeamSession();
    if (team) {
      router.replace('/team');
      return;
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setSuccessMsg('');

    if (role === 'admin') {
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
      }
    } else {
      // Participant Leader Login
      const team = loginTeam(emailOrTeam, password);
      if (team) {
        setSuccessMsg(`Welcome, Leader ${team.leaderName}! House: ${team.house}`);
        setTimeout(() => {
          router.push('/team');
        }, 800);
      } else {
        setMsg('Invalid Team Login ID or Password. Please check the credentials emailed to your Leader, or enter your Registration Code!');
      }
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
        <div style={{ marginBottom: '20px' }}>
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
            ⚡ CODATHON 2K27 ⚡
          </span>
          <h1
            className="font-cinzel gold-gradient-text"
            style={{ fontSize: '28px', fontWeight: 900, margin: '0 0 6px' }}
          >
            Wizard Portal Login
          </h1>
          <p style={{ color: '#d1c4a0', fontSize: '13px', margin: 0, fontStyle: 'italic', fontFamily: "'Playfair Display', serif" }}>
            Cast &ldquo;Alohomora&rdquo; to enter your house trials
          </p>
        </div>

        {/* Role toggle */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid rgba(212, 175, 55, 0.25)',
            borderRadius: '10px',
            padding: '4px',
            marginBottom: '24px',
          }}
        >
          <button
            type="button"
            onClick={() => { setRole('participant'); setMsg(''); setSuccessMsg(''); }}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: '8px',
              border: 'none',
              background: role === 'participant' ? 'linear-gradient(135deg, #d4af37, #ffd700)' : 'transparent',
              color: role === 'participant' ? '#000000' : '#d1c4a0',
              fontWeight: 800,
              fontSize: '12.5px',
              fontFamily: 'Cinzel, serif',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Team Leader
          </button>
          <button
            type="button"
            onClick={() => { setRole('admin'); setMsg(''); setSuccessMsg(''); }}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: '8px',
              border: 'none',
              background: role === 'admin' ? 'linear-gradient(135deg, #d4af37, #ffd700)' : 'transparent',
              color: role === 'admin' ? '#000000' : '#d1c4a0',
              fontWeight: 800,
              fontSize: '12.5px',
              fontFamily: 'Cinzel, serif',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Admin
          </button>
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

        {successMsg && (
          <div
            style={{
              background: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid #22c55e',
              color: '#86efac',
              fontSize: '12px',
              padding: '8px 12px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontWeight: 700,
            }}
          >
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
          <div>
            <label
              className="font-cinzel"
              style={{ display: 'block', color: '#ffd700', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}
            >
              {role === 'admin' ? 'Admin Username / Email' : 'Team Login ID or Leader Email'}
            </label>
            <input
              type="text"
              required
              value={emailOrTeam}
              onChange={(e) => setEmailOrTeam(e.target.value)}
              placeholder={role === 'admin' ? 'admin@hogwarts.anjac.ac.in' : 'e.g. LEADER-GRY-101 or Leader Email'}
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
              {role === 'admin' ? 'Secret Key Spell' : 'Leader Password'}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={role === 'admin' ? 'Enter admin key...' : 'Enter emailed password (or Team ID)'}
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
            }}
          >
            <WandIcon size={16} />
            <span>{role === 'admin' ? 'ENTER ADMIN SANCTUM' : 'UNLOCK HOUSE ARENA'}</span>
          </button>
        </form>

        <div style={{ marginTop: '22px', fontSize: '12px', color: '#9ca3af' }}>
          {role === 'participant' ? (
            <>
              Haven&apos;t enrolled your team yet?{' '}
              <Link href="/register" style={{ color: '#ffd700', fontWeight: 700, textDecoration: 'underline' }}>
                Enrol Now
              </Link>
            </>
          ) : (
            <span>Restricted access for ANJAC Department Administrators only</span>
          )}
        </div>
      </div>
    </div>
  );
}

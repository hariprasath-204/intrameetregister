'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WandIcon } from '../../components/Icons';
import { setAdminAuth, checkAdminAuth, getActiveTeamSession } from '../../lib/store';

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'admin' | 'team'>('team');

  // Admin state
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminMsg, setAdminMsg] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  // Team state
  const [teamId, setTeamId] = useState('');
  const [teamPassword, setTeamPassword] = useState('');
  const [teamMsg, setTeamMsg] = useState('');
  const [teamLoading, setTeamLoading] = useState(false);

  useEffect(() => {
    if (checkAdminAuth()) {
      router.replace('/admin');
      return;
    }
    const existing = getActiveTeamSession();
    if (existing) {
      router.replace('/team');
    }
  }, [router]);

  // ── Admin Login ──────────────────────────────────────────────────
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg('');
    setAdminLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail.trim(), password: adminPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('hogwarts_admin_token', data.token);
        }
        setAdminAuth(true);
        router.push('/admin');
      } else {
        setAdminMsg(data.error || 'Invalid admin credentials.');
      }
    } catch {
      setAdminMsg('Server error. Please try again.');
    } finally {
      setAdminLoading(false);
    }
  };

  // ── Team Login ───────────────────────────────────────────────────
  const handleTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamMsg('');
    setTeamLoading(true);
    try {
      const res = await fetch('/api/team/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId: teamId.trim(), password: teamPassword.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.team) {
        // Persist session in localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('hogwarts_team_session', JSON.stringify({ id: data.team.id, loginId: data.team.loginId }));
        }
        router.push('/team');
      } else {
        setTeamMsg(data.error || 'Invalid Team ID or password. Please check your credentials.');
      }
    } catch {
      setTeamMsg('Server error. Please try again.');
    } finally {
      setTeamLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(0, 0, 0, 0.55)',
    border: '1px solid rgba(212, 175, 55, 0.35)',
    borderRadius: '8px',
    padding: '10px 14px',
    color: '#fff',
    fontSize: '13.5px',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    color: '#ffd700',
    fontSize: '12px',
    fontWeight: 700,
    marginBottom: '6px',
    fontFamily: 'Cinzel, serif',
  };

  const errorBox = (msg: string) => (
    <div style={{
      background: 'rgba(239, 68, 68, 0.15)',
      border: '1px solid #ef4444',
      color: '#fca5a5',
      fontSize: '12.5px',
      padding: '9px 13px',
      borderRadius: '8px',
      marginBottom: '16px',
      textAlign: 'left',
    }}>
      {msg}
    </div>
  );

  return (
    <div style={{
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
    }}>
      <div style={{
        width: '100%',
        maxWidth: '480px',
        background: 'linear-gradient(160deg, rgba(16, 20, 36, 0.95) 0%, rgba(8, 10, 20, 0.98) 100%)',
        border: '1.5px solid rgba(212, 175, 55, 0.4)',
        borderRadius: '20px',
        padding: '36px 32px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.85), 0 0 35px rgba(212, 175, 55, 0.2)',
        backdropFilter: 'blur(16px)',
      }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '42px', marginBottom: '10px' }}>⚡</div>
          <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '24px', fontWeight: 900, margin: '0 0 6px' }}>
            Codathon 2K26 Portal
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
            Sign in to access your dashboard
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{
          display: 'flex',
          borderRadius: '10px',
          overflow: 'hidden',
          border: '1px solid rgba(212,175,55,0.3)',
          marginBottom: '28px',
        }}>
          {(['team', 'admin'] as const).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setTeamMsg(''); setAdminMsg(''); }}
              style={{
                flex: 1,
                padding: '10px',
                background: tab === t ? 'rgba(212,175,55,0.2)' : 'transparent',
                border: 'none',
                color: tab === t ? '#ffd700' : '#94a3b8',
                fontFamily: 'Cinzel, serif',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '1px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {t === 'team' ? '🏆 Team Login' : '🛡 Admin Login'}
            </button>
          ))}
        </div>

        {/* ── TEAM LOGIN FORM ── */}
        {tab === 'team' && (
          <>
            <div style={{ marginBottom: '18px', padding: '12px 14px', background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.25)', borderRadius: '8px' }}>
              <div style={{ color: '#93c5fd', fontSize: '12px', lineHeight: 1.6 }}>
                Use the <strong style={{ color: '#fff' }}>Team ID</strong> and <strong style={{ color: '#fff' }}>password</strong> sent to your email after payment approval.
                <br />You can also log in with your <strong style={{ color: '#fff' }}>leader email address</strong>.
              </div>
            </div>

            {teamMsg && errorBox(teamMsg)}

            <form onSubmit={handleTeamSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Team ID / Leader Email</label>
                <input
                  type="text"
                  required
                  value={teamId}
                  onChange={e => setTeamId(e.target.value)}
                  placeholder="e.g. LEADER-342 or leader@email.com"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Password</label>
                <input
                  type="password"
                  required
                  value={teamPassword}
                  onChange={e => setTeamPassword(e.target.value)}
                  placeholder="Your assigned team password"
                  style={inputStyle}
                />
              </div>
              <button
                type="submit"
                disabled={teamLoading}
                className="btn-hogwarts-primary"
                style={{
                  marginTop: '6px',
                  padding: '12px 24px',
                  fontSize: '13px',
                  letterSpacing: '1.5px',
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: teamLoading ? 'not-allowed' : 'pointer',
                  opacity: teamLoading ? 0.7 : 1,
                }}
              >
                <WandIcon size={16} />
                <span>{teamLoading ? 'VERIFYING...' : 'LOGIN TO TEAM PORTAL'}</span>
              </button>
            </form>

            <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '12px', color: '#6b7280' }}>
              Haven&apos;t registered yet?{' '}
              <Link href="/register" style={{ color: '#ffd700', fontWeight: 700 }}>
                Register your team
              </Link>
            </div>
          </>
        )}

        {/* ── ADMIN LOGIN FORM ── */}
        {tab === 'admin' && (
          <>
            {adminMsg && errorBox(adminMsg)}

            <form onSubmit={handleAdminSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Admin Email</label>
                <input
                  type="text"
                  required
                  value={adminEmail}
                  onChange={e => setAdminEmail(e.target.value)}
                  placeholder="e.g. softtech.admin.st@gmail.com"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Admin Password</label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={e => setAdminPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  style={inputStyle}
                />
              </div>
              <button
                type="submit"
                disabled={adminLoading}
                className="btn-ww-primary"
                style={{
                  marginTop: '6px',
                  padding: '12px 24px',
                  fontSize: '13px',
                  letterSpacing: '1.5px',
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: adminLoading ? 'not-allowed' : 'pointer',
                  opacity: adminLoading ? 0.7 : 1,
                }}
              >
                <WandIcon size={16} />
                <span>{adminLoading ? 'VERIFYING...' : 'ENTER ADMIN PANEL'}</span>
              </button>
            </form>
          </>
        )}

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '12px', color: '#4b5563' }}>
          <Link href="/" style={{ color: '#6b7280' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

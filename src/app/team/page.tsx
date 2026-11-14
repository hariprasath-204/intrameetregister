'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface TeamData {
  id: string;
  loginId?: string;
  teamName: string;
  leaderName: string;
  leaderEmail: string;
  leaderPhone?: string;
  college: string;
  department?: string;
  teamSize?: number;
  members?: { name: string; email: string; phone?: string }[];
  paymentStatus: string;
  totalPoints?: number;
  qualifiedRound?: number;
}

export default function TeamPortalPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [team, setTeam] = useState<TeamData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    const raw = typeof window !== 'undefined'
      ? localStorage.getItem('hogwarts_team_session')
      : null;

    if (!raw) {
      setLoading(false);
      return;
    }

    const session = JSON.parse(raw);

    // Re-fetch fresh team data from Firestore via API
    fetch('/api/admin/registrations')
      .then(r => r.json())
      .then(data => {
        const all: TeamData[] = data.registrations || [];
        const found = all.find(r => r.id === session.id);
        if (found) {
          setTeam(found);
        } else {
          // Session stale — clear it
          localStorage.removeItem('hogwarts_team_session');
        }
      })
      .catch(() => {
        // Offline fallback: try to show cached session
        setTeam(session as TeamData);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('hogwarts_team_session');
    }
    window.location.href = '/login';
  };

  if (!mounted || loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700', fontFamily: 'Cinzel, serif' }}>
        Loading Team Portal...
      </div>
    );
  }

  // Not logged in
  if (!team) {
    return (
      <div style={{
        minHeight: 'calc(100vh - 120px)',
        backgroundImage: `radial-gradient(ellipse at center, rgba(7, 9, 19, 0.88) 0%, rgba(3, 4, 10, 0.98) 100%), url('/hp-assets/schedule-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
      }}>
        <div style={{
          maxWidth: '520px',
          width: '100%',
          background: 'linear-gradient(160deg, rgba(17, 24, 39, 0.95) 0%, rgba(10, 15, 26, 0.98) 100%)',
          border: '2px solid rgba(212, 175, 55, 0.4)',
          borderRadius: '20px',
          padding: '40px 30px',
          textAlign: 'center',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 35px rgba(212, 175, 55, 0.15)',
        }}>
          <div style={{ fontSize: '50px', marginBottom: '14px' }}>🔒</div>
          <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 10px' }}>
            Team Login Required
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: 1.6, margin: '0 0 24px' }}>
            Log in with your Team ID and password to access your team dashboard.
          </p>
          <Link
            href="/login"
            className="btn-hogwarts-primary"
            style={{ display: 'inline-flex', padding: '12px 32px', fontSize: '14px', textDecoration: 'none' }}
          >
            🔑 Go to Team Login
          </Link>
        </div>
      </div>
    );
  }

  const statusColor = team.paymentStatus === 'verified'
    ? '#4ade80'
    : team.paymentStatus === 'pending'
    ? '#f59e0b'
    : '#ef4444';

  return (
    <div style={{
      minHeight: '100vh',
      backgroundImage: `radial-gradient(ellipse at top, rgba(212, 175, 55, 0.08) 0%, rgba(7, 9, 19, 0.98) 70%), url('/hp-assets/schedule-bg.jpg')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center top',
      backgroundAttachment: 'fixed',
      padding: '50px 20px 100px',
    }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{
          background: 'linear-gradient(145deg, rgba(17, 24, 39, 0.95) 0%, rgba(10, 15, 26, 0.98) 100%)',
          border: '2px solid rgba(212, 175, 55, 0.45)',
          borderRadius: '18px',
          padding: '28px 30px',
          marginBottom: '28px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.6)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
        }}>
          <div>
            <div style={{
              display: 'inline-block',
              padding: '3px 12px',
              borderRadius: '12px',
              background: 'rgba(255, 215, 0, 0.15)',
              border: '1px solid #ffd700',
              color: '#ffd700',
              fontFamily: 'Cinzel, serif',
              fontSize: '11px',
              fontWeight: 800,
              letterSpacing: '1.5px',
              marginBottom: '8px',
            }}>
              ⚡ TEAM DASHBOARD • CODATHON 2K26
            </div>
            <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '28px', fontWeight: 900, margin: '0 0 4px' }}>
              {team.teamName}
            </h1>
            <div style={{ color: '#94a3b8', fontSize: '13px' }}>
              Leader: <strong style={{ color: '#f8fafc' }}>{team.leaderName}</strong>
              {' • '}{team.college}
              {' • '}Team ID: <span style={{ fontFamily: 'monospace', color: '#ffd700' }}>{team.id}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            {/* Payment Status Badge */}
            <div style={{
              background: 'rgba(0,0,0,0.5)',
              border: `1px solid ${statusColor}`,
              borderRadius: '10px',
              padding: '10px 18px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '10.5px', color: '#94a3b8', fontFamily: 'Cinzel, serif', textTransform: 'uppercase' }}>
                Payment Status
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: statusColor, textTransform: 'uppercase', marginTop: '2px' }}>
                {team.paymentStatus}
              </div>
            </div>

            <button
              onClick={handleLogout}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.5)',
                color: '#fca5a5',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '12px',
                fontFamily: 'Cinzel, serif',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {/* Team Details Card */}
        <div style={{
          background: 'linear-gradient(160deg, rgba(16, 22, 38, 0.95) 0%, rgba(8, 12, 22, 0.98) 100%)',
          border: '1.5px solid rgba(212, 175, 55, 0.3)',
          borderRadius: '16px',
          padding: '28px',
          marginBottom: '24px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>
              Team Details
            </h2>
            <Link
              href={`/ticket?id=${team.id}`}
              className="btn-hogwarts-primary"
              style={{ padding: '8px 18px', fontSize: '12.5px', textDecoration: 'none' }}
            >
              🎟 View Official Pass
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px', fontSize: '13.5px' }}>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ color: '#ffd700', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px', fontFamily: 'Cinzel, serif' }}>Team Leader</div>
              <div style={{ color: '#fff', fontWeight: 700 }}>{team.leaderName}</div>
              <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '2px' }}>{team.leaderEmail}</div>
              {team.leaderPhone && <div style={{ color: '#94a3b8', fontSize: '12px' }}>{team.leaderPhone}</div>}
            </div>

            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ color: '#ffd700', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px', fontFamily: 'Cinzel, serif' }}>College</div>
              <div style={{ color: '#fff', fontWeight: 700 }}>{team.college}</div>
              {team.department && <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '2px' }}>{team.department}</div>}
            </div>

            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ color: '#ffd700', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px', fontFamily: 'Cinzel, serif' }}>Team Info</div>
              <div style={{ color: '#fff', fontWeight: 700 }}>{team.teamSize || 3} Members</div>
              <div style={{ color: '#60a5fa', fontSize: '12px', marginTop: '2px' }}>
                Points: <strong>{team.totalPoints || 0}</strong>
              </div>
            </div>
          </div>

          {/* Team Members */}
          {team.members && team.members.length > 0 && (
            <div style={{ marginTop: '20px', borderTop: '1px solid rgba(212,175,55,0.2)', paddingTop: '16px' }}>
              <div style={{ color: '#ffd700', fontSize: '12px', fontWeight: 700, marginBottom: '10px', fontFamily: 'Cinzel, serif' }}>
                Team Members:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                {team.members.map((m, idx) => (
                  <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ color: '#fff', fontWeight: 600 }}>✦ {m.name}</div>
                    <div style={{ color: '#94a3b8', fontSize: '12px' }}>{m.email}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
          <Link href="/rounds" className="btn-hogwarts-primary" style={{ textDecoration: 'none' }}>
            ⚡ View Tournament Rounds
          </Link>
          <Link href="/schedule" className="btn-hogwarts-secondary" style={{ textDecoration: 'none' }}>
            ⏳ View Schedule
          </Link>
          <Link href="/prizes" className="btn-hogwarts-secondary" style={{ textDecoration: 'none' }}>
            🏆 View Prizes
          </Link>
        </div>
      </div>
    </div>
  );
}

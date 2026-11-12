'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { TrophyIcon, SparklesIcon, SearchIcon } from '../../components/Icons';
import { getRegistrations, getActiveTeamSession, subscribeToStore } from '../../lib/store';
import { Registration } from '../../types';
import { INITIAL_REGISTRATIONS } from '../../lib/initialData';

export default function LeaderboardPage() {
  const [mounted, setMounted] = useState(false);
  const [registrations, setRegistrations] = useState<Registration[]>(INITIAL_REGISTRATIONS);
  const [activeTeam, setActiveTeam] = useState<Registration | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setMounted(true);
    const load = () => {
      setRegistrations(getRegistrations());
      setActiveTeam(getActiveTeamSession());
    };
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, []);

  // Filter registrations by search
  const filteredTeams = registrations
    .filter(r => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.teamName.toLowerCase().includes(q) ||
          r.leaderName.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.college.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundImage: `radial-gradient(ellipse at top, rgba(212, 175, 55, 0.1) 0%, rgba(7, 9, 19, 0.98) 70%), url('/hp-assets/schedule-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        backgroundAttachment: 'fixed',
        padding: '50px 20px 100px',
      }}
    >
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '45px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 20px',
              borderRadius: '20px',
              border: '1px solid rgba(255, 215, 0, 0.45)',
              background: 'rgba(255, 215, 0, 0.08)',
              color: '#ffd700',
              fontFamily: 'Cinzel, serif',
              fontSize: '12px',
              letterSpacing: '2px',
              marginBottom: '14px',
              textTransform: 'uppercase',
              fontWeight: 700,
            }}
          >
            <span>🏆 CODATHON 2K26 TOURNAMENT STANDINGS</span>
          </div>

          <h1
            className="font-cinzel ww-gold-title"
            style={{
              fontSize: 'clamp(32px, 5vw, 50px)',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '3px',
              margin: '0',
            }}
          >
            Tournament Leaderboard
          </h1>
          <p
            style={{
              color: '#e2d3b3',
              fontSize: '15px',
              fontFamily: "'Playfair Display', Georgia, serif",
              fontStyle: 'italic',
              marginTop: '10px',
            }}
          >
            Live rankings and scores of all participating wizarding teams across the 3 rounds
          </p>
        </div>

        {/* Search bar & Session banner */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
            <input
              type="text"
              placeholder="Search by Team Name, ID, or College..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(0, 0, 0, 0.55)',
                border: '1.5px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '10px',
                padding: '10px 14px 10px 38px',
                color: '#fff',
                fontSize: '13.5px',
                outline: 'none',
              }}
            />
            <span style={{ position: 'absolute', left: '12px', top: '10px', color: '#ffd700' }}>
              <SearchIcon size={16} />
            </span>
          </div>

          {activeTeam && (
            <div
              style={{
                padding: '8px 18px',
                background: 'rgba(212, 175, 55, 0.15)',
                border: '1px solid #ffd700',
                borderRadius: '12px',
                color: '#ffd700',
                fontFamily: 'Cinzel, serif',
                fontSize: '13px',
                fontWeight: 700,
              }}
            >
              Logged in as: <strong>{activeTeam.teamName}</strong> ({activeTeam.id})
            </div>
          )}
        </div>

        {/* Teams Table */}
        <div
          className="table-responsive-wrapper"
          style={{
            background: 'rgba(15, 20, 32, 0.95)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 10px 40px rgba(0,0,0,0.7)',
          }}
        >
          <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.5)', borderBottom: '1px solid rgba(212, 175, 55, 0.25)' }}>
                  <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px' }}>RANK</th>
                  <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px' }}>TEAM SQUAD</th>
                  <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px' }}>LEADER</th>
                  <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px' }}>COLLEGE / INSTITUTION</th>
                  <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px', textAlign: 'right' }}>TOTAL POINTS</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeams.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '40px 20px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' }}>
                      No teams registered yet. Enrolments are open in the <Link href="/register" style={{ color: '#ffd700', textDecoration: 'underline' }}>Enrol section</Link>.
                    </td>
                  </tr>
                ) : (
                  filteredTeams.map((team, idx) => (
                    <tr
                      key={team.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                        background: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)',
                      }}
                    >
                      <td style={{ padding: '14px 20px', color: idx < 3 ? '#ffd700' : '#94a3b8', fontWeight: 800, fontFamily: 'Cinzel, serif', fontSize: '14px' }}>
                        {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>{team.teamName}</div>
                        <div style={{ color: '#64748b', fontSize: '11px', fontFamily: 'monospace' }}>{team.id}</div>
                      </td>
                      <td style={{ padding: '14px 20px', color: '#cbd5e1', fontSize: '13px' }}>
                        {team.leaderName}
                      </td>
                      <td style={{ padding: '14px 20px', color: '#94a3b8', fontSize: '12px' }}>
                        {team.college}
                      </td>
                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <span
                          className="font-cinzel"
                          style={{
                            fontSize: '16px',
                            fontWeight: 900,
                            color: '#ffd700',
                          }}
                        >
                          {team.totalPoints || 0} pts
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

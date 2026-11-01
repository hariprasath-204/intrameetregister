'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getPrizes, subscribeToStore } from '../../lib/store';
import { PrizePosition } from '../../types';
import { SparklesIcon } from '../../components/Icons';

export default function WinningPrizePage() {
  const [prizes, setPrizes] = useState<PrizePosition[]>([]);

  useEffect(() => {
    const load = () => setPrizes(getPrizes());
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, []);

  const getRankTheme = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          glow: '#ffd700',
          badgeBg: 'rgba(255, 215, 0, 0.18)',
          border: '#ffd700',
          gradient: 'linear-gradient(135deg, rgba(255, 215, 0, 0.18) 0%, rgba(15, 18, 28, 0.95) 100%)',
          ribbon: 'GRAND CHAMPION',
          boxGlow: '0 0 35px rgba(255, 215, 0, 0.28)'
        };
      case 2:
        return {
          glow: '#c0c0c0',
          badgeBg: 'rgba(192, 192, 192, 0.18)',
          border: '#c0c0c0',
          gradient: 'linear-gradient(135deg, rgba(192, 192, 192, 0.15) 0%, rgba(15, 18, 28, 0.95) 100%)',
          ribbon: 'RUNNER UP',
          boxGlow: '0 0 25px rgba(192, 192, 192, 0.2)'
        };
      case 3:
        return {
          glow: '#cd7f32',
          badgeBg: 'rgba(205, 127, 50, 0.18)',
          border: '#cd7f32',
          gradient: 'linear-gradient(135deg, rgba(205, 127, 50, 0.15) 0%, rgba(15, 18, 28, 0.95) 100%)',
          ribbon: 'SECOND RUNNER UP',
          boxGlow: '0 0 25px rgba(205, 127, 50, 0.2)'
        };
      default:
        return {
          glow: '#a78bfa',
          badgeBg: 'rgba(167, 139, 250, 0.18)',
          border: '#a78bfa',
          gradient: 'linear-gradient(135deg, rgba(167, 139, 250, 0.12) 0%, rgba(15, 18, 28, 0.95) 100%)',
          ribbon: 'HONORARY AWARD',
          boxGlow: '0 0 20px rgba(167, 139, 250, 0.2)'
        };
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundImage: `radial-gradient(ellipse at top, rgba(212, 175, 55, 0.12) 0%, rgba(7, 9, 19, 0.98) 70%), url('/hp-assets/schedule-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        backgroundAttachment: 'fixed',
        padding: '50px 20px 100px',
      }}
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 24px',
              borderRadius: '20px',
              border: '1px solid rgba(255, 215, 0, 0.45)',
              background: 'rgba(255, 215, 0, 0.08)',
              color: '#ffd700',
              fontFamily: 'Cinzel, serif',
              fontSize: '13px',
              letterSpacing: '2px',
              marginBottom: '16px',
              textTransform: 'uppercase',
              fontWeight: 700,
            }}
          >
            <span>🏆 Department of Computer Application (UG & PG)</span>
          </div>

          <h1
            className="font-cinzel ww-gold-title"
            style={{
              fontSize: 'clamp(32px, 5vw, 54px)',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '3px',
              margin: '0',
            }}
          >
            Winning Prizes & Honours
          </h1>
        </div>

        {/* Prizes Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '28px',
            marginBottom: '60px',
          }}
        >
          {prizes.map((p) => {
            const theme = getRankTheme(p.rank);
            return (
              <div
                key={p.id}
                style={{
                  background: theme.gradient,
                  borderRadius: '18px',
                  border: `2px solid ${theme.border}`,
                  padding: '36px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: theme.boxGlow,
                  position: 'relative',
                  overflow: 'hidden',
                  backdropFilter: 'blur(10px)',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                }}
              >
                {/* Top Ribbon */}
                <div
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    padding: '4px 12px',
                    borderRadius: '8px',
                    background: theme.badgeBg,
                    border: `1px solid ${theme.border}`,
                    color: theme.glow,
                    fontFamily: 'Cinzel, serif',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '1px',
                  }}
                >
                  {theme.ribbon}
                </div>

                <div>
                  {/* Emblem / Crest */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '20px',
                    }}
                  >
                    <div
                      style={{
                        width: '180px',
                        height: '180px',
                        position: 'relative',
                        filter: `drop-shadow(0 0 20px ${theme.glow}90)`,
                      }}
                    >
                      <Image
                        src={p.crest || '/hp-assets/prize-first.png'}
                        alt={p.position}
                        fill
                        sizes="(max-width: 768px) 150px, 180px"
                        style={{ objectFit: 'contain' }}
                      />
                    </div>
                  </div>

                  {/* Position Title */}
                  <h3
                    className="font-cinzel"
                    style={{
                      fontSize: '22px',
                      fontWeight: 800,
                      color: theme.glow,
                      textAlign: 'center',
                      margin: '0 0 6px',
                      letterSpacing: '1px',
                    }}
                  >
                    {p.position}
                  </h3>

                  <div
                    style={{
                      textAlign: 'center',
                      fontSize: '13px',
                      color: '#94a3b8',
                      fontFamily: 'Cinzel, serif',
                      marginBottom: '22px',
                    }}
                  >
                    {p.title}
                  </div>

                  {/* Grand Cash Amount */}
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '16px 20px',
                      borderRadius: '12px',
                      background: 'rgba(0, 0, 0, 0.45)',
                      border: `1px dashed ${theme.border}`,
                      marginBottom: '26px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '11px',
                        color: '#94a3b8',
                        textTransform: 'uppercase',
                        letterSpacing: '2px',
                        fontFamily: 'Cinzel, serif',
                        marginBottom: '4px',
                      }}
                    >
                      Bounty Amount
                    </div>
                    <div
                      className="font-cinzel"
                      style={{
                        fontSize: '34px',
                        fontWeight: 900,
                        color: '#fff',
                        textShadow: `0 0 20px ${theme.glow}`,
                      }}
                    >
                      {p.prizeAmount}
                    </div>
                  </div>

                  {/* Perks List */}
                  <div style={{ marginBottom: '20px' }}>
                    <div
                      style={{
                        fontFamily: 'Cinzel, serif',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#cbd5e1',
                        letterSpacing: '1.5px',
                        textTransform: 'uppercase',
                        marginBottom: '10px',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                        paddingBottom: '6px',
                      }}
                    >
                      Prize Package & Honours
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {p.perks.map((perk, idx) => (
                        <li
                          key={idx}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '10px',
                            color: '#e2e8f0',
                            fontSize: '14px',
                            lineHeight: 1.6,
                            marginBottom: '8px',
                          }}
                        >
                          <span style={{ color: theme.glow, fontSize: '13px', marginTop: '2px' }}>✦</span>
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div
                  style={{
                    paddingTop: '16px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#64748b',
                    fontFamily: 'Cinzel, serif',
                  }}
                >
                  Admin Verified • ANJAC Dept. of Computer Application
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center' }}>
          <Link
            href="/register"
            className="btn-ww-primary"
            style={{
              padding: '16px 42px',
              fontSize: '15px',
              fontFamily: 'Cinzel, serif',
              letterSpacing: '2px',
              boxShadow: '0 0 30px rgba(255, 215, 0, 0.4)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <SparklesIcon size={18} />
            <span>ENROL YOUR SQUAD TO CLAIM THE PRIZE</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

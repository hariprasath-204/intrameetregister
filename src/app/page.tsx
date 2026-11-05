'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  WandIcon,
  ScrollIcon,
  TrophyIcon,
  CalendarIcon,
  MapPinIcon,
  UsersIcon
} from '../components/Icons';
import { CountdownTimer } from '../components/CountdownTimer';
import { getEventConfig, subscribeToStore } from '../lib/store';
import { INITIAL_EVENT_CONFIG } from '../lib/initialData';
import { EventConfig } from '../types';

export default function HomePage() {
  const [config, setConfig] = useState<EventConfig>(INITIAL_EVENT_CONFIG);

  useEffect(() => {
    const loadData = () => {
      setConfig(getEventConfig());
    };
    loadData();
    const unsub = subscribeToStore(loadData);
    return () => unsub();
  }, []);

  return (
    <div style={{ minHeight: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column', margin: 0, padding: 0 }}>
      {/* ================================================================
          HERO LANDING PAGE — ANJAC Parchment Crest + Codathon 2K27
          ================================================================ */}
      <section
        style={{
          position: 'relative',
          padding: '80px 20px 90px',
          textAlign: 'center',
          overflow: 'hidden',
          backgroundImage: `radial-gradient(ellipse at 50% 35%, rgba(10, 8, 16, 0.45) 0%, rgba(6, 7, 10, 0.88) 80%), url('/hp-assets/anjac-hero-bg.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderBottom: 'none',
          marginBottom: 0,
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ maxWidth: '1080px', margin: '0 auto', position: 'relative', zIndex: 10, width: '100%' }}>

          {/* Official Codathon 2K27 Wand Logo (Standalone with Golden Glow, No Black BG) */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <img
              src="/hp-assets/codathon-2k27-wand.png"
              alt="Codathon 2K27"
              style={{
                maxWidth: '680px',
                width: '94%',
                height: 'auto',
                filter: 'drop-shadow(0 0 25px rgba(255, 215, 0, 0.75)) drop-shadow(0 0 50px rgba(212, 175, 55, 0.5))',
                animation: 'candleFloat 6s ease-in-out infinite',
              }}
            />
          </div>

          {/* National level Codathon Pill */}
          <div style={{ marginBottom: '12px' }}>
            <span className="ww-category-badge" style={{ fontSize: '13px', letterSpacing: '3px', padding: '6px 22px' }}>
              ✦ NATIONAL LEVEL CODATHON 2K27 ✦
            </span>
          </div>

          {/* Department and College Banner */}
          <div style={{ marginBottom: '10px' }}>
            <span
              className="ww-category-badge"
              style={{
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(212,175,55,0.3)',
                color: '#e2e8f0',
                fontSize: '11.5px',
                letterSpacing: '1.5px',
                padding: '5px 16px',
              }}
            >
              DEPARTMENT OF COMPUTER APPLICATION (UG & PG) • AYYA NADAR JANAKI AMMAL COLLEGE
            </span>
          </div>

          {/* Slogan */}
          <p
            className="font-playfair"
            style={{
              fontSize: 'clamp(18px, 2.5vw, 26px)',
              fontStyle: 'italic',
              color: '#ffd700',
              maxWidth: '820px',
              margin: '18px auto 14px',
              lineHeight: 1.5,
              textShadow: '0 2px 14px rgba(0,0,0,0.95), 0 0 20px rgba(255,215,0,0.35)',
              fontWeight: 700,
            }}
          >
            &ldquo;Make a Record Or Break a Record&rdquo;
          </p>

          {/* Three Trials Summary Text */}
          <p
            style={{
              fontSize: 'clamp(14px, 1.6vw, 17px)',
              color: '#f1f5f9',
              maxWidth: '860px',
              margin: '0 auto 30px',
              lineHeight: 1.6,
              fontFamily: 'Cinzel, serif',
              letterSpacing: '0.8px',
              textShadow: '0 2px 10px rgba(0,0,0,0.85)',
            }}
          >
            Three trials, one Code Cup: cast your spells in <span style={{ color: '#ffd700', fontWeight: 700 }}>C++</span> and <span style={{ color: '#ffd700', fontWeight: 700 }}>Java</span>, survive the silent relay, win together.
          </p>

          {/* Event info strip */}
          <div style={{
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
            gap: '24px', color: '#d1c4a0', fontSize: '12.5px',
            fontFamily: 'Cinzel, serif', letterSpacing: '1.5px', marginBottom: '38px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <CalendarIcon size={16} style={{ color: '#ffd700' }} />
              <span>{config.dates.toUpperCase()}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <MapPinIcon size={16} style={{ color: '#ffd700' }} />
              <span>{config.venue.toUpperCase()}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <UsersIcon size={16} style={{ color: '#ffd700' }} />
              <span>TEAMS OF 3 MEMBERS</span>
            </div>
          </div>

          {/* Trio Character Illustration (Team of 3) */}
          <div style={{ display: 'flex', justifyContent: 'center', margin: '0 auto 24px' }}>
            <img
              src="/hp-assets/golden-trio.png"
              alt="Team of 3 Wizards"
              style={{
                maxWidth: '280px',
                width: '70%',
                height: 'auto',
                filter: 'drop-shadow(0 10px 25px rgba(0, 0, 0, 0.75)) drop-shadow(0 0 30px rgba(255, 215, 0, 0.25))',
              }}
            />
          </div>

          {/* Countdown */}
          <div>
            <CountdownTimer targetDate={config.eventStartDate} label="THE GREAT TOURNAMENT COMMENCES IN" />
          </div>

          {/* Enrol Call To Action Button */}
          <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'center' }}>
            <Link
              href="/register"
              className="btn-ww-primary"
              style={{
                fontSize: '15px',
                padding: '16px 42px',
                borderRadius: '8px',
                boxShadow: '0 8px 30px rgba(231, 202, 122, 0.45), 0 0 40px rgba(255, 215, 0, 0.3)',
                letterSpacing: '2px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
              }}
            >
              <span>⚡</span>
              <span>ENROL YOUR TEAM NOW</span>
              <WandIcon size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

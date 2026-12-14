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

    fetch('/api/event-config')
      .then(res => res.json())
      .then(data => {
        if (data.config) {
          setConfig(data.config);
          if (typeof window !== 'undefined') {
            localStorage.setItem('hogwarts_event_config', JSON.stringify(data.config));
          }
        }
      })
      .catch(() => { });

    const unsub = subscribeToStore(loadData);
    return () => unsub();
  }, []);

  return (
    <div style={{ minHeight: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column', margin: 0, padding: 0 }}>
      {/* ================================================================
          HERO LANDING PAGE — ANJAC Parchment Crest + Codathon 2K26
          ================================================================ */}
      <section
        className="hero-section-pad"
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
        <div style={{ maxWidth: '1280px', margin: '0 auto', position: 'relative', zIndex: 10, width: '100%' }}>

          {/* 1. College Name - Big Size */}
          <div style={{ marginBottom: '10px', width: '100%', overflow: 'hidden' }}>
            <h1
              className="font-cinzel hero-college-title"
              style={{
                fontSize: 'clamp(8.5px, 2.05vw, 27px)',
                fontWeight: 900,
                letterSpacing: 'clamp(0.2px, 0.12vw, 1.6px)',
                color: '#ffffff',
                textShadow: '0 0 25px rgba(255, 215, 0, 0.4), 0 3px 12px rgba(0, 0, 0, 0.95)',
                lineHeight: 1.25,
                margin: 0,
                whiteSpace: 'nowrap',
              }}
            >
              AYYA NADAR JANAKI AMMAL COLLEGE,SIVAKASI(AUTONOMOUS)
            </h1>
          </div>

          {/* 2. Department Name */}
          <div style={{ marginBottom: '16px' }}>
            <div
              className="font-cinzel"
              style={{
                fontSize: 'clamp(12px, 1.8vw, 17px)',
                fontWeight: 700,
                letterSpacing: '2px',
                color: '#e2e8f0',
                background: 'rgba(0, 0, 0, 0.65)',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                padding: '6px 22px',
                borderRadius: '9999px',
                display: 'inline-block',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.6)',
              }}
            >
              DEPARTMENT OF COMPUTER APPLICATION (UG &amp; PG)
            </div>
          </div>

          {/* 3. One Day IntraCodathon Meet */}
          <div style={{ marginBottom: '24px' }}>
            <span
              className="font-cinzel"
              style={{
                fontSize: 'clamp(16px, 2.4vw, 24px)',
                fontWeight: 900,
                letterSpacing: '4px',
                color: '#ffd700',
                textShadow: '0 0 20px rgba(255, 215, 0, 0.6), 0 2px 10px rgba(0, 0, 0, 0.9)',
                display: 'inline-block',
                borderBottom: '2px solid rgba(255, 215, 0, 0.6)',
                paddingBottom: '4px',
              }}
            >
              ✦ ONE DAY INTRACODATHON 2k26 ✦
            </span>
          </div>

          {/* 4. Official Codathon 2K26 Wand Logo Image */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '26px' }}>
            <img
              src="/hp-assets/codathon-2k26-logo.png"
              alt="Codathon 2K26"
              style={{
                maxWidth: '720px',
                width: '95%',
                height: 'auto',
                filter: 'drop-shadow(0 0 25px rgba(255, 215, 0, 0.75)) drop-shadow(0 0 50px rgba(212, 175, 55, 0.5))',
                animation: 'candleFloat 6s ease-in-out infinite',
              }}
            />
          </div>

          {/* Trio Character Illustration (Team of 3) - Larger size */}
          <div style={{ display: 'flex', justifyContent: 'center', margin: '10px auto 28px' }}>
            <img
              src="/hp-assets/golden-trio.png"
              alt="Team of 3 Coders"
              style={{
                maxWidth: '420px',
                width: '88%',
                height: 'auto',
                filter: 'drop-shadow(0 15px 35px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 35px rgba(255, 215, 0, 0.35))',
                animation: 'candleFloat 5s ease-in-out infinite',
              }}
            />
          </div>

          {/* Countdown Clock */}
          <div>
            <CountdownTimer targetDate={config.eventStartDate} label="THE GREAT TOURNAMENT COMMENCES IN" />
          </div>

          {/* Event Date - Positioned Under The Time Clock */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '18px',
              margin: '28px auto 0',
              maxWidth: '850px',
              width: '100%',
              padding: '0 12px',
            }}
          >
            {/* Left ornamental divider */}
            <div
              className="date-ornament-line"
              style={{
                flex: 1,
                height: '2px',
                background: 'linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.6))',
              }}
            />

            <div
              className="hero-date-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                background: 'linear-gradient(135deg, rgba(20, 24, 38, 0.95) 0%, rgba(10, 12, 22, 0.98) 100%)',
                border: '1.5px solid rgba(255, 215, 0, 0.55)',
                boxShadow: '0 0 25px rgba(255, 215, 0, 0.25), 0 8px 24px rgba(0, 0, 0, 0.8)',
                padding: '12px 28px',
                borderRadius: '12px',
                maxWidth: '100%',
              }}
            >
              <CalendarIcon size={22} style={{ color: '#ffd700', flexShrink: 0 }} />
              <span
                className="font-cinzel"
                style={{
                  color: '#ffd700',
                  fontSize: 'clamp(14px, 2vw, 20px)',
                  fontWeight: 900,
                  letterSpacing: '2px',
                  textShadow: '0 0 12px rgba(255, 215, 0, 0.5)',
                }}
              >
                {config.dates.toUpperCase()}
              </span>
            </div>

            {/* Right ornamental divider */}
            <div
              className="date-ornament-line"
              style={{
                flex: 1,
                height: '2px',
                background: 'linear-gradient(90deg, rgba(255, 215, 0, 0.6), transparent)',
              }}
            />
          </div>

          {/* Enrol Call To Action Button */}
          <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'center', padding: '0 12px' }}>
            <Link
              href="/register"
              className="btn-ww-primary hero-cta-btn"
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

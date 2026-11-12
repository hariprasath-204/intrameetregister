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

          {/* Official Codathon 2K26 Wand Logo */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '22px' }}>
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

          {/* National Level Codathon Title - Increased size */}
          <div style={{ marginBottom: '16px' }}>
            <span
              className="font-cinzel"
              style={{
                fontSize: 'clamp(18px, 2.8vw, 28px)',
                fontWeight: 900,
                letterSpacing: '4px',
                color: '#ffd700',
                textShadow: '0 0 20px rgba(255, 215, 0, 0.6), 0 2px 10px rgba(0, 0, 0, 0.9)',
                display: 'inline-block',
                borderBottom: '2px solid rgba(255, 215, 0, 0.6)',
                paddingBottom: '6px',
              }}
            >
              ✦ NATIONAL LEVEL CODATHON ✦
            </span>
          </div>

          {/* Split into Two: College Name, then Department */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center', marginBottom: '28px' }}>
            <div
              className="font-cinzel"
              style={{
                fontSize: 'clamp(15px, 2.2vw, 22px)',
                fontWeight: 800,
                letterSpacing: '2px',
                color: '#f8fafc',
                textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)',
                lineHeight: 1.3,
              }}
            >
              AYYA NADAR JANAKI AMMAL COLLEGE
            </div>
            <div
              className="font-cinzel"
              style={{
                fontSize: 'clamp(12px, 1.6vw, 16px)',
                fontWeight: 700,
                letterSpacing: '1.5px',
                color: '#cbd5e1',
                background: 'rgba(0, 0, 0, 0.55)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                padding: '6px 20px',
                borderRadius: '9999px',
                display: 'inline-block',
              }}
            >
              DEPARTMENT OF COMPUTER APPLICATION (UG &amp; PG)
            </div>
          </div>

          {/* Event Date - Prominent, larger, with left & right wings utilizing empty sides */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '18px',
              margin: '0 auto 34px',
              maxWidth: '850px',
              width: '100%',
              padding: '0 12px',
            }}
          >
            {/* Left ornamental divider utilizing left side */}
            <div
              style={{
                flex: 1,
                height: '2px',
                background: 'linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.6))',
              }}
            />

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                background: 'linear-gradient(135deg, rgba(20, 24, 38, 0.95) 0%, rgba(10, 12, 22, 0.98) 100%)',
                border: '1.5px solid rgba(255, 215, 0, 0.55)',
                boxShadow: '0 0 25px rgba(255, 215, 0, 0.25), 0 8px 24px rgba(0, 0, 0, 0.8)',
                padding: '12px 28px',
                borderRadius: '12px',
              }}
            >
              <CalendarIcon size={22} style={{ color: '#ffd700' }} />
              <span
                className="font-cinzel"
                style={{
                  color: '#ffd700',
                  fontSize: 'clamp(15px, 2vw, 20px)',
                  fontWeight: 900,
                  letterSpacing: '2.5px',
                  textShadow: '0 0 12px rgba(255, 215, 0, 0.5)',
                }}
              >
                {config.dates.toUpperCase()}
              </span>
            </div>

            {/* Right ornamental divider utilizing right side */}
            <div
              style={{
                flex: 1,
                height: '2px',
                background: 'linear-gradient(90deg, rgba(255, 215, 0, 0.6), transparent)',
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

      {/* ─── Harry Potter Themed FAQ & Real College Map Section ─── */}
      <section
        id="help"
        style={{
          position: 'relative',
          padding: '90px 20px 100px',
          backgroundImage: `radial-gradient(ellipse at 50% 20%, rgba(10, 14, 26, 0.88) 0%, rgba(4, 6, 14, 0.98) 85%), url('/hp-assets/rounds-bg.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          borderTop: '2px solid rgba(212, 175, 55, 0.35)',
          overflow: 'hidden',
        }}
      >
        {/* Subtle magical vignette ambient glow */}
        <div
          style={{
            position: 'absolute',
            top: '-150px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '600px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(255, 215, 0, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ maxWidth: '1140px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
          {/* Section Header */}
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h2
              className="font-cinzel gold-gradient-text"
              style={{
                fontSize: 'clamp(28px, 4.5vw, 44px)',
                fontWeight: 900,
                letterSpacing: '1px',
                textShadow: '0 4px 18px rgba(0,0,0,0.9)',
              }}
            >
              Frequently Asked Questions
            </h2>
            <p
              style={{
                color: '#e2d3b3',
                fontSize: '14.5px',
                fontFamily: "'Playfair Display', Georgia, serif",
                fontStyle: 'italic',
                maxWidth: '680px',
                margin: '8px auto 0',
                lineHeight: 1.6,
              }}
            >
              Everything you must know before participating in Codathon 2K27.
            </p>
          </div>

          {/* FAQ Parchment Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '22px',
              marginBottom: '60px',
            }}
          >
            {(config.faqs && config.faqs.length > 0 ? config.faqs : [
              {
                id: "faq-1",
                question: "Who is eligible to participate?",
                answer: "B.Sc (CS/IT/BCA), B.Tech, BE, MCA, and M.Sc students from recognized colleges and universities across the nation are eligible. Valid college ID card is mandatory on the event day.",
              },
              {
                id: "faq-2",
                question: "What is the team size requirement?",
                answer: "Teams must consist of STRICTLY 3 members. Individual registrations or teams with 2 or 4 members are not permitted under the Tournament Code of Conduct.",
              },
              {
                id: "faq-3",
                question: "Which programming languages are permitted?",
                answer: "Only C++ and Java are permitted across all three rounds. Python, JavaScript, and other languages are strictly barred by the Grand Adjudicators.",
              },
              {
                id: "faq-4",
                question: "What are the 3 rounds?",
                answer: "Round 1 is 'The Algorithm Sprint' (individual problem solving). Round 2 is 'The Silent Relay' (sequential relay coding without verbal handover). Round 3 is 'The Code Siege' (3-member full collaborative problem solving).",
              },
              {
                id: "faq-5",
                question: "What is the team registration capacity?",
                answer: "Registration is strictly capped at 200 teams (600 participants total). Once 200 approved teams are registered, registrations will automatically lock.",
              },
              {
                id: "faq-6",
                question: "What should participants bring on event day?",
                answer: "Your college ID card and your registration reference (Registration ID). Systems will be provided at the PG Lab. Laptops are not required.",
              },
            ]).map((item, idx) => (
              <div
                key={item.id || idx}
                style={{
                  background: 'linear-gradient(145deg, rgba(16, 20, 36, 0.95) 0%, rgba(9, 12, 22, 0.98) 100%)',
                  border: '1.5px solid rgba(212, 175, 55, 0.35)',
                  borderRadius: '16px',
                  padding: '24px 22px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 15px rgba(212, 175, 55, 0.1)',
                  position: 'relative',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                }}
              >
                {/* Gold corner accent */}
                <div style={{ position: 'absolute', top: '8px', right: '12px', fontSize: '10px', color: '#ffd700', opacity: 0.6 }}>✦</div>

                <div
                  className="font-cinzel"
                  style={{
                    fontSize: '14.5px',
                    fontWeight: 800,
                    color: '#ffd700',
                    marginBottom: '10px',
                    lineHeight: 1.45,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                  }}
                >
                  <span style={{ color: '#ffd700', flexShrink: 0 }}>⚡</span>
                  <span>{item.question}</span>
                </div>
                <p
                  style={{
                    color: '#cbd5e1',
                    fontSize: '13.5px',
                    lineHeight: 1.65,
                    margin: 0,
                    paddingLeft: '22px',
                  }}
                >
                  {item.answer}
                </p>
              </div>
            ))}
          </div>

          {/* ── Real Google Map of Ayya Nadar Janaki Ammal College ── */}
          <div
            style={{
              background: 'linear-gradient(160deg, rgba(20, 24, 42, 0.97) 0%, rgba(10, 12, 24, 0.99) 100%)',
              border: '2px solid #ffd700',
              borderRadius: '20px',
              padding: '30px 26px',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 35px rgba(212, 175, 55, 0.25)',
              position: 'relative',
            }}
          >
            {/* Castle Header for Map */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
                marginBottom: '20px',
                borderBottom: '1px solid rgba(212, 175, 55, 0.3)',
                paddingBottom: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <img
                  src="/hp-assets/anjac-logo.png"
                  alt="ANJAC College Logo"
                  style={{
                    width: '46px',
                    height: '46px',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.6))',
                  }}
                />
                <div>
                  <div className="font-cinzel" style={{ fontSize: '18px', fontWeight: 900, color: '#ffd700' }}>
                    Tournament Grounds • ANJAC PG Lab
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
                    Ayya Nadar Janaki Ammal College (Autonomous), Sivakasi, Tamil Nadu
                  </div>
                </div>
              </div>

              <a
                href="https://maps.google.com/?q=Ayya+Nadar+Janaki+Ammal+College+Sivakasi"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'linear-gradient(135deg, #d4af37, #ffd700)',
                  color: '#111827',
                  borderRadius: '8px',
                  padding: '10px 20px',
                  fontSize: '13px',
                  fontWeight: 800,
                  fontFamily: 'Cinzel, serif',
                  textDecoration: 'none',
                  boxShadow: '0 4px 15px rgba(212, 175, 55, 0.4)',
                }}
              >
                <MapPinIcon size={15} />
                <span>Open in Google Maps App ↗</span>
              </a>
            </div>

            {/* Embedded Live Google Map */}
            <div
              style={{
                width: '100%',
                height: '380px',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1.5px solid rgba(212, 175, 55, 0.4)',
                boxShadow: 'inset 0 0 20px rgba(0,0,0,0.8)',
                background: '#0a0d18',
              }}
            >
              <iframe
                title="Ayya Nadar Janaki Ammal College Location Map"
                src={config.mapEmbedUrl || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3936.565158671846!2d77.77884247576595!3d9.459957382103444!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06cf1ff8f24b07%3A0xcda6b73a5a4c5ce7!2sAyya%20Nadar%20Janaki%20Ammal%20College!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Department accreditation strip below map */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '16px',
                marginTop: '20px',
                paddingTop: '16px',
                borderTop: '1px solid rgba(212, 175, 55, 0.2)',
                fontSize: '12.5px',
                color: '#cbd5e1',
              }}
            >
              <div>
                <strong style={{ color: '#ffd700' }}>Host Institution:</strong>
                <div>Ayya Nadar Janaki Ammal College (Autonomous), Sivakasi</div>
              </div>
              <div>
                <strong style={{ color: '#ffd700' }}>Organizing Department:</strong>
                <div>Dept. of Computer Application (UG & PG)</div>
              </div>
              <div>
                <strong style={{ color: '#ffd700' }}>Direct Contact:</strong>
                <div>📞 {config.contactPhone || "+91 94420 00000"}</div>
                <div>✉️ {config.contactEmail || "admissions@anjac.ac.in"}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

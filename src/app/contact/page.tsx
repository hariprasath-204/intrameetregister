'use client';

import React, { useEffect, useState } from 'react';
import { getEventConfig, subscribeToStore } from '../../lib/store';
import { EventConfig, ContactPerson } from '../../types';
import { INITIAL_EVENT_CONFIG } from '../../lib/initialData';
import Link from 'next/link';

// Simple SVG Icons
const PhoneIcon = ({ size = 16, style }: { size?: number; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

const MailIcon = ({ size = 16, style }: { size?: number; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <rect width="20" height="16" x="2" y="4" rx="2"/>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
);

const MapPinIcon = ({ size = 16, style }: { size?: number; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const CATEGORY_ICONS: Record<string, string> = {
  'Registration & Payment': '💳',
  'Venue & Transport': '🏛️',
  'Event & Rounds': '⚡',
  'General Enquiry': '💬',
};

export default function ContactPage() {
  const [config, setConfig] = useState<EventConfig>(INITIAL_EVENT_CONFIG);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    const load = () => {
      const c = getEventConfig();
      setConfig(c);
    };
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, []);

  const contacts: ContactPerson[] = config.contacts || [];

  // Distinct categories
  const categories = ['All', ...Array.from(new Set(contacts.map(c => c.category)))];

  const filteredContacts = activeCategory === 'All'
    ? contacts
    : contacts.filter(c => c.category === activeCategory);

  // Group by category
  const groupedContacts = filteredContacts.reduce<Record<string, ContactPerson[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 120px)',
        backgroundImage: `radial-gradient(ellipse at 50% 20%, rgba(10, 14, 28, 0.85) 0%, rgba(4, 6, 14, 0.98) 85%), url('/hp-assets/anjac-hero-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        padding: '50px 24px 80px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '820px', marginBottom: '36px' }}>
        <span
          className="ww-category-badge"
          style={{
            fontSize: '12.5px',
            letterSpacing: '3px',
            padding: '6px 24px',
            background: 'rgba(0,0,0,0.65)',
            border: '1px solid #ffd700',
            boxShadow: '0 0 15px rgba(255, 215, 0, 0.3)',
            display: 'inline-block',
            marginBottom: '16px',
          }}
        >
          ✦ CODATHON 2K26 ✦
        </span>

        <h1
          className="font-cinzel gold-gradient-text"
          style={{
            fontSize: '38px',
            fontWeight: 900,
            letterSpacing: '2px',
            margin: '0 0 12px',
            textShadow: '0 0 30px rgba(255,215,0,0.3)',
            textTransform: 'uppercase',
          }}
        >
          Contact &amp; Help Desk
        </h1>

        <p
          className="font-cinzel"
          style={{
            color: '#e2e8f0',
            fontSize: '14px',
            lineHeight: 1.6,
            margin: '0 0 6px',
            letterSpacing: '0.8px',
          }}
        >
          AYYA NADAR JANAKI AMMAL COLLEGE (AUTONOMOUS) • SIVAKASI
        </p>
        <p
          className="font-cinzel"
          style={{
            color: '#cbd5e1',
            fontSize: '12.5px',
            margin: '0 0 24px',
            letterSpacing: '0.6px',
          }}
        >
          DEPARTMENT OF COMPUTER APPLICATION (UG &amp; PG)
        </p>

        {/* Category Filter Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '10px',
            marginTop: '10px',
          }}
        >
          {categories.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className="font-cinzel"
                style={{
                  background: isSelected
                    ? 'linear-gradient(135deg, #d4af37, #ffd700)'
                    : 'rgba(16, 20, 36, 0.85)',
                  color: isSelected ? '#111827' : '#cbd5e1',
                  border: isSelected ? '1.5px solid #ffd700' : '1px solid rgba(212, 175, 55, 0.35)',
                  borderRadius: '9999px',
                  padding: '7px 18px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  letterSpacing: '0.8px',
                  boxShadow: isSelected ? '0 0 15px rgba(212, 175, 55, 0.4)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                {cat !== 'All' && CATEGORY_ICONS[cat] && `${CATEGORY_ICONS[cat]} `}
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Container of Contacts */}
      <div
        style={{
          width: '100%',
          maxWidth: '1100px',
          display: 'flex',
          flexDirection: 'column',
          gap: '36px',
        }}
      >
        {contacts.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 24px',
              background: 'linear-gradient(160deg, rgba(16, 20, 38, 0.94) 0%, rgba(9, 12, 24, 0.98) 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.35)',
              borderRadius: '20px',
              boxShadow: '0 15px 40px rgba(0, 0, 0, 0.7)',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
            <h3
              className="font-cinzel"
              style={{ color: '#ffd700', fontSize: '20px', fontWeight: 800, margin: '0 0 8px' }}
            >
              Contact Details Coming Soon
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>
              Contact information will be updated by the admin before the event.
            </p>
          </div>
        )}

        {Object.entries(groupedContacts).map(([categoryName, personList]) => (
          <div
            key={categoryName}
            style={{
              background: 'linear-gradient(160deg, rgba(16, 20, 38, 0.94) 0%, rgba(9, 12, 24, 0.98) 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.35)',
              borderRadius: '20px',
              padding: '28px 24px 32px',
              boxShadow: '0 15px 40px rgba(0, 0, 0, 0.7), 0 0 20px rgba(212, 175, 55, 0.1)',
            }}
          >
            {/* Category Title */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                borderBottom: '1px solid rgba(212, 175, 55, 0.25)',
                paddingBottom: '16px',
                marginBottom: '22px',
              }}
            >
              <span style={{ fontSize: '24px' }}>{CATEGORY_ICONS[categoryName] || '📌'}</span>
              <div>
                <h2
                  className="font-cinzel"
                  style={{
                    fontSize: '19px',
                    fontWeight: 900,
                    color: '#ffd700',
                    margin: 0,
                    letterSpacing: '1px',
                  }}
                >
                  Contact For {categoryName}
                </h2>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '2px' }}>
                  Dedicated Faculty &amp; Student Helpdesk
                </div>
              </div>
            </div>

            {/* Grid of Persons */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '18px',
              }}
            >
              {personList.map((person) => {
                const isFaculty = person.role.toLowerCase().includes('faculty');
                return (
                  <div
                    key={person.id}
                    style={{
                      background: 'rgba(7, 9, 18, 0.8)',
                      border: isFaculty
                        ? '1px solid rgba(212, 175, 55, 0.5)'
                        : '1px solid rgba(148, 163, 184, 0.25)',
                      borderRadius: '14px',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative',
                      boxShadow: '0 6px 18px rgba(0, 0, 0, 0.5)',
                    }}
                  >
                    <div>
                      {/* Role Pill */}
                      <span
                        className="font-cinzel"
                        style={{
                          display: 'inline-block',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          letterSpacing: '1px',
                          background: isFaculty
                            ? 'rgba(212, 175, 55, 0.18)'
                            : 'rgba(59, 130, 246, 0.18)',
                          color: isFaculty ? '#ffd700' : '#60a5fa',
                          border: isFaculty
                            ? '1px solid rgba(212, 175, 55, 0.4)'
                            : '1px solid rgba(59, 130, 246, 0.4)',
                          marginBottom: '10px',
                          textTransform: 'uppercase',
                        }}
                      >
                        {person.role}
                      </span>

                      {/* Name */}
                      <h3
                        className="font-cinzel"
                        style={{
                          fontSize: '16px',
                          fontWeight: 800,
                          color: '#ffffff',
                          margin: '0 0 4px',
                          letterSpacing: '0.5px',
                        }}
                      >
                        {person.name}
                      </h3>

                      {/* Designation */}
                      {person.designation && (
                        <div
                          style={{
                            color: '#94a3b8',
                            fontSize: '12px',
                            lineHeight: 1.45,
                            marginBottom: '16px',
                          }}
                        >
                          {person.designation}
                        </div>
                      )}
                    </div>

                    {/* Action buttons (Call / Email) */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        marginTop: '12px',
                        paddingTop: '12px',
                        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                      }}
                    >
                      {/* Phone button */}
                      <a
                        href={`tel:${person.phone}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.15), rgba(255, 215, 0, 0.08))',
                          border: '1px solid rgba(212, 175, 55, 0.4)',
                          borderRadius: '8px',
                          padding: '8px 14px',
                          color: '#ffd700',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          textDecoration: 'none',
                          transition: 'background 0.2s ease',
                        }}
                        className="hover:border-yellow-400"
                      >
                        <PhoneIcon size={14} style={{ color: '#ffd700', flexShrink: 0 }} />
                        <span>{person.phone}</span>
                      </a>

                      {/* Email if provided */}
                      {person.email && (
                        <a
                          href={`mailto:${person.email}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            background: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            borderRadius: '8px',
                            padding: '8px 14px',
                            color: '#cbd5e1',
                            fontSize: '11.5px',
                            textDecoration: 'none',
                            wordBreak: 'break-all',
                          }}
                          className="hover:border-slate-400"
                        >
                          <MailIcon size={13} style={{ color: '#94a3b8', flexShrink: 0 }} />
                          <span>{person.email}</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* ── College Location Map Card ── */}
        <div
          style={{
            background: 'linear-gradient(160deg, rgba(20, 24, 42, 0.97) 0%, rgba(10, 12, 24, 0.99) 100%)',
            border: '2px solid #ffd700',
            borderRadius: '20px',
            padding: '28px 24px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 35px rgba(212, 175, 55, 0.25)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '18px',
              borderBottom: '1px solid rgba(212, 175, 55, 0.3)',
              paddingBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <img
                src="/hp-assets/anjac-logo.png"
                alt="ANJAC Logo"
                style={{ width: '44px', height: '44px', objectFit: 'contain' }}
              />
              <div>
                <div className="font-cinzel" style={{ fontSize: '17px', fontWeight: 900, color: '#ffd700' }}>
                  Venue Location • ANJAC PG Lab
                </div>
                <div style={{ color: '#94a3b8', fontSize: '12.5px', marginTop: '2px' }}>
                  Ayya Nadar Janaki Ammal College (Autonomous), Sivakasi, Tamil Nadu
                </div>
              </div>
            </div>

            <a
              href="https://www.google.com/maps/place/Ayya+Nadar+Janaki+Ammal+College/@9.4715343,77.7487698,15.95z/data=!4m6!3m5!1s0x3b06cf85d5a9c21d:0xa3062c58f8f3bdb!8m2!3d9.4720056!4d77.7510166!16s%2Fm%2F047qr_5"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #d4af37, #ffd700)',
                color: '#111827',
                borderRadius: '8px',
                padding: '9px 18px',
                fontSize: '12.5px',
                fontWeight: 800,
                fontFamily: 'Cinzel, serif',
                textDecoration: 'none',
                boxShadow: '0 4px 15px rgba(212, 175, 55, 0.4)',
              }}
            >
              <MapPinIcon size={14} />
              <span>Open in Google Maps App ↗</span>
            </a>
          </div>

          <div
            className="map-embed-container"
            style={{
              width: '100%',
              height: '340px',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1.5px solid rgba(212, 175, 55, 0.4)',
            }}
          >
            <iframe
              title="ANJAC College Map"
              src={config.mapEmbedUrl || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15746.260634687445!2d77.7487698!3d9.4715343!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06cf85d5a9c21d%3A0xa3062c58f8f3bdb!2sAyya%20Nadar%20Janaki%20Ammal%20College!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"}
              width="100%"
              height="100%"
              style={{ border: 0, width: '100%', height: '100%', display: 'block' }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}


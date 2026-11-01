'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ClockIcon, CalendarIcon, MapPinIcon, WandIcon } from '../../components/Icons';
import { getSchedule, subscribeToStore } from '../../lib/store';
import { ScheduleItem } from '../../types';
import { INITIAL_SCHEDULE } from '../../lib/initialData';

export default function SchedulePage() {
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>(INITIAL_SCHEDULE);

  useEffect(() => {
    const load = () => setScheduleItems(getSchedule());
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, []);

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 120px)',
        backgroundImage: `radial-gradient(ellipse at 50% 25%, rgba(6, 8, 16, 0.72) 0%, rgba(4, 5, 12, 0.94) 85%), url('/hp-assets/schedule-bg.jpg')`,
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
      <div style={{ textAlign: 'center', maxWidth: '750px', marginBottom: '40px' }}>
        <span
          className="ww-category-badge"
          style={{
            fontSize: '12.5px',
            letterSpacing: '3px',
            padding: '6px 22px',
            background: 'rgba(0,0,0,0.65)',
            border: '1px solid #ffd700',
            boxShadow: '0 0 15px rgba(255, 215, 0, 0.3)',
            display: 'inline-block',
            marginBottom: '16px',
          }}
        >
          ✦ CODATHON 2K27 ✦
        </span>

        <h1
          className="font-cinzel gold-gradient-text"
          style={{
            fontSize: '38px',
            fontWeight: 900,
            letterSpacing: '2px',
            margin: '0 0 10px',
            textShadow: '0 0 30px rgba(255,215,0,0.3)',
          }}
        >
          Event Schedule &amp; Timeline
        </h1>

        <p
          style={{
            color: '#ffd700',
            fontFamily: "'Playfair Display', serif",
            fontStyle: 'italic',
            fontSize: '17px',
            margin: '0 0 18px',
          }}
        >
          “Make a Record Or Break a Record”
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '24px',
            color: '#d1c4a0',
            fontSize: '13px',
            fontFamily: 'Cinzel, serif',
            letterSpacing: '1px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalendarIcon size={16} style={{ color: '#ffd700' }} />
            <span>January 10, 2027</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPinIcon size={16} style={{ color: '#ffd700' }} />
            <span>PG Lab, Ayya Nadar Janaki Ammal College</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClockIcon size={16} style={{ color: '#ffd700' }} />
            <span>Full Day • 08:30 AM to 05:45 PM</span>
          </div>
        </div>
      </div>

      {/* Timeline items */}
      <div
        style={{
          width: '100%',
          maxWidth: '860px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          position: 'relative',
        }}
      >
        {scheduleItems.map((item, idx) => (
          <div
            key={idx}
            style={{
              background: 'linear-gradient(145deg, rgba(16, 20, 36, 0.92) 0%, rgba(9, 11, 22, 0.96) 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.35)',
              borderRadius: '16px',
              padding: '22px 26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 12px 30px rgba(0, 0, 0, 0.7)',
              transition: 'transform 0.25s ease, border-color 0.25s ease',
            }}
            className="hover:border-yellow-400 hover:-translate-y-1"
          >
            {/* Left Info: Icon or Image */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
              {item.image ? (
                <div
                  style={{
                    width: '84px',
                    height: '84px',
                    borderRadius: '14px',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1.5px solid rgba(212, 175, 55, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    overflow: 'hidden',
                    boxShadow: '0 0 18px rgba(255, 215, 0, 0.25)',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '12px',
                    background: 'rgba(212, 175, 55, 0.12)',
                    border: '1px solid #ffd700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '26px',
                    flexShrink: 0,
                    boxShadow: '0 0 14px rgba(255, 215, 0, 0.2)',
                  }}
                >
                  {item.icon}
                </div>
              )}

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <span
                    className="font-cinzel"
                    style={{
                      color: '#ffd700',
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '1px',
                    }}
                  >
                    {item.time}
                  </span>
                  <span
                    style={{
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(212, 175, 55, 0.4)',
                      color: '#e2e8f0',
                      fontSize: '11px',
                      padding: '2px 10px',
                      borderRadius: '9999px',
                      fontWeight: 600,
                    }}
                  >
                    {item.badge}
                  </span>
                </div>

                <h3
                  className="font-cinzel"
                  style={{
                    color: '#ffffff',
                    fontSize: '17px',
                    fontWeight: 700,
                    margin: '0 0 4px',
                  }}
                >
                  {item.title}
                </h3>

                <p
                  style={{
                    color: '#cbd5e1',
                    fontSize: '13px',
                    margin: 0,
                    lineHeight: 1.5,
                  }}
                >
                  {item.desc}
                </p>
              </div>
            </div>

            {/* Action button if trial */}
            {item.link && (
              <Link
                href={item.link}
                className="btn-ww-primary"
                style={{
                  flexShrink: 0,
                  fontSize: '12px',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  whiteSpace: 'nowrap',
                }}
              >
                <WandIcon size={14} />
                <span>View Details</span>
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}


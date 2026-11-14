'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { checkAdminAuth, subscribeToStore } from '../lib/store';

export const Footer: React.FC = () => {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const load = () => {
      setIsAdmin(checkAdminAuth() || (typeof window !== 'undefined' && localStorage.getItem('hogwarts_admin_auth') === 'granted'));
    };
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, [pathname]);

  // Hide the public landing footer when Admin is logged in or on /admin
  if (isAdmin || pathname?.startsWith('/admin') || pathname?.startsWith('/desk')) {
    return null;
  }

  return (
    <footer
      style={{
        background: 'linear-gradient(180deg, #090c1a 0%, #05060d 100%)',
        borderTop: '1px solid rgba(212, 175, 55, 0.35)',
        marginTop: 0,
        width: '100%',
        position: 'relative',
        zIndex: 20,
        boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.8)',
      }}
    >
      {/* Top golden accent line */}
      <div
        style={{
          height: '2px',
          width: '100%',
          background: 'linear-gradient(90deg, transparent 0%, #d4af37 20%, #ffd700 50%, #d4af37 80%, transparent 100%)',
        }}
      />

      <div
        style={{
          width: '100%',
          padding: '44px 36px 28px',
          boxSizing: 'border-box',
        }}
      >
        {/* Main 4-column layout spanning the entire width */}
        <div
          className="footer-grid-responsive"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(260px, 1.4fr) minmax(260px, 1.6fr) minmax(200px, 1.1fr) minmax(180px, 1fr)',
            gap: '36px',
            alignItems: 'start',
            marginBottom: '36px',
          }}
        >
          {/* Col 1: Codathon Branding & Department Info */}
          <div>
            <h3
              className="font-cinzel"
              style={{
                fontSize: '18px',
                fontWeight: 800,
                color: '#ffd700',
                letterSpacing: '1.5px',
                textTransform: 'uppercase',
                margin: '0 0 12px 0',
                textShadow: '0 0 12px rgba(255, 215, 0, 0.4)',
              }}
            >
              CODATHON 2K26
            </h3>
            <p
              className="font-cinzel"
              style={{
                fontSize: '12.5px',
                color: '#e2e8f0',
                fontWeight: 700,
                letterSpacing: '0.8px',
                margin: '0 0 8px 0',
                lineHeight: 1.5,
              }}
            >
              Ayya Nadar Janaki Ammal College (Autonomous)
            </p>
            <p
              className="font-cinzel"
              style={{
                fontSize: '12px',
                color: '#cbd5e1',
                fontWeight: 600,
                letterSpacing: '0.6px',
                margin: '0 0 10px 0',
                lineHeight: 1.5,
              }}
            >
              Department of Computer Application (UG &amp; PG)
            </p>
            <p
              style={{
                margin: 0,
                lineHeight: 1.6,
              }}
            >
              <span style={{ color: '#d1c4a0', fontStyle: 'italic', fontFamily: 'Playfair Display, serif', fontSize: '13px' }}>
                &ldquo;Make a Record Or Break a Record&rdquo;
              </span>
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4
              className="font-cinzel"
              style={{
                fontSize: '15px',
                fontWeight: 700,
                color: '#ffd700',
                letterSpacing: '1px',
                margin: '0 0 14px 0',
                textShadow: '0 0 10px rgba(255, 215, 0, 0.3)',
              }}
            >
              Quick Links
            </h4>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                fontSize: '13px',
              }}
            >
              <li>
                <Link
                  href="/"
                  style={{
                    color: '#d1d5db',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'Cinzel, serif',
                  }}
                  className="hover:text-yellow-400"
                >
                  <span style={{ color: '#ffd700' }}>✦</span>
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/rounds"
                  style={{
                    color: '#d1d5db',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'Cinzel, serif',
                  }}
                  className="hover:text-yellow-400"
                >
                  <span style={{ color: '#ffd700' }}>✦</span>
                  Rounds
                </Link>
              </li>
              <li>
                <Link
                  href="/schedule"
                  style={{
                    color: '#d1d5db',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'Cinzel, serif',
                  }}
                  className="hover:text-yellow-400"
                >
                  <span style={{ color: '#ffd700' }}>✦</span>
                  Schedule
                </Link>
              </li>
              <li>
                <Link
                  href="/prizes"
                  style={{
                    color: '#d1d5db',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'Cinzel, serif',
                  }}
                  className="hover:text-yellow-400"
                >
                  <span style={{ color: '#ffd700' }}>✦</span>
                  Winning Prize
                </Link>
              </li>
              <li>
                <Link
                  href="/ticket"
                  style={{
                    color: '#d1d5db',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'Cinzel, serif',
                  }}
                  className="hover:text-yellow-400"
                >
                  <span style={{ color: '#ffd700' }}>✦</span>
                  Registration Status
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  style={{
                    color: '#ffd700',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: 700,
                  }}
                  className="hover:text-yellow-300"
                >
                  <span style={{ color: '#ffd700' }}>⚡</span>
                  Enrol Now
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  style={{
                    color: '#d1d5db',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'Cinzel, serif',
                  }}
                  className="hover:text-yellow-400"
                >
                  <span style={{ color: '#ffd700' }}>✦</span>
                  Contact &amp; Map
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact */}
          <div suppressHydrationWarning>
            <h4
              className="font-cinzel"
              style={{
                fontSize: '15px',
                fontWeight: 700,
                color: '#ffd700',
                letterSpacing: '1px',
                margin: '0 0 14px 0',
                textShadow: '0 0 10px rgba(255, 215, 0, 0.3)',
              }}
            >
              Contact
            </h4>
            <div
              suppressHydrationWarning
              style={{
                fontSize: '12.5px',
                color: '#9ca3af',
                lineHeight: 1.8,
                fontFamily: 'Inter, system-ui, sans-serif',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div suppressHydrationWarning>
                <span style={{ color: '#cbd5e1' }}>Phone: </span>
                <a
                  href="tel:7358810478"
                  style={{
                    color: '#ffd700',
                    textDecoration: 'none',
                    fontWeight: 600,
                  }}
                  className="hover:underline"
                >
                  📞 7358810478
                </a>
              </div>
              <div suppressHydrationWarning>
                <span style={{ color: '#cbd5e1' }}>Email: </span>
                <a
                  href="mailto:softtech.admin.st@gmail.com"
                  style={{
                    color: '#ffd700',
                    textDecoration: 'none',
                    transition: 'text-decoration 0.2s',
                    wordBreak: 'break-all',
                  }}
                  className="hover:underline"
                >
                  softtech.admin.st@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Col 4: Follow Us */}
          <div>
            <h4
              className="font-cinzel"
              style={{
                fontSize: '15px',
                fontWeight: 700,
                color: '#ffd700',
                letterSpacing: '1px',
                margin: '0 0 14px 0',
                textShadow: '0 0 10px rgba(255, 215, 0, 0.3)',
              }}
            >
              Follow Us
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* Instagram */}
              <a
                href="https://www.instagram.com/bca.mca.anjac?stkn=MWI4YnR1aHUyenVtOQ%3D%3D"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textDecoration: 'none',
                  color: '#e5e7eb',
                  fontSize: '12.5px',
                  fontFamily: 'Inter, system-ui, sans-serif',
                  transition: 'color 0.2s',
                }}
                className="hover:text-yellow-400"
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '7px',
                    background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </div>
                <span>@bca.mca.anjac</span>
              </a>

              {/* Facebook */}
              <a
                href="https://www.facebook.com/profile.php?id=61581365931019"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textDecoration: 'none',
                  color: '#e5e7eb',
                  fontSize: '12.5px',
                  fontFamily: 'Inter, system-ui, sans-serif',
                  transition: 'color 0.2s',
                }}
                className="hover:text-yellow-400"
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '7px',
                    background: '#1877f2',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#fff">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </div>
                <span>Softech Association</span>
              </a>

              {/* X / Twitter */}
              <a
                href="https://x.com/softechcloud"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textDecoration: 'none',
                  color: '#e5e7eb',
                  fontSize: '12.5px',
                  fontFamily: 'Inter, system-ui, sans-serif',
                  transition: 'color 0.2s',
                }}
                className="hover:text-yellow-400"
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '7px',
                    background: '#000000',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="#fff">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </div>
                <span>@softechcloud</span>
              </a>
            </div>
          </div>
        </div>

        {/* Thin Gold Separator Line */}
        <div
          style={{
            height: '1px',
            background: 'rgba(212, 175, 55, 0.25)',
            marginBottom: '20px',
          }}
        />

        {/* Bottom copyright line */}
        <div
          style={{
            fontSize: '12px',
            color: '#9ca3af',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          <div>
            &copy; 2026 Codathon 2K26. Try It Studio
          </div>
          <div className="font-cinzel" style={{ color: '#d1c4a0', fontSize: '11px', letterSpacing: '0.8px' }}>
            DEPARTMENT OF COMPUTER APPLICATION (UG &amp; PG) • AYYA NADAR JANAKI AMMAL COLLEGE
          </div>
        </div>
      </div>
    </footer>
  );
};

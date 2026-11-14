'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getEventConfig, checkAdminAuth, setAdminAuth, subscribeToStore } from '../lib/store';
import { INITIAL_EVENT_CONFIG } from '../lib/initialData';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [eventConfig, setEventConfig] = useState(INITIAL_EVENT_CONFIG);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const load = () => {
      setEventConfig(getEventConfig());
      setIsAdmin(checkAdminAuth() || (typeof window !== 'undefined' && localStorage.getItem('hogwarts_admin_auth') === 'granted'));
    };
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, [pathname]);

  const handleLogout = () => {
    setIsAdmin(false);
    setAdminAuth(false);
    router.push('/');
  };

  // Menu items: Home, Rounds, Schedule, Winning Prize, Registration Status, Contact, Enrol
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/rounds', label: 'Rounds' },
    { href: '/schedule', label: 'Schedule' },
    { href: '/prizes', label: 'Winning Prize' },
    { href: '/ticket', label: 'Registration Status' },
    { href: '/contact', label: 'Contact' },
    { href: '/register', label: 'Enrol' },
  ];

  // Hide entire navbar when Admin is logged in or on /admin
  if (isAdmin || pathname?.startsWith('/admin') || pathname?.startsWith('/desk')) {
    return null;
  }

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(7, 9, 19, 0.96)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.3)',
        width: '100%',
      }}
    >
      <div
        style={{
          width: '100%',
          padding: '0 16px',
          height: '74px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        {/* Brand / Logo */}
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            textDecoration: 'none',
            flexShrink: 0,
          }}
        >
          <img
            src="/hp-assets/codathon-2k26-logo.png"
            alt="Codathon 2K26"
            className="navbar-brand-logo"
            style={{
              height: '56px',
              maxWidth: '180px',
              width: 'auto',
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 16px rgba(255, 215, 0, 0.75)) drop-shadow(0 0 30px rgba(212, 175, 55, 0.5))',
            }}
          />
        </Link>

        {/* Regular Visible Menu Links */}
        <nav
          className="desktop-nav"
          style={{
            alignItems: 'center',
            gap: '24px',
          }}
        >
          {!isAdmin && navLinks.map((link) => {
            const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  fontSize: '15px',
                  fontFamily: 'Cinzel, serif',
                  fontWeight: 700,
                  color: isActive ? '#ffd700' : '#e2e8f0',
                  textDecoration: 'none',
                  padding: '10px 14px',
                  borderRadius: '6px',
                  letterSpacing: '1px',
                  position: 'relative',
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  transition: 'color 0.2s',
                  textShadow: isActive ? '0 0 15px rgba(255,215,0,0.8)' : 'none',
                }}
              >
                <span>{link.label}</span>
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '-6px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '90px',
                      height: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    {/* Pre-rotated pure horizontal Harry Potter wand */}
                    <img
                      src="/hp-assets/wand-horizontal.png"
                      alt="Wand"
                      style={{
                        width: '100%',
                        height: 'auto',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 0 6px #ffd700) drop-shadow(0 0 14px rgba(255, 215, 0, 0.95))',
                      }}
                    />
                  </div>
                )}
              </Link>
            );
          })}

          {/* Admin Logout Button if logged in */}
          {isAdmin && (
            <div style={{ display: 'flex', alignItems: 'center', marginLeft: '10px' }}>
              <button
                onClick={handleLogout}
                style={{
                  background: 'rgba(239, 68, 68, 0.16)',
                  border: '1px solid rgba(239, 68, 68, 0.5)',
                  color: '#fca5a5',
                  padding: '8px 18px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontFamily: 'Cinzel, serif',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  letterSpacing: '1px',
                  transition: 'all 0.2s',
                  boxShadow: '0 2px 10px rgba(239, 68, 68, 0.2)',
                }}
              >
                <span>🚪</span>
                <span>Logout</span>
              </button>
            </div>
          )}
        </nav>

        {/* Mobile Hamburger Button */}
        <div className="mobile-nav-toggle">
          <Link
            href="/register"
            className="btn-hogwarts-primary"
            style={{ padding: '8px 14px', fontSize: '12px', textDecoration: 'none' }}
          >
            Enrol
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: 'rgba(212, 175, 55, 0.15)',
              border: '1px solid #d4af37',
              color: '#ffd700',
              borderRadius: '8px',
              padding: '8px 12px',
              cursor: 'pointer',
              fontSize: '18px',
            }}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          style={{
            background: 'rgba(10, 13, 28, 0.98)',
            borderTop: '1px solid rgba(212, 175, 55, 0.3)',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            maxHeight: 'calc(100vh - 74px)',
            overflowY: 'auto',
          }}
        >
          {!isAdmin && navLinks.map((link) => {
            const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  color: isActive ? '#ffd700' : '#e5e7eb',
                  fontFamily: 'Cinzel, serif',
                  fontSize: '15px',
                  fontWeight: isActive ? 700 : 500,
                  padding: '10px 8px',
                  borderRadius: '6px',
                  background: isActive ? 'rgba(212, 175, 55, 0.12)' : 'transparent',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span>{link.label}</span>
                {isActive && <span style={{ color: '#ffd700', fontSize: '12px' }}>✦</span>}
              </Link>
            );
          })}
          {isAdmin && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              style={{
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid #ef4444',
                color: '#fca5a5',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '13px',
                fontFamily: 'Cinzel, serif',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <span>🚪</span>
              <span>Logout</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};

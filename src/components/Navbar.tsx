'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getEventConfig, getActiveTeamSession, setActiveTeamSession, checkAdminAuth, setAdminAuth, subscribeToStore } from '../lib/store';
import { INITIAL_EVENT_CONFIG } from '../lib/initialData';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [eventConfig, setEventConfig] = useState(INITIAL_EVENT_CONFIG);
  const [activeTeam, setActiveTeam] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const load = () => {
      setEventConfig(getEventConfig());
      setActiveTeam(getActiveTeamSession());
      setIsAdmin(checkAdminAuth() || (typeof window !== 'undefined' && localStorage.getItem('hogwarts_admin_auth') === 'granted'));
    };
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, [pathname]);

  const handleLogout = () => {
    setActiveTeam(null);
    setIsAdmin(false);
    setActiveTeamSession(null);
    setAdminAuth(false);
    router.push('/login');
  };

  // Menu items: Home, Rounds, Schedule, Winning Prize, House Cup, Enrol
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/rounds', label: 'Rounds' },
    { href: '/schedule', label: 'Schedule' },
    { href: '/prizes', label: 'Winning Prize' },
    { href: '/leaderboard', label: 'House Cup' },
    { href: '/register', label: 'Enrol' },
    ...(isAdmin ? [{ href: '/admin', label: 'Sanctum' }] : []),
    ...(activeTeam ? [{ href: '/team', label: 'Team Room' }] : []),
    ...(!activeTeam && !isAdmin ? [{ href: '/login', label: 'Login' }] : []),
  ];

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
            src="/hp-assets/codathon-2k27-wand.png"
            alt="Codathon 2K27"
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
          {navLinks.map((link) => {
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

          {/* User Profile & Logout section when logged in (Team or Admin) */}
          {(activeTeam || isAdmin) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '10px', borderLeft: '1.5px solid rgba(212,175,55,0.35)', paddingLeft: '18px' }}>
              <Link
                href={isAdmin ? '/admin' : '/team'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  background: 'linear-gradient(135deg, rgba(20, 26, 44, 0.95) 0%, rgba(10, 14, 26, 0.98) 100%)',
                  border: '1.5px solid #ffd700',
                  borderRadius: '28px',
                  padding: '5px 14px 5px 6px',
                  textDecoration: 'none',
                  boxShadow: '0 4px 18px rgba(0,0,0,0.5), 0 0 15px rgba(255, 215, 0, 0.25)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
              >
                {/* Profile Avatar / Badge */}
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    background: isAdmin ? 'linear-gradient(135deg, #ffd700 0%, #b8860b 100%)' : 'linear-gradient(135deg, #1e293b, #0f172a)',
                    border: '1.5px solid #fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '17px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
                  }}
                  title={isAdmin ? 'Headmaster Admin' : `Leader: ${activeTeam?.leaderName}`}
                >
                  {isAdmin ? '🧙‍♂️' : (
                    activeTeam?.house === 'Gryffindor' ? '🦁' :
                    activeTeam?.house === 'Slytherin' ? '🐍' :
                    activeTeam?.house === 'Ravenclaw' ? '🦅' : '🦡'
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#ffd700', fontFamily: 'Cinzel, serif', lineHeight: 1.2 }}>
                      {isAdmin ? 'Headmaster' : (activeTeam?.teamName?.substring(0, 14) || 'Leader')}
                    </span>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                  </div>
                  <span style={{ fontSize: '10px', color: '#cbd5e1', letterSpacing: '0.5px' }}>
                    {isAdmin ? 'Admin Sanctum' : `House ${activeTeam?.house}`}
                  </span>
                </div>
              </Link>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                style={{
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#fca5a5',
                  padding: '7px 14px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontFamily: 'Cinzel, serif',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s',
                }}
              >
                <span>🚪</span>
                <span>Exit</span>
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
          {/* If user logged in, display profile header inside drawer */}
          {(activeTeam || isAdmin) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: 'rgba(212, 175, 55, 0.12)',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                borderRadius: '12px',
                padding: '10px 14px',
                marginBottom: '8px',
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: isAdmin ? 'linear-gradient(135deg, #ffd700, #b8860b)' : 'linear-gradient(135deg, #1e293b, #0f172a)',
                  border: '1.5px solid #ffd700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                }}
              >
                {isAdmin ? '🧙‍♂️' : (
                  activeTeam?.house === 'Gryffindor' ? '🦁' :
                  activeTeam?.house === 'Slytherin' ? '🐍' :
                  activeTeam?.house === 'Ravenclaw' ? '🦅' : '🦡'
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#ffd700', fontFamily: 'Cinzel, serif' }}>
                  {isAdmin ? 'Headmaster Admin' : (activeTeam?.teamName || 'Leader')}
                </span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  {isAdmin ? 'Sanctum Controller' : `House ${activeTeam?.house} • Leader: ${activeTeam?.leaderName}`}
                </span>
              </div>
            </div>
          )}

          {navLinks.map((link) => {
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
          {(activeTeam || isAdmin) && (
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
                marginTop: '10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <span>🚪</span>
              <span>Logout from {isAdmin ? 'Admin' : (activeTeam?.teamName || 'Team')}</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};

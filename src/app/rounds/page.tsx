'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  WandIcon,
  ScrollIcon,
  ClockIcon,
  TrophyIcon,
  XCircleIcon
} from '../../components/Icons';
import { getRounds, subscribeToStore } from '../../lib/store';
import { RoundConfig } from '../../types';
import { INITIAL_ROUNDS } from '../../lib/initialData';

const HARRY_MSG = "Welcome, young wizards! Today your wands are keyboards and your spells are code. May your logic be sharp and your bugs be few.";
const HERMIONE_MSG = "Welcome, everyone! Before you begin, read the rules properly. Twice, if necessary. Preparation beats panic every time, and I expect to see very tidy code.";
const RON_MSG = "Right, so it’s just you against the problems, no help from anyone. Brilliant. Absolutely brilliant. Honestly, I’d be panicking too, but you’ve got this.";
const HERMIONE_R2_MSG = "Three champions, one keyboard, and not a single word between you. Do read the code left by the previous person carefully before you change anything. Rushing in is how bugs are born.";
const HARRY_R3_MSG = "This is the last round, and it’s the one where we stand together. You don’t have to be the best coder in the room. You just have to trust your team and keep going.";
const TYPE_SPEED = 55; // ms per character

export default function RoundsPage() {
  const [rounds, setRounds] = useState<RoundConfig[]>(INITIAL_ROUNDS);
  const [activeModalRound, setActiveModalRound] = useState<RoundConfig | null>(null);

  // ── Intro animation state (Harry & Hermione) ──
  const [harryIn,       setHarryIn]       = useState(false);
  const [harryText,     setHarryText]     = useState('');
  const [harryDone,     setHarryDone]     = useState(false);
  const [hermioneIn,    setHermioneIn]    = useState(false);
  const [hermioneText,  setHermioneText]  = useState('');
  const [hermioneDone,  setHermioneDone]  = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // ── Modal animation state (Ron R1, Hermione R2, Harry R3) ──
  const [modalCharIn,   setModalCharIn]   = useState(false);
  const [modalCharText, setModalCharText] = useState('');
  const [modalCharDone, setModalCharDone] = useState(false);
  const modalTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Handle character animation when modal opens/closes
  useEffect(() => {
    modalTimers.current.forEach(clearTimeout);
    modalTimers.current = [];
    setModalCharIn(false);
    setModalCharText('');
    setModalCharDone(false);

    if (activeModalRound) {
      const targetMsg =
        activeModalRound.id === 1 ? RON_MSG :
        activeModalRound.id === 2 ? HERMIONE_R2_MSG :
        HARRY_R3_MSG;

      const addModalTimer = (fn: () => void, ms: number) => {
        const t = setTimeout(fn, ms);
        modalTimers.current.push(t);
        return t;
      };

      // 1. Character slides in from the bottom
      addModalTimer(() => setModalCharIn(true), 250);

      // 2. Types their message
      addModalTimer(() => {
        let k = 0;
        const tick = setInterval(() => {
          k++;
          setModalCharText(targetMsg.slice(0, k));
          if (k >= targetMsg.length) {
            clearInterval(tick);
            setModalCharDone(true);
          }
        }, 35);
      }, 750);
    }

    return () => modalTimers.current.forEach(clearTimeout);
  }, [activeModalRound]);

  useEffect(() => {
    const add = (fn: () => void, ms: number) => {
      const t = setTimeout(fn, ms);
      timers.current.push(t);
      return t;
    };

    // Step 1 — Harry slides in
    add(() => setHarryIn(true), 200);

    // Step 2 — Harry starts typing after slide (600ms slide)
    add(() => {
      let i = 0;
      const tick = setInterval(() => {
        i++;
        setHarryText(HARRY_MSG.slice(0, i));
        if (i >= HARRY_MSG.length) {
          clearInterval(tick);
          setHarryDone(true);
          // Step 3 — Hermione slides in after Harry finishes
          add(() => setHermioneIn(true), 800);
          // Step 4 — Hermione starts typing after slide
          add(() => {
            let j = 0;
            const tick2 = setInterval(() => {
              j++;
              setHermioneText(HERMIONE_MSG.slice(0, j));
              if (j >= HERMIONE_MSG.length) {
                clearInterval(tick2);
                setHermioneDone(true);
              }
            }, TYPE_SPEED);
          }, 1500);
        }
      }, TYPE_SPEED);
    }, 800);

    return () => timers.current.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const load = () => setRounds(getRounds());
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, []);

  const roundLogos: Record<number, string> = {
    1: '/hp-assets/round1-golden-snitch.png',
    2: '/hp-assets/round2-relay.png',
    3: '/hp-assets/round3-battle.png',
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 120px)',
        backgroundImage: `radial-gradient(ellipse at 50% 25%, rgba(6, 8, 16, 0.72) 0%, rgba(5, 6, 12, 0.94) 85%), url('/hp-assets/rounds-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        padding: '60px 24px 80px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Page Header — badge only */}
      <div style={{ textAlign: 'center', marginBottom: '40px', position: 'relative', zIndex: 10 }}>
        <span
          className="ww-category-badge"
          style={{
            fontSize: '13px',
            letterSpacing: '3px',
            padding: '7px 28px',
            background: 'rgba(0,0,0,0.65)',
            border: '1px solid #ffd700',
            boxShadow: '0 0 15px rgba(255, 215, 0, 0.3)',
          }}
        >
          ✦ CODATHON 2K26 ✦
        </span>
      </div>

      {/* Characters + Cards — full flanked row on desktop, stacked & responsive on mobile/tablet */}
      <div
        className="rounds-flanked-container"
        style={{
          width: '100%',
          maxWidth: '1400px',
          display: 'flex',
          alignItems: 'flex-end',
          gap: '0px',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {/* ════ HARRY — Left of Round 1 on desktop, placed top/inline on mobile ════ */}
        <div
          className="character-flank harry-flank"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            flexShrink: 0,
            width: '190px',
            marginRight: '-10px',
            zIndex: 20,
            paddingBottom: '0px',
            transform: harryIn ? 'translateX(0)' : 'translateX(-280px)',
            opacity: harryIn ? 1 : 0,
            transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease',
          }}
        >
          {/* Harry's speech bubble */}
          <div
            className="speech-bubble-harry"
            style={{
              background: 'linear-gradient(135deg, rgba(18, 14, 4, 0.97) 0%, rgba(10, 8, 2, 0.99) 100%)',
              border: '1.5px solid #ffd700',
              borderRadius: '14px',
              padding: '14px 16px 12px',
              width: '210px',
              position: 'relative',
              boxShadow: '0 0 20px rgba(255,215,0,0.3), 0 8px 24px rgba(0,0,0,0.8)',
              textAlign: 'left',
              marginBottom: '10px',
              opacity: harryText.length > 0 ? 1 : 0,
              transition: 'opacity 0.3s ease',
              minHeight: '130px',
            }}
          >
            {/* Tail pointing right on desktop, down on mobile */}
            <div className="bubble-tail-desktop-harry" style={{ position: 'absolute', right: '-11px', top: '50%', transform: 'translateY(-50%)', width: 0, height: 0, borderTop: '7px solid transparent', borderBottom: '7px solid transparent', borderLeft: '12px solid #ffd700' }} />
            <div className="bubble-tail-desktop-harry-inner" style={{ position: 'absolute', right: '-9px', top: '50%', transform: 'translateY(-50%)', width: 0, height: 0, borderTop: '6px solid transparent', borderBottom: '6px solid transparent', borderLeft: '10px solid #0a0802' }} />
            <span style={{ color: '#ffd700', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', lineHeight: 1, marginBottom: '4px' }}>"</span>
            <p style={{ color: '#f0e6c0', fontSize: '13px', lineHeight: 1.65, margin: 0, fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' }}>
              {harryText}
              {/* blinking cursor while typing */}
              {!harryDone && harryText.length > 0 && (
                <span style={{ display: 'inline-block', width: '2px', height: '13px', background: '#ffd700', marginLeft: '2px', animation: 'candleFloat 0.6s ease-in-out infinite', verticalAlign: 'middle' }} />
              )}
            </p>
            {harryDone && (
              <>
                <span style={{ color: '#ffd700', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', textAlign: 'right', lineHeight: 1, marginTop: '4px' }}>"</span>
                <p className="font-cinzel" style={{ color: '#ffd700', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', margin: '4px 0 0', textAlign: 'right' }}>— HARRY POTTER</p>
              </>
            )}
          </div>
          {/* Harry chibi */}
          <img
            src="/hp-assets/harry-chibi.png"
            alt="Harry Potter"
            className="chibi-avatar"
            style={{
              height: '190px',
              width: 'auto',
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 24px rgba(255,215,0,0.7)) drop-shadow(0 8px 16px rgba(0,0,0,0.9))',
              animation: 'candleFloat 4s ease-in-out infinite',
            }}
          />
        </div>

        {/* ════ 3 ROUND CARDS ════ */}
        <div
          className="rounds-cards-grid"
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '24px',
            width: '100%',
          }}
        >
        {rounds.map((round) => {
          const logoSrc = round.imageUrl || roundLogos[round.id] || '/hp-assets/round1-golden-snitch.png';

          return (
            <div
              key={round.id}
              style={{
                background: 'linear-gradient(160deg, rgba(17, 19, 31, 0.94) 0%, rgba(10, 11, 20, 0.97) 100%)',
                backdropFilter: 'blur(16px)',
                borderRadius: '20px',
                border: '1.5px solid rgba(212, 175, 55, 0.35)',
                boxShadow: '0 20px 45px rgba(0, 0, 0, 0.8), 0 0 30px rgba(212, 175, 55, 0.15)',
                padding: '32px 24px 28px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                transition: 'transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
              className="hover:border-yellow-400 hover:-translate-y-1.5"
            >
              {/* Subtle Ambient Golden Accent Line */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: 'linear-gradient(90deg, transparent, #ffd700, transparent)',
                }}
              />

              {/* Round Badge */}
              <div style={{ marginBottom: '16px' }}>
                <span
                  className="font-cinzel"
                  style={{
                    background: 'rgba(212, 175, 55, 0.15)',
                    border: '1px solid #d4af37',
                    color: '#ffd700',
                    fontSize: '12px',
                    fontWeight: 800,
                    padding: '5px 16px',
                    borderRadius: '9999px',
                    letterSpacing: '1.5px',
                  }}
                >
                  ROUND {round.id}
                </span>
              </div>

              {/* Event Logo */}
              <div
                style={{
                  width: '240px',
                  height: '240px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                }}
              >
                <img
                  src={logoSrc}
                  alt={round.magicalName}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                    borderRadius: '16px',
                    filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.8)) drop-shadow(0 0 25px rgba(255,215,0,0.3))',
                  }}
                />
              </div>

              {/* Event Name: Harry Potter Theme Name & Real Name */}
              <div style={{ minHeight: '64px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginBottom: '8px', width: '100%' }}>
                <h2
                  className="font-cinzel gold-gradient-text"
                  style={{
                    fontSize: '20px',
                    fontWeight: 900,
                    lineHeight: 1.3,
                    margin: 0,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {round.magicalName}
                </h2>
                {round.realName && round.realName !== round.magicalName && (
                  <div
                    className="font-cinzel"
                    style={{
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#fef08a',
                      marginTop: '4px',
                      letterSpacing: '1px',
                      opacity: 0.9,
                    }}
                  >
                    ({round.realName})
                  </div>
                )}
              </div>

              {/* Tagline */}
              <p
                style={{
                  color: '#d1c4a0',
                  fontSize: '13px',
                  fontFamily: 'Cinzel, serif',
                  marginBottom: '26px',
                  letterSpacing: '0.5px',
                }}
              >
                {round.tagline}
              </p>

              {/* Rules Button */}
              <div style={{ width: '100%', marginTop: 'auto' }}>
                <button
                  type="button"
                  onClick={() => setActiveModalRound(round)}
                  className="btn-ww-primary"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '9px',
                    fontSize: '13.5px',
                    padding: '12px 20px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 800,
                    letterSpacing: '1px',
                  }}
                >
                  <ScrollIcon size={16} />
                  <span>VIEW RULES</span>
                </button>
              </div>
            </div>
          );
        })}
        </div>{/* end cards grid */}

        {/* ════ HERMIONE — Right of Round 3 on desktop, placed bottom/inline on mobile ════ */}
        <div
          className="character-flank hermione-flank"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            flexShrink: 0,
            width: '190px',
            marginLeft: '-10px',
            zIndex: 20,
            transform: hermioneIn ? 'translateX(0)' : 'translateX(280px)',
            opacity: hermioneIn ? 1 : 0,
            transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease',
          }}
        >
          {/* Hermione's speech bubble */}
          <div
            className="speech-bubble-hermione"
            style={{
              background: 'linear-gradient(135deg, rgba(6, 8, 22, 0.97) 0%, rgba(3, 4, 14, 0.99) 100%)',
              border: '1.5px solid #c084fc',
              borderRadius: '14px',
              padding: '14px 16px 12px',
              width: '210px',
              position: 'relative',
              boxShadow: '0 0 20px rgba(192,132,252,0.3), 0 8px 24px rgba(0,0,0,0.8)',
              textAlign: 'left',
              marginBottom: '10px',
              opacity: hermioneText.length > 0 ? 1 : 0,
              transition: 'opacity 0.3s ease',
              minHeight: '150px',
            }}
          >
            {/* Tail pointing left */}
            <div className="bubble-tail-desktop-hermione" style={{ position: 'absolute', left: '-11px', top: '50%', transform: 'translateY(-50%)', width: 0, height: 0, borderTop: '7px solid transparent', borderBottom: '7px solid transparent', borderRight: '12px solid #c084fc' }} />
            <div className="bubble-tail-desktop-hermione-inner" style={{ position: 'absolute', left: '-9px', top: '50%', transform: 'translateY(-50%)', width: 0, height: 0, borderTop: '6px solid transparent', borderBottom: '6px solid transparent', borderRight: '10px solid #03040e' }} />
            <span style={{ color: '#c084fc', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', lineHeight: 1, marginBottom: '4px' }}>"</span>
            <p style={{ color: '#f0e6c0', fontSize: '13px', lineHeight: 1.65, margin: 0, fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' }}>
              {hermioneText}
              {/* blinking cursor while typing */}
              {!hermioneDone && hermioneText.length > 0 && (
                <span style={{ display: 'inline-block', width: '2px', height: '13px', background: '#c084fc', marginLeft: '2px', animation: 'candleFloat 0.6s ease-in-out infinite', verticalAlign: 'middle' }} />
              )}
            </p>
            {hermioneDone && (
              <>
                <span style={{ color: '#c084fc', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', textAlign: 'right', lineHeight: 1, marginTop: '4px' }}>"</span>
                <p className="font-cinzel" style={{ color: '#c084fc', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', margin: '4px 0 0', textAlign: 'right' }}>— HERMIONE GRANGER</p>
              </>
            )}
          </div>
          {/* Hermione chibi */}
          <img
            src="/hp-assets/hermione-chibi.png"
            alt="Hermione Granger"
            className="chibi-avatar"
            style={{
              height: '200px',
              width: 'auto',
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 24px rgba(192,132,252,0.6)) drop-shadow(0 8px 16px rgba(0,0,0,0.9))',
              animation: 'candleFloat 4.5s ease-in-out infinite reverse',
            }}
          />
        </div>

      </div>{/* end outer characters + cards row */}

      {/* Rules Modal Popup */}
      {activeModalRound && (
        <div
          onClick={() => setActiveModalRound(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.82)',
            backdropFilter: 'blur(8px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(165deg, #111422 0%, #080912 100%)',
              border: '1.5px solid #ffd700',
              borderRadius: '20px',
              padding: '36px 36px 28px',
              maxWidth: '920px',
              width: '95%',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.9), 0 0 40px rgba(255, 215, 0, 0.3)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Close Button */}
            <button
              onClick={() => setActiveModalRound(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'transparent',
                border: 'none',
                color: '#9ca3af',
                cursor: 'pointer',
                padding: '4px',
                zIndex: 10,
              }}
              className="hover:text-white"
            >
              <XCircleIcon size={24} />
            </button>

            {/* Modal Header: ONLY Round Name */}
            <div style={{ textAlign: 'center', marginBottom: '12px', paddingRight: '20px' }}>
              <h3
                className="font-cinzel gold-gradient-text"
                style={{ fontSize: '22px', fontWeight: 900, margin: 0 }}
              >
                {activeModalRound.magicalName}
              </h3>
            </div>

            {/* Time / Duration badge only */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px',
                fontSize: '13.5px',
                color: '#cbd5e1',
              }}
            >
              <ClockIcon size={16} style={{ color: '#ffd700' }} />
              <span style={{ color: '#ffd700', fontWeight: 700 }}>
                {activeModalRound.durationMinutes} Minutes
              </span>
            </div>

            {/* Content Body: Side-by-side on desktop, stacked on mobile */}
            <div
              className="round-modal-body"
              style={{
                display: 'flex',
                flexDirection: 'row',
                gap: '24px',
                alignItems: 'center',
                overflowY: 'auto',
                paddingRight: '6px',
                marginBottom: '20px',
              }}
            >
              {/* Rules & Guidelines Container */}
              <div
                style={{
                  flex: 1,
                  width: '100%',
                  background: 'rgba(0, 0, 0, 0.45)',
                  border: '1px dashed rgba(212, 175, 55, 0.35)',
                  borderRadius: '14px',
                  padding: '20px 22px',
                  maxHeight: '58vh',
                  overflowY: 'auto',
                }}
              >
                <div
                  className="font-cinzel"
                  style={{
                    fontSize: '12.5px',
                    color: '#ffd700',
                    fontWeight: 700,
                    marginBottom: '14px',
                    letterSpacing: '1px',
                  }}
                >
                  RULES &amp; GUIDELINES:
                </div>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    fontSize: '13px',
                    color: '#e2e8f0',
                  }}
                >
                  {activeModalRound.rules.map((rule, idx) => (
                    <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', lineHeight: 1.5 }}>
                      <span style={{ color: '#ffd700', flexShrink: 0, fontSize: '12px' }}>✦</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Character for Round 1 (Ron) or Round 2 (Hermione) with entrance & typewriter */}
              {activeModalRound.id === 1 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flexShrink: 0,
                    width: '230px',
                    transform: modalCharIn ? 'translateY(0)' : 'translateY(40px)',
                    opacity: modalCharIn ? 1 : 0,
                    transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease',
                  }}
                >
                  {/* Ron Speech Bubble */}
                  <div
                    style={{
                      background: 'linear-gradient(135deg, rgba(28, 14, 6, 0.97) 0%, rgba(16, 7, 3, 0.99) 100%)',
                      border: '1.5px solid #f97316',
                      borderRadius: '12px',
                      padding: '14px 16px 12px',
                      width: '100%',
                      position: 'relative',
                      boxShadow: '0 0 16px rgba(249, 115, 22, 0.25), 0 6px 18px rgba(0,0,0,0.8)',
                      textAlign: 'left',
                      marginBottom: '8px',
                      opacity: modalCharText.length > 0 ? 1 : 0,
                      transition: 'opacity 0.3s ease',
                      minHeight: '110px',
                    }}
                  >
                    {/* Bubble Tail pointing down */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '-9px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 0,
                        height: 0,
                        borderLeft: '6px solid transparent',
                        borderRight: '6px solid transparent',
                        borderTop: '9px solid #f97316',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '-7px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 0,
                        height: 0,
                        borderLeft: '5px solid transparent',
                        borderRight: '5px solid transparent',
                        borderTop: '7px solid #100703',
                      }}
                    />
                    <span style={{ color: '#fb923c', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', lineHeight: 1, marginBottom: '4px' }}>"</span>
                    <p
                      style={{
                        color: '#fed7aa',
                        fontSize: '13px',
                        lineHeight: 1.6,
                        margin: 0,
                        fontFamily: "'Playfair Display', Georgia, serif",
                        fontStyle: 'italic',
                      }}
                    >
                      {modalCharText}
                      {!modalCharDone && modalCharText.length > 0 && (
                        <span style={{ display: 'inline-block', width: '2px', height: '13px', background: '#f97316', marginLeft: '2px', animation: 'candleFloat 0.6s ease-in-out infinite', verticalAlign: 'middle' }} />
                      )}
                    </p>
                    {modalCharDone && (
                      <>
                        <span style={{ color: '#fb923c', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', textAlign: 'right', lineHeight: 1, marginTop: '4px' }}>"</span>
                        <p className="font-cinzel" style={{ color: '#fb923c', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', margin: '4px 0 0', textAlign: 'right' }}>
                          — RON WEASLEY
                        </p>
                      </>
                    )}
                  </div>

                  {/* Ron Chibi Image */}
                  <img
                    src="/hp-assets/ron-chibi.png"
                    alt="Ron Weasley"
                    style={{
                      height: '140px',
                      width: 'auto',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 0 18px rgba(249, 115, 22, 0.6)) drop-shadow(0 6px 12px rgba(0,0,0,0.85))',
                      animation: 'candleFloat 4s ease-in-out infinite',
                    }}
                  />
                </div>
              )}

              {/* Hermione for Round 2 with entrance & typewriter */}
              {activeModalRound.id === 2 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flexShrink: 0,
                    width: '260px',
                    transform: modalCharIn ? 'translateY(0)' : 'translateY(40px)',
                    opacity: modalCharIn ? 1 : 0,
                    transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease',
                  }}
                >
                  {/* Hermione Speech Bubble */}
                  <div
                    style={{
                      background: 'linear-gradient(135deg, rgba(8, 12, 28, 0.97) 0%, rgba(4, 6, 16, 0.99) 100%)',
                      border: '1.5px solid #c084fc',
                      borderRadius: '12px',
                      padding: '14px 16px 12px',
                      width: '100%',
                      position: 'relative',
                      boxShadow: '0 0 16px rgba(192, 132, 252, 0.25), 0 6px 18px rgba(0,0,0,0.8)',
                      textAlign: 'left',
                      marginBottom: '8px',
                      opacity: modalCharText.length > 0 ? 1 : 0,
                      transition: 'opacity 0.3s ease',
                      minHeight: '120px',
                    }}
                  >
                    {/* Bubble Tail pointing down */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '-9px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 0,
                        height: 0,
                        borderLeft: '6px solid transparent',
                        borderRight: '6px solid transparent',
                        borderTop: '9px solid #c084fc',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '-7px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 0,
                        height: 0,
                        borderLeft: '5px solid transparent',
                        borderRight: '5px solid transparent',
                        borderTop: '7px solid #040610',
                      }}
                    />
                    <span style={{ color: '#c084fc', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', lineHeight: 1, marginBottom: '2px' }}>"</span>
                    <p
                      style={{
                        color: '#fed7aa',
                        fontSize: '13px',
                        lineHeight: 1.6,
                        margin: 0,
                        fontFamily: "'Playfair Display', Georgia, serif",
                        fontStyle: 'italic',
                      }}
                    >
                      {modalCharText}
                      {!modalCharDone && modalCharText.length > 0 && (
                        <span style={{ display: 'inline-block', width: '2px', height: '13px', background: '#c084fc', marginLeft: '2px', animation: 'candleFloat 0.6s ease-in-out infinite', verticalAlign: 'middle' }} />
                      )}
                    </p>
                    {modalCharDone && (
                      <>
                        <span style={{ color: '#c084fc', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', textAlign: 'right', lineHeight: 1, marginTop: '2px' }}>"</span>
                        <p className="font-cinzel" style={{ color: '#c084fc', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', margin: '3px 0 0', textAlign: 'right' }}>
                          — HERMIONE GRANGER
                        </p>
                      </>
                    )}
                  </div>

                  {/* Hermione Chibi Image */}
                  <img
                    src="/hp-assets/hermione-r2.png"
                    alt="Hermione Granger"
                    style={{
                      height: '145px',
                      width: 'auto',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 0 18px rgba(192, 132, 252, 0.6)) drop-shadow(0 6px 12px rgba(0,0,0,0.85))',
                      animation: 'candleFloat 4s ease-in-out infinite',
                    }}
                  />
                </div>
              )}

              {/* Harry on Broom for Round 3 with entrance & typewriter */}
              {activeModalRound.id === 3 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flexShrink: 0,
                    width: '260px',
                    transform: modalCharIn ? 'translateY(0)' : 'translateY(40px)',
                    opacity: modalCharIn ? 1 : 0,
                    transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease',
                  }}
                >
                  {/* Harry Speech Bubble */}
                  <div
                    style={{
                      background: 'linear-gradient(135deg, rgba(20, 16, 4, 0.97) 0%, rgba(10, 8, 2, 0.99) 100%)',
                      border: '1.5px solid #ffd700',
                      borderRadius: '12px',
                      padding: '14px 16px 12px',
                      width: '100%',
                      position: 'relative',
                      boxShadow: '0 0 16px rgba(255, 215, 0, 0.25), 0 6px 18px rgba(0,0,0,0.8)',
                      textAlign: 'left',
                      marginBottom: '8px',
                      opacity: modalCharText.length > 0 ? 1 : 0,
                      transition: 'opacity 0.3s ease',
                      minHeight: '120px',
                    }}
                  >
                    {/* Bubble Tail pointing down */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '-9px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 0,
                        height: 0,
                        borderLeft: '6px solid transparent',
                        borderRight: '6px solid transparent',
                        borderTop: '9px solid #ffd700',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '-7px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 0,
                        height: 0,
                        borderLeft: '5px solid transparent',
                        borderRight: '5px solid transparent',
                        borderTop: '7px solid #0a0802',
                      }}
                    />
                    <span style={{ color: '#ffd700', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', lineHeight: 1, marginBottom: '2px' }}>"</span>
                    <p
                      style={{
                        color: '#fef08a',
                        fontSize: '13px',
                        lineHeight: 1.6,
                        margin: 0,
                        fontFamily: "'Playfair Display', Georgia, serif",
                        fontStyle: 'italic',
                      }}
                    >
                      {modalCharText}
                      {!modalCharDone && modalCharText.length > 0 && (
                        <span style={{ display: 'inline-block', width: '2px', height: '13px', background: '#ffd700', marginLeft: '2px', animation: 'candleFloat 0.6s ease-in-out infinite', verticalAlign: 'middle' }} />
                      )}
                    </p>
                    {modalCharDone && (
                      <>
                        <span style={{ color: '#ffd700', fontSize: '18px', fontFamily: 'Georgia, serif', display: 'block', textAlign: 'right', lineHeight: 1, marginTop: '2px' }}>"</span>
                        <p className="font-cinzel" style={{ color: '#ffd700', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', margin: '3px 0 0', textAlign: 'right' }}>
                          — HARRY POTTER
                        </p>
                      </>
                    )}
                  </div>

                  {/* Harry on Broom Chibi Image */}
                  <img
                    src="/hp-assets/harry-broom.png"
                    alt="Harry Potter on Firebolt"
                    style={{
                      height: '145px',
                      width: 'auto',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 0 18px rgba(255, 215, 0, 0.65)) drop-shadow(0 6px 12px rgba(0,0,0,0.85))',
                      animation: 'candleFloat 4s ease-in-out infinite',
                    }}
                  />
                </div>
              )}
            </div>

            {/* Dismiss / Close Button only */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setActiveModalRound(null)}
                className="btn-ww-primary"
                style={{
                  padding: '9px 24px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
 
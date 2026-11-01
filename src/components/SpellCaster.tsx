'use client';

import React, { useState } from 'react';
import { WandIcon, SparklesIcon } from './Icons';

interface Spell {
  name: string;
  incantation: string;
  effect: string;
  color: string;
  icon: string;
}

const SPELLS: Spell[] = [
  {
    name: "Lumos Maxima",
    incantation: "LIGHT OF REVELATION",
    effect: "Fills the screen with dazzling golden celestial light",
    color: "#ffd700",
    icon: "✨",
  },
  {
    name: "Expecto Patronum",
    incantation: "GUARDIAN CHARM",
    effect: "Conjures a silver stag barrier against dark bugs",
    color: "#93c5fd",
    icon: "🦌",
  },
  {
    name: "Alohomora",
    incantation: "UNLOCKING CHARM",
    effect: "Unseals closed chambers, hidden trials, and portals",
    color: "#f59e0b",
    icon: "🗝",
  },
  {
    name: "Wingardium Leviosa",
    incantation: "LEVITATION CHARM",
    effect: "Causes elements to float weightlessly through the air",
    color: "#a78bfa",
    icon: "🪶",
  },
  {
    name: "Expelliarmus",
    incantation: "DISARMING CHARM",
    effect: "Disarms compile errors and deflects runtime panics",
    color: "#ef4444",
    icon: "⚡",
  },
];

export const SpellCaster: React.FC = () => {
  const [activeSpell, setActiveSpell] = useState<Spell | null>(null);

  const castSpell = (spell: Spell) => {
    setActiveSpell(spell);

    // Screen spell flash overlay
    if (typeof window !== 'undefined') {
      const flash = document.createElement('div');
      flash.style.position = 'fixed';
      flash.style.inset = '0';
      flash.style.zIndex = '99999';
      flash.style.pointerEvents = 'none';
      flash.style.background = `radial-gradient(circle at center, ${spell.color}66 0%, transparent 70%)`;
      flash.style.transition = 'opacity 0.8s ease-out';
      document.body.appendChild(flash);
      setTimeout(() => {
        flash.style.opacity = '0';
      }, 50);
      setTimeout(() => flash.remove(), 900);
    }

    setTimeout(() => setActiveSpell(null), 3000);
  };

  return (
    <div className="ww-card ww-corner-frame" style={{ padding: '36px 28px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <span className="ww-category-badge">ARCANE SORCERY • WAND PRACTICE</span>
        <h3 className="font-cinzel ww-gold-title" style={{ fontSize: '26px', fontWeight: 900 }}>
          The Wizarding World Spell Grimoire
        </h3>
        <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '6px' }}>
          Select an incantation to channel spell power directly into your browser
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
        {SPELLS.map((s) => {
          const isActive = activeSpell?.name === s.name;
          return (
            <button
              key={s.name}
              onClick={() => castSpell(s)}
              style={{
                background: isActive ? `${s.color}22` : 'rgba(15, 18, 28, 0.7)',
                border: isActive ? `2px solid ${s.color}` : '1px solid var(--ww-gold-border)',
                borderRadius: '4px',
                padding: '16px 14px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.25s',
                boxShadow: isActive ? `0 0 25px ${s.color}55` : 'none',
              }}
              className="group hover:border-yellow-400"
            >
              <div style={{ fontSize: '26px', marginBottom: '8px' }}>{s.icon}</div>
              <div className="font-cinzel" style={{ fontSize: '14px', fontWeight: 800, color: '#f8fafc', marginBottom: '4px' }}>
                {s.name}
              </div>
              <div style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '1px', textTransform: 'uppercase' }}>
                {s.incantation}
              </div>
            </button>
          );
        })}
      </div>

      {activeSpell && (
        <div
          style={{
            marginTop: '24px',
            textAlign: 'center',
            background: 'rgba(0, 0, 0, 0.6)',
            border: `1px solid ${activeSpell.color}`,
            borderRadius: '4px',
            padding: '14px 20px',
            animation: 'fadeIn 0.3s ease',
          }}
        >
          <span style={{ color: activeSpell.color, fontWeight: 800, fontFamily: 'Cinzel, serif', fontSize: '15px' }}>
            ✦ {activeSpell.name.toUpperCase()} CAST! ✦
          </span>
          <div style={{ color: '#cbd5e1', fontSize: '12px', marginTop: '4px' }}>
            {activeSpell.effect}
          </div>
        </div>
      )}
    </div>
  );
};


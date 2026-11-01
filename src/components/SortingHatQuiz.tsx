'use client';

import React, { useState } from 'react';
import { House } from '../types';
import { SparklesIcon, WandIcon } from './Icons';
import { HouseCrestBadge } from './HPCrests';

interface Question {
  text: string;
  options: { label: string; house: House; trait: string }[];
}

const QUESTIONS: Question[] = [
  {
    text: "When a critical production bug emerges at midnight, how do you confront the beast?",
    options: [
      { label: "Charge in courageously and push a hotfix live without fear!", house: "Gryffindor", trait: "Valiant Hotfixer" },
      { label: "Analyze memory heap dumps and logs methodically to find the exact root cause.", house: "Ravenclaw", trait: "Architect of Logic" },
      { label: "Exploit the bug in a staging sandbox to reverse-engineer its full vulnerability.", house: "Slytherin", trait: "Dark Code Master" },
      { label: "Rally the team together, write tests, and document the prevention steps.", house: "Hufflepuff", trait: "Reliable Guardian" },
    ],
  },
  {
    text: "Which magical relic would you invoke to enhance your wizarding setup?",
    options: [
      { label: "The Sword of Gryffindor — Cutting through legacy codebases with clean refactoring.", house: "Gryffindor", trait: "Code Slayer" },
      { label: "The Diadem of Ravenclaw — Granting omniscience over complex algorithmic time complexities.", house: "Ravenclaw", trait: "Algorithm Seer" },
      { label: "The Resurrection Stone — Recovering lost git stashes and deleted database records.", house: "Slytherin", trait: "Git Necromancer" },
      { label: "The Hufflepuff Cup — Providing infinite enchanted coffee and flawless CI/CD builds.", house: "Hufflepuff", trait: "Infinite Pipeline" },
    ],
  },
  {
    text: "What domain of arcane software sorcery fascinates your mind most?",
    options: [
      { label: "High-octane game dev, cutting-edge frontends, and dynamic web apps.", house: "Gryffindor", trait: "Visionary Sorcerer" },
      { label: "Artificial Intelligence, Neural networks, and compiler design.", house: "Ravenclaw", trait: "Arcane Sage" },
      { label: "Offensive cybersecurity, cryptography, and zero-day exploitation.", house: "Slytherin", trait: "Shadow Hacker" },
      { label: "Cloud DevOps, resilient Kubernetes clusters, and open-source ecosystems.", house: "Hufflepuff", trait: "Grand Artisan" },
    ],
  },
];

const HOUSE_DATA: Record<House, { title: string; color: string; bg: string; icon: string; desc: string }> = {
  Gryffindor: {
    title: "House Gryffindor",
    color: "#ffd700",
    bg: "rgba(174, 0, 1, 0.25)",
    icon: "🦁",
    desc: "Brave, daring, and fearless! Your team excels in rapid prototyping and courageous live demos before the judges.",
  },
  Ravenclaw: {
    title: "House Ravenclaw",
    color: "#60a5fa",
    bg: "rgba(14, 26, 64, 0.35)",
    icon: "🦅",
    desc: "Intellectual, wise, and analytical! You thrive in complex algorithmic challenges and mathematical problem solving.",
  },
  Slytherin: {
    title: "House Slytherin",
    color: "#34d399",
    bg: "rgba(26, 71, 42, 0.35)",
    icon: "🐍",
    desc: "Ambitious, strategic, and resourceful! You master low-level optimizations, cybersecurity, and cunning architecture.",
  },
  Hufflepuff: {
    title: "House Hufflepuff",
    color: "#fbbf24",
    bg: "rgba(236, 185, 57, 0.25)",
    icon: "🦡",
    desc: "Loyal, hardworking, and steadfast! You deliver production-grade stability, resilient code, and unmatched teamwork.",
  },
};

export const SortingHatQuiz: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<House[]>([]);
  const [sortedHouse, setSortedHouse] = useState<House | null>(null);

  const handleSelect = (house: House) => {
    const updated = [...answers, house];
    setAnswers(updated);
    if (currentStep + 1 < QUESTIONS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Tally winner
      const counts: Record<House, number> = { Gryffindor: 0, Ravenclaw: 0, Slytherin: 0, Hufflepuff: 0 };
      updated.forEach(h => { counts[h] = (counts[h] || 0) + 1; });
      let bestHouse: House = 'Gryffindor';
      let maxCount = -1;
      (Object.keys(counts) as House[]).forEach(h => {
        if (counts[h] > maxCount) {
          maxCount = counts[h];
          bestHouse = h;
        }
      });
      setSortedHouse(bestHouse);
    }
  };

  const resetQuiz = () => {
    setCurrentStep(0);
    setAnswers([]);
    setSortedHouse(null);
  };

  return (
    <div
      className="magic-card"
      style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: '36px 28px',
        border: '2px solid rgba(212, 175, 55, 0.5)',
        boxShadow: '0 0 35px rgba(212, 175, 55, 0.2)',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{ fontSize: '42px', marginBottom: '8px' }}>🧙‍♂️</div>
        <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '24px', fontWeight: 800 }}>
          The Great Sorting Hat Ceremony
        </h3>
        <p style={{ color: '#9ca3af', fontSize: '13px', marginTop: '4px' }}>
          Discover your team&apos;s true Hogwarts House & coding specialty for the Codathon
        </p>
      </div>

      {!sortedHouse ? (
        <div>
          {/* Progress dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
            {QUESTIONS.map((_, i) => (
              <div
                key={i}
                style={{
                  width: '32px',
                  height: '4px',
                  borderRadius: '2px',
                  background: i === currentStep ? '#ffd700' : i < currentStep ? '#b8860b' : 'rgba(255,255,255,0.1)',
                  transition: 'background 0.3s',
                }}
              />
            ))}
          </div>

          <div
            className="font-cinzel"
            style={{
              fontSize: '17px',
              fontWeight: 700,
              color: '#fdf5e6',
              marginBottom: '20px',
              textAlign: 'center',
            }}
          >
            Question {currentStep + 1} of {QUESTIONS.length}:
            <div style={{ fontSize: '15px', fontWeight: 500, color: '#e5e7eb', marginTop: '6px' }}>
              &ldquo;{QUESTIONS[currentStep].text}&rdquo;
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {QUESTIONS[currentStep].options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(opt.house)}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '12px',
                  padding: '14px 18px',
                  color: '#f3f4f6',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'all 0.2s',
                  fontSize: '14px',
                }}
                className="hover:border-yellow-400 hover:bg-yellow-950/20"
              >
                <span>{opt.label}</span>
                <span style={{ color: '#ffd700', fontSize: '12px', fontFamily: 'Cinzel, serif', flexShrink: 0, marginLeft: '12px' }}>
                  Choose ✦
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              background: HOUSE_DATA[sortedHouse].bg,
              border: `2px solid ${HOUSE_DATA[sortedHouse].color}`,
              borderRadius: '16px',
              padding: '28px',
              marginBottom: '20px',
              boxShadow: `0 0 30px ${HOUSE_DATA[sortedHouse].color}40`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
              <HouseCrestBadge house={sortedHouse} size={64} />
            </div>
            <div
              className="font-cinzel"
              style={{
                fontSize: '28px',
                fontWeight: 900,
                color: HOUSE_DATA[sortedHouse].color,
                letterSpacing: '1px',
              }}
            >
              {HOUSE_DATA[sortedHouse].title.toUpperCase()}!
            </div>
            <p
              style={{
                color: '#fdf5e6',
                fontSize: '14px',
                lineHeight: 1.6,
                marginTop: '12px',
                maxWidth: '480px',
                margin: '12px auto 0',
              }}
            >
              {HOUSE_DATA[sortedHouse].desc}
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
            <button
              onClick={resetQuiz}
              className="btn-hogwarts-secondary"
              style={{ fontSize: '13px', padding: '10px 20px' }}
            >
              Try Again
            </button>
            <a
              href={`/register?house=${sortedHouse}`}
              className="btn-hogwarts-primary"
              style={{ fontSize: '13px', padding: '10px 24px' }}
            >
              <SparklesIcon size={16} /> Enrol as {sortedHouse}
            </a>
          </div>
        </div>
      )}
    </div>
  );
};


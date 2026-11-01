'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  HouseCrestBadge,
  HogwartsCrest
} from '../../components/HPCrests';
import {
  getActiveTeamSession,
  setActiveTeamSession,
  getHouseCupQuestions,
  getHouseCupSubmissions,
  submitHouseCupAnswer,
  getHouseScores,
  getHouseCupConfig,
  subscribeToStore
} from '../../lib/store';
import {
  Registration,
  HouseCupDailyQuestion,
  TeamQuizSubmission,
  HouseScore,
  HouseCupConfig
} from '../../types';
import {
  INITIAL_HOUSE_CUP_QUESTIONS,
  INITIAL_HOUSES,
  INITIAL_HOUSE_CUP_CONFIG
} from '../../lib/initialData';

export default function TeamPortalPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [team, setTeam] = useState<Registration | null>(null);
  const [questions, setQuestions] = useState<HouseCupDailyQuestion[]>(INITIAL_HOUSE_CUP_QUESTIONS);
  const [submissions, setSubmissions] = useState<TeamQuizSubmission[]>([]);
  const [houses, setHouses] = useState<HouseScore[]>(INITIAL_HOUSES);
  const [config, setConfig] = useState<HouseCupConfig>(INITIAL_HOUSE_CUP_CONFIG);

  // Active quiz state
  const [selectedQuestion, setSelectedQuestion] = useState<HouseCupDailyQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; points: number; text: string } | null>(null);

  useEffect(() => {
    setMounted(true);
    const load = () => {
      const active = getActiveTeamSession();
      setTeam(active);
      setQuestions(getHouseCupQuestions());
      setSubmissions(getHouseCupSubmissions());
      setHouses(getHouseScores());
      setConfig(getHouseCupConfig());
    };
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, []);

  const handleLogout = () => {
    setActiveTeamSession(null);
    window.location.href = '/login';
  };

  const handleAnswerSubmit = (q: HouseCupDailyQuestion) => {
    if (!team) return;
    if (selectedOption === null) {
      alert('Please choose an answer before casting your spell!');
      return;
    }

    const res = submitHouseCupAnswer(
      team.id,
      team.teamName,
      team.house,
      q.id,
      selectedOption
    );

    setFeedback({
      isCorrect: res.isCorrect,
      points: res.pointsAwarded,
      text: res.isCorrect
        ? `✨ Brilliant! +${res.pointsAwarded} House Points added to ${team.house}!`
        : `❌ Incorrect answer (${res.pointsAwarded} pts). ${res.explanation}`
    });
  };

  if (!mounted) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffd700' }}>
        Loading Wizard Chamber...
      </div>
    );
  }

  // Not logged in: Redirect prompt
  if (!team) {
    return (
      <div
        style={{
          minHeight: 'calc(100vh - 120px)',
          backgroundImage: `radial-gradient(ellipse at center, rgba(7, 9, 19, 0.88) 0%, rgba(3, 4, 10, 0.98) 100%), url('/hp-assets/schedule-bg.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
        }}
      >
        <div
          style={{
            maxWidth: '520px',
            width: '100%',
            background: 'linear-gradient(160deg, rgba(17, 24, 39, 0.95) 0%, rgba(10, 15, 26, 0.98) 100%)',
            border: '2px solid rgba(212, 175, 55, 0.4)',
            borderRadius: '20px',
            padding: '40px 30px',
            textAlign: 'center',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 35px rgba(212, 175, 55, 0.15)',
          }}
        >
          <div style={{ fontSize: '50px', marginBottom: '14px' }}>🔒</div>
          <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 10px' }}>
            Private Team Common Room
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: 1.6, margin: '0 0 24px' }}>
            To view and answer daily House Cup MCQs, please log in with your Team Leader ID &amp; Password.
          </p>
          <Link
            href="/login"
            className="btn-ww-primary"
            style={{ display: 'inline-flex', padding: '12px 32px', fontSize: '14px', textDecoration: 'none' }}
          >
            🔑 Go to Leader Login
          </Link>
        </div>
      </div>
    );
  }

  const teamHouseScore = houses.find(h => h.house === team.house)?.points ?? 0;
  const houseRank = [...houses].sort((a, b) => b.points - a.points).findIndex(h => h.house === team.house) + 1;

  // Head of House message and avatar
  const headOfHouseData: Record<string, { name: string; title: string; image: string; quote: string; color: string }> = {
    Gryffindor: {
      name: 'Professor Minerva McGonagall',
      title: 'Head of Gryffindor House & Deputy Headmistress',
      image: '/hp-assets/head-gryffindor.png',
      quote: '“Gryffindors, I expect courage, but I also expect discipline. Read your problems carefully, act with confidence, and do not let one failed test case shake you. Bravery means trying again.”',
      color: '#e74c3c'
    },
    Slytherin: {
      name: 'Professor Severus Snape',
      title: 'Head of Slytherin House & Potions Master',
      image: '/hp-assets/head-slytherin.png',
      quote: '“Slytherins, ambition is useless without precision. Plan before you type, think of every edge case, and be clever enough to find the efficient solution. Do try not to disappoint me.”',
      color: '#2ecc71'
    },
    Ravenclaw: {
      name: 'Professor Filius Flitwick',
      title: 'Head of Ravenclaw House & Charms Master',
      image: '/hp-assets/head-ravenclaw.png',
      quote: '“Ravenclaws, what a marvellous day for thinking! Trust your wit, enjoy the puzzles, and remember that a clever idea is worth more than a hundred lines of code. Off you go!”',
      color: '#3498db'
    },
    Hufflepuff: {
      name: 'Professor Pomona Sprout',
      title: 'Head of Hufflepuff House & Herbology Mistress',
      image: '/hp-assets/head-hufflepuff.png',
      quote: '“Hufflepuffs, steady effort beats showy tricks every time. Support your teammates, keep your code tidy, and never give up. Hard work and loyalty will carry you through.”',
      color: '#f1c40f'
    }
  };

  const head = headOfHouseData[team.house] || headOfHouseData.Gryffindor;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundImage: `radial-gradient(ellipse at top, rgba(212, 175, 55, 0.08) 0%, rgba(7, 9, 19, 0.98) 70%), url('/hp-assets/schedule-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        backgroundAttachment: 'fixed',
        padding: '50px 20px 100px',
      }}
    >
      <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
        {/* Top Header Card */}
        <div
          style={{
            background: 'linear-gradient(145deg, rgba(17, 24, 39, 0.95) 0%, rgba(10, 15, 26, 0.98) 100%)',
            border: '2px solid rgba(212, 175, 55, 0.45)',
            borderRadius: '18px',
            padding: '28px 30px',
            marginBottom: '35px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.6), 0 0 30px rgba(212, 175, 55, 0.18)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
            <HouseCrestBadge house={team.house} size={64} />
            <div>
              <div
                style={{
                  display: 'inline-block',
                  padding: '3px 12px',
                  borderRadius: '12px',
                  background: 'rgba(255, 215, 0, 0.15)',
                  border: '1px solid #ffd700',
                  color: '#ffd700',
                  fontFamily: 'Cinzel, serif',
                  fontSize: '11px',
                  fontWeight: 800,
                  letterSpacing: '1.5px',
                  marginBottom: '6px',
                }}
              >
                ⚡ COMMON ROOM • {team.house.toUpperCase()} HOUSE
              </div>
              <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '28px', fontWeight: 900, margin: '0 0 4px' }}>
                {team.teamName}
              </h1>
              <div style={{ color: '#94a3b8', fontSize: '13px' }}>
                Leader: <strong style={{ color: '#f8fafc' }}>{team.leaderName}</strong> • {team.college} • Squad ID: <span style={{ fontFamily: 'monospace', color: '#ffd700' }}>{team.id}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            {/* Quick Stats */}
            <div
              style={{
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px',
                padding: '10px 18px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '10.5px', color: '#94a3b8', textTransform: 'uppercase', fontFamily: 'Cinzel, serif' }}>
                Team Score
              </div>
              <div className="font-cinzel" style={{ fontSize: '20px', fontWeight: 900, color: '#ffd700' }}>
                {team.totalPoints || 0} pts
              </div>
            </div>

            <div
              style={{
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px',
                padding: '10px 18px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '10.5px', color: '#94a3b8', textTransform: 'uppercase', fontFamily: 'Cinzel, serif' }}>
                {team.house} Total
              </div>
              <div className="font-cinzel" style={{ fontSize: '20px', fontWeight: 900, color: '#4ade80' }}>
                {teamHouseScore} pts (#{houseRank})
              </div>
            </div>

            <button
              onClick={handleLogout}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.5)',
                color: '#fca5a5',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '12px',
                fontFamily: 'Cinzel, serif',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🚪 Exit Room
            </button>
          </div>
        </div>

        {/* Head of House Address Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(20, 26, 42, 0.96) 0%, rgba(10, 14, 25, 0.98) 100%)',
            border: `2px solid ${head.color}`,
            borderRadius: '18px',
            padding: '24px 28px',
            marginBottom: '32px',
            boxShadow: `0 12px 35px rgba(0, 0, 0, 0.6), 0 0 25px ${head.color}35`,
            display: 'flex',
            alignItems: 'center',
            gap: '26px',
            flexWrap: 'wrap',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={head.image}
            alt={head.name}
            style={{
              width: '100px',
              height: '130px',
              objectFit: 'contain',
              filter: `drop-shadow(0 0 14px ${head.color}80)`,
              flexShrink: 0,
            }}
          />
          <div style={{ flex: '1 1 300px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ fontSize: '18px' }}>📜</span>
              <span
                className="font-cinzel"
                style={{
                  fontSize: '11.5px',
                  color: head.color,
                  letterSpacing: '2px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                }}
              >
                Words of Wisdom • {head.title}
              </span>
            </div>
            <h3
              className="font-cinzel"
              style={{
                fontSize: '19px',
                fontWeight: 900,
                color: '#ffd700',
                margin: '0 0 8px',
              }}
            >
              {head.name}
            </h3>
            <blockquote
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontStyle: 'italic',
                fontSize: '15px',
                lineHeight: 1.65,
                color: '#f8fafc',
                margin: 0,
                borderLeft: `3px solid ${head.color}`,
                paddingLeft: '14px',
              }}
            >
              {head.quote}
            </blockquote>
          </div>
        </div>

        {/* Navigation shortcut to Leaderboard */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '22px', fontWeight: 800, margin: 0 }}>
              Prelude House Cup Daily Questions Arena
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '13px', margin: '3px 0 0' }}>
              Solve challenges daily as a squad. Positive points boost your House hourglass, while wrong answers incur penalties!
            </p>
          </div>

          <Link
            href="/leaderboard"
            className="btn-hogwarts-secondary"
            style={{ padding: '8px 18px', fontSize: '12.5px', textDecoration: 'none' }}
          >
            🏆 View Live House Standings
          </Link>
        </div>

        {/* Daily MCQs Container */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {questions.map((q, qIdx) => {
            const alreadySubmitted = submissions.find(
              s => s.teamId === team.id && s.questionId === q.id
            );

            return (
              <div
                key={q.id}
                style={{
                  background: 'linear-gradient(160deg, rgba(16, 22, 38, 0.95) 0%, rgba(8, 12, 22, 0.98) 100%)',
                  border: '1.5px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '16px',
                  padding: '26px',
                  boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
                }}
              >
                {/* Header row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: '6px',
                        background: 'rgba(255, 215, 0, 0.15)',
                        color: '#ffd700',
                        fontFamily: 'Cinzel, serif',
                        fontSize: '11px',
                        fontWeight: 700,
                      }}
                    >
                      {q.dateStr}
                    </span>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: '6px',
                        background: 'rgba(59, 130, 246, 0.15)',
                        color: '#93c5fd',
                        fontSize: '11px',
                        fontWeight: 600,
                      }}
                    >
                      {q.category}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                      style={{
                        color: '#4ade80',
                        fontSize: '13px',
                        fontWeight: 800,
                        fontFamily: 'Cinzel, serif',
                      }}
                    >
                      +{q.points} House Pts
                    </span>
                    <span
                      style={{
                        color: '#f87171',
                        fontSize: '12px',
                        fontWeight: 700,
                        fontFamily: 'Cinzel, serif',
                      }}
                    >
                      -{q.negativePoints ?? 5} Penalty
                    </span>
                  </div>
                </div>

                <h3
                  style={{
                    color: '#f8fafc',
                    fontSize: '16.5px',
                    fontWeight: 700,
                    lineHeight: 1.5,
                    margin: '0 0 18px',
                  }}
                >
                  Q{qIdx + 1}. {q.question}
                </h3>

                {/* Options Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', marginBottom: '18px' }}>
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedQuestion?.id === q.id && selectedOption === optIdx;
                    const isSubmittedOption = alreadySubmitted?.selectedOption === optIdx;

                    return (
                      <button
                        key={optIdx}
                        disabled={!!alreadySubmitted}
                        onClick={() => {
                          setSelectedQuestion(q);
                          setSelectedOption(optIdx);
                          setFeedback(null);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '14px 18px',
                          borderRadius: '10px',
                          background: isSubmittedOption
                            ? (alreadySubmitted.isCorrect ? 'rgba(34, 197, 94, 0.25)' : 'rgba(239, 68, 68, 0.25)')
                            : isSelected
                            ? 'rgba(255, 215, 0, 0.2)'
                            : 'rgba(255, 255, 255, 0.04)',
                          border: isSubmittedOption
                            ? (alreadySubmitted.isCorrect ? '1.5px solid #22c55e' : '1.5px solid #ef4444')
                            : isSelected
                            ? '1.5px solid #ffd700'
                            : '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#e2e8f0',
                          fontSize: '13.5px',
                          cursor: alreadySubmitted ? 'default' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          transition: 'all 0.2s',
                        }}
                      >
                        <span
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            background: isSelected ? '#ffd700' : 'rgba(255,255,255,0.1)',
                            color: isSelected ? '#111827' : '#94a3b8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Submission State or Action */}
                {alreadySubmitted ? (
                  <div
                    style={{
                      padding: '12px 18px',
                      borderRadius: '10px',
                      background: alreadySubmitted.isCorrect ? 'rgba(34, 197, 94, 0.14)' : 'rgba(239, 68, 68, 0.14)',
                      border: `1px solid ${alreadySubmitted.isCorrect ? '#22c55e' : '#ef4444'}`,
                      color: alreadySubmitted.isCorrect ? '#86efac' : '#fca5a5',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <span>
                      {alreadySubmitted.isCorrect
                        ? `✓ Solved by ${alreadySubmitted.teamName}! (+${alreadySubmitted.pointsAwarded} pts to ${alreadySubmitted.house})`
                        : `✗ Attempted by ${alreadySubmitted.teamName} (Incorrect: ${alreadySubmitted.pointsAwarded} pts). ${q.explanation}`}
                    </span>
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>Recorded on {new Date(alreadySubmitted.submittedAt).toLocaleDateString()}</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
                    <button
                      onClick={() => handleAnswerSubmit(q)}
                      disabled={selectedQuestion?.id !== q.id || selectedOption === null}
                      className="btn-ww-primary"
                      style={{
                        padding: '10px 26px',
                        fontSize: '13px',
                        opacity: selectedQuestion?.id === q.id && selectedOption !== null ? 1 : 0.6,
                      }}
                    >
                      ⚡ Cast Team Answer for {team.house}
                    </button>

                    {feedback && selectedQuestion?.id === q.id && (
                      <div
                        style={{
                          fontSize: '13.5px',
                          color: feedback.isCorrect ? '#86efac' : '#fca5a5',
                          fontWeight: 700,
                        }}
                      >
                        {feedback.text}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


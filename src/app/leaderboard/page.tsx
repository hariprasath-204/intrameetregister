'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  TrophyIcon,
  SparklesIcon,
  SearchIcon,
  CheckCircleIcon
} from '../../components/Icons';
import { HouseCrestBadge } from '../../components/HPCrests';
import {
  getHouseScores,
  getRegistrations,
  getHouseCupQuestions,
  getHouseCupSubmissions,
  getActiveTeamSession,
  submitHouseCupAnswer,
  subscribeToStore
} from '../../lib/store';
import {
  HouseScore,
  Registration,
  House,
  HouseCupDailyQuestion,
  TeamQuizSubmission
} from '../../types';
import {
  INITIAL_HOUSES,
  INITIAL_REGISTRATIONS,
  INITIAL_HOUSE_CUP_QUESTIONS
} from '../../lib/initialData';

const leaderboardStyles = `
  @keyframes houseSway {
    0%   { transform: rotate(-4deg) translateY(0px); }
    25%  { transform: rotate(0deg) translateY(-4px); }
    50%  { transform: rotate(4deg) translateY(0px); }
    75%  { transform: rotate(0deg) translateY(-4px); }
    100% { transform: rotate(-4deg) translateY(0px); }
  }
  @keyframes professorFloat {
    0%   { transform: translateY(0px) rotate(-1.5deg); }
    33%  { transform: translateY(-6px) rotate(0deg); }
    66%  { transform: translateY(-3px) rotate(1.5deg); }
    100% { transform: translateY(0px) rotate(-1.5deg); }
  }
  @keyframes glowPulse {
    0%, 100% { filter: drop-shadow(0 0 8px currentColor) drop-shadow(0 4px 14px rgba(0,0,0,0.9)); }
    50%       { filter: drop-shadow(0 0 20px currentColor) drop-shadow(0 4px 14px rgba(0,0,0,0.9)); }
  }
  .house-crest-sway {
    animation: houseSway 3.8s ease-in-out infinite;
    transform-origin: center bottom;
  }
  .professor-float {
    animation: professorFloat 4.5s ease-in-out infinite;
    transform-origin: center bottom;
  }
`;

export default function LeaderboardPage() {
  const [mounted, setMounted] = useState(false);
  const [houses, setHouses] = useState<HouseScore[]>(INITIAL_HOUSES);
  const [registrations, setRegistrations] = useState<Registration[]>(INITIAL_REGISTRATIONS);
  const [questions, setQuestions] = useState<HouseCupDailyQuestion[]>(INITIAL_HOUSE_CUP_QUESTIONS);
  const [submissions, setSubmissions] = useState<TeamQuizSubmission[]>([]);
  const [activeTeam, setActiveTeam] = useState<Registration | null>(null);

  // Filter & search
  const [selectedHouseFilter, setSelectedHouseFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Daily Quiz state
  const [selectedQuestion, setSelectedQuestion] = useState<HouseCupDailyQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; points: number; text: string } | null>(null);

  useEffect(() => {
    setMounted(true);
    const load = () => {
      setHouses(getHouseScores());
      setRegistrations(getRegistrations());
      setQuestions(getHouseCupQuestions());
      setSubmissions(getHouseCupSubmissions());
      setActiveTeam(getActiveTeamSession());
    };
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, []);

  const sortedHouses = [...houses].sort((a, b) => b.points - a.points);
  const maxHousePoints = Math.max(...houses.map(h => h.points), 1);

  // Head of House information
  const headOfHouseData: Record<string, { name: string; image: string; quote: string; color: string }> = {
    Gryffindor: {
      name: 'Prof. McGonagall',
      image: '/hp-assets/head-gryffindor.png',
      quote: '“Gryffindors, I expect courage, but I also expect discipline. Read your problems carefully, act with confidence, and do not let one failed test case shake you. Bravery means trying again.”',
      color: '#e74c3c'
    },
    Slytherin: {
      name: 'Prof. Snape',
      image: '/hp-assets/head-slytherin.png',
      quote: '“Slytherins, ambition is useless without precision. Plan before you type, think of every edge case, and be clever enough to find the efficient solution. Do try not to disappoint me.”',
      color: '#2ecc71'
    },
    Ravenclaw: {
      name: 'Prof. Flitwick',
      image: '/hp-assets/head-ravenclaw.png',
      quote: '“Ravenclaws, what a marvellous day for thinking! Trust your wit, enjoy the puzzles, and remember that a clever idea is worth more than a hundred lines of code. Off you go!”',
      color: '#3498db'
    },
    Hufflepuff: {
      name: 'Prof. Sprout',
      image: '/hp-assets/head-hufflepuff.png',
      quote: '“Hufflepuffs, steady effort beats showy tricks every time. Support your teammates, keep your code tidy, and never give up. Hard work and loyalty will carry you through.”',
      color: '#f1c40f'
    }
  };

  // Advantage mapping according to rankings
  const getHouseAdvantage = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          title: '🔥 1st Place House Advantage',
          rounds: 'ALL 3 ROUNDS (Round 1, Round 2 & Round 3)',
          perk: '1 Free Hint / 50-50 in Round 1 + 10 mins extra time or 1 test bypass in Round 2 + 1 Judge re-evaluation retry in Round 3!',
          badgeBg: '#ffd700',
          badgeText: '#111827',
          glow: '0 0 25px rgba(255, 215, 0, 0.35)',
          border: '#ffd700',
        };
      case 2:
        return {
          title: '⚡ 2nd Place House Advantage',
          rounds: 'FIRST 2 ROUNDS (Round 1 & Round 2)',
          perk: '1 Free Hint in Round 1 Golden Snitch Chase + 5 mins extra baton pass time in Round 2 Triwizard Relay!',
          badgeBg: '#c0c0c0',
          badgeText: '#111827',
          glow: '0 0 20px rgba(192, 192, 192, 0.3)',
          border: '#c0c0c0',
        };
      case 3:
        return {
          title: '🥉 3rd Place House Advantage',
          rounds: 'ROUND 1 ONLY (The Golden Snitch Chase)',
          perk: '1 Free Hint / question skip immunity in Round 1!',
          badgeBg: '#cd7f32',
          badgeText: '#111827',
          glow: '0 0 15px rgba(205, 127, 50, 0.25)',
          border: '#cd7f32',
        };
      default:
        return {
          title: '🛡️ 4th Place House Standing',
          rounds: 'No Round Advantage',
          perk: 'Participates with full House spirit and determination in all Codathon trials.',
          badgeBg: '#475569',
          badgeText: '#f8fafc',
          glow: 'none',
          border: '#475569',
        };
    }
  };

  const handleAnswerSubmit = (q: HouseCupDailyQuestion) => {
    if (!activeTeam) {
      alert('Please log in with your Team Leader ID & Password to submit answers for your House!');
      return;
    }
    if (selectedOption === null) {
      alert('Please select an option first!');
      return;
    }

    const res = submitHouseCupAnswer(
      activeTeam.id,
      activeTeam.teamName,
      activeTeam.house,
      q.id,
      selectedOption
    );

    setFeedback({
      isCorrect: res.isCorrect,
      points: res.pointsAwarded,
      text: res.isCorrect
        ? `✨ Brilliant! +${res.pointsAwarded} House Points added to ${activeTeam.house}!`
        : `❌ Incorrect. ${res.explanation}`
    });
  };

  // Filter registrations
  const filteredTeams = registrations
    .filter(r => {
      if (selectedHouseFilter !== 'All' && r.house !== selectedHouseFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.teamName.toLowerCase().includes(q) ||
          r.leaderName.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));

  return (
    <>
    <style dangerouslySetInnerHTML={{ __html: leaderboardStyles }} />
    <div
      style={{
        minHeight: '100vh',
        backgroundImage: `radial-gradient(ellipse at top, rgba(212, 175, 55, 0.1) 0%, rgba(7, 9, 19, 0.98) 70%), url('/hp-assets/schedule-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        backgroundAttachment: 'fixed',
        padding: '50px 20px 100px',
      }}
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '45px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 20px',
              borderRadius: '20px',
              border: '1px solid rgba(255, 215, 0, 0.45)',
              background: 'rgba(255, 215, 0, 0.08)',
              color: '#ffd700',
              fontFamily: 'Cinzel, serif',
              fontSize: '12px',
              letterSpacing: '2px',
              marginBottom: '14px',
              textTransform: 'uppercase',
              fontWeight: 700,
            }}
          >
            <span>🏆 PRELUDE HOUSE CUP TOURNAMENT</span>
          </div>

          <h1
            className="font-cinzel ww-gold-title"
            style={{
              fontSize: 'clamp(32px, 5vw, 50px)',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '3px',
              margin: '0',
            }}
          >
            The Great Hogwarts House Cup
          </h1>
        </div>

        {/* ========================================================
            EXPLANATION BANNER: WHY HOUSE CUP & WHAT TEAMS EARN
            ======================================================== */}
        <div
          style={{
            background: 'linear-gradient(145deg, rgba(17, 24, 39, 0.95) 0%, rgba(10, 15, 26, 0.98) 100%)',
            border: '2px solid rgba(212, 175, 55, 0.4)',
            borderRadius: '18px',
            padding: '32px 30px',
            marginBottom: '45px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.6), 0 0 25px rgba(212, 175, 55, 0.15)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '30px' }}>📜</span>
            <div>
              <h2
                className="font-cinzel"
                style={{
                  fontSize: '22px',
                  fontWeight: 900,
                  color: '#ffd700',
                  margin: 0,
                  letterSpacing: '1px',
                }}
              >
                Why The House Cup & What Teams Earn
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>
                Everything you need to know about team collaboration, daily challenges, and round perks.
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
              marginBottom: '26px',
            }}
          >
            <div
              style={{
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                padding: '20px',
              }}
            >
              <div style={{ color: '#ffd700', fontFamily: 'Cinzel, serif', fontWeight: 800, fontSize: '15px', marginBottom: '8px' }}>
                1. What is the House Cup?
              </div>
              <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.6, margin: 0 }}>
                It is a <strong>pre-Codathon prelude challenge</strong> running ahead of the main competition. After enrolling, the Admin assigns your team a Hogwarts House and sends your Team Leader a confidential <strong>Login ID & Password</strong> via email.
              </p>
            </div>

            <div
              style={{
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                padding: '20px',
              }}
            >
              <div style={{ color: '#ffd700', fontFamily: 'Cinzel, serif', fontWeight: 800, fontSize: '15px', marginBottom: '8px' }}>
                2. Daily Team MCQs
              </div>
              <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.6, margin: 0 }}>
                Every day, Admin publishes <strong>N technical and algorithmic puzzles</strong>. All teams within the same House answer together. Every correct answer adds points to your <strong>House Hourglass</strong> and personal team tally.
              </p>
            </div>

            <div
              style={{
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                padding: '20px',
              }}
            >
              <div style={{ color: '#ffd700', fontFamily: 'Cinzel, serif', fontWeight: 800, fontSize: '15px', marginBottom: '8px' }}>
                3. Final Eve Deadline
              </div>
              <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.6, margin: 0 }}>
                The House Cup <strong>locks one day before Codathon day</strong>. The House with the most points earns the ultimate tournament perks, giving member teams a tactical edge during the official rounds.
              </p>
            </div>
          </div>
        </div>

        {/* ========================================================
            FOUR HOUSES STANDINGS & LIVE ADVANTAGES
            ======================================================== */}
        <div style={{ marginBottom: '50px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>
                Live Hourglasses Standings
              </h2>
            </div>
            {activeTeam && (
              <div
                style={{
                  padding: '6px 16px',
                  background: 'rgba(212, 175, 55, 0.15)',
                  border: '1px solid #ffd700',
                  borderRadius: '12px',
                  color: '#ffd700',
                  fontFamily: 'Cinzel, serif',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                🏰 Logged in as: <strong>{activeTeam.teamName}</strong> ({activeTeam.house})
              </div>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '22px',
            }}
          >
            {sortedHouses.map((h, idx) => {
              const rank = idx + 1;
              const adv = getHouseAdvantage(rank);
              const teamCount = registrations.filter(r => r.house === h.house).length;

              return (
                <div
                  key={h.house}
                  style={{
                    background: 'linear-gradient(160deg, rgba(20, 26, 42, 0.95) 0%, rgba(10, 14, 25, 0.98) 100%)',
                    border: `2px solid ${h.color}`,
                    borderRadius: '16px',
                    padding: '28px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: adv.glow,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {/* Rank Badge */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '14px',
                      right: '14px',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      background: adv.badgeBg,
                      color: adv.badgeText,
                      fontFamily: 'Cinzel, serif',
                      fontSize: '11px',
                      fontWeight: 800,
                    }}
                  >
                    RANK #{rank}
                  </div>

                  <div>
                    {/* House crest + name row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                      <div className="house-crest-sway" style={{ animationDelay: `${idx * 0.8}s` }}>
                        <HouseCrestBadge house={h.house} size={72} />
                      </div>
                      <div>
                        <h3 className="font-cinzel" style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                          {h.house}
                        </h3>
                        <span style={{ fontSize: '12px', color: '#94a3b8' }} suppressHydrationWarning>
                          {mounted ? teamCount : 0} Enrolled Teams
                        </span>
                      </div>
                    </div>

                    {/* Points bar */}
                    <div style={{ margin: '14px 0 10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>House Points</span>
                        <span className="font-cinzel" style={{ fontSize: '26px', fontWeight: 900, color: h.secondaryColor || '#ffd700' }}>
                          {h.points} pts
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${Math.min(100, (h.points / maxHousePoints) * 100)}%`,
                            height: '100%',
                            background: h.color,
                            borderRadius: '4px',
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </div>
                    </div>

                    {/* Head of House Address — full quote, floating professor */}
                    {headOfHouseData[h.house] && (
                      <div
                        className="professor-quote-banner"
                        style={{
                          background: 'rgba(0, 0, 0, 0.45)',
                          border: `1px solid ${headOfHouseData[h.house].color}50`,
                          borderRadius: '12px',
                          padding: '14px 14px 14px 10px',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '14px',
                          margin: '14px 0 6px',
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={headOfHouseData[h.house].image}
                          alt={headOfHouseData[h.house].name}
                          className="professor-float professor-avatar"
                          style={{
                            width: '80px',
                            height: '108px',
                            objectFit: 'contain',
                            filter: `drop-shadow(0 0 10px ${headOfHouseData[h.house].color}80) drop-shadow(0 4px 16px rgba(0,0,0,0.9))`,
                            flexShrink: 0,
                            animationDelay: `${idx * 1.1}s`,
                          }}
                        />
                        <div>
                          <div
                            className="font-cinzel"
                            style={{
                              fontSize: '12px',
                              fontWeight: 800,
                              color: headOfHouseData[h.house].color,
                              marginBottom: '6px',
                              letterSpacing: '0.5px',
                            }}
                          >
                            {headOfHouseData[h.house].name}
                          </div>
                          <p
                            style={{
                              fontFamily: "'Playfair Display', Georgia, serif",
                              fontStyle: 'italic',
                              fontSize: '12px',
                              lineHeight: 1.6,
                              color: '#e2e8f0',
                              margin: 0,
                            }}
                          >
                            {headOfHouseData[h.house].quote}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', marginTop: '10px', fontFamily: 'Cinzel, serif' }}>
                    {h.motto}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================
            ENROLLED TEAMS ROSTER
            ======================================================== */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '22px', fontWeight: 800, margin: 0 }}>
                Enrolled Wizard Squads
              </h2>
            </div>

            {/* Filter Buttons */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['All', 'Gryffindor', 'Ravenclaw', 'Slytherin', 'Hufflepuff'].map((house) => (
                <button
                  key={house}
                  onClick={() => setSelectedHouseFilter(house)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    background: selectedHouseFilter === house ? '#ffd700' : 'rgba(255, 255, 255, 0.05)',
                    color: selectedHouseFilter === house ? '#111827' : '#e2e8f0',
                    fontFamily: 'Cinzel, serif',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {house}
                </button>
              ))}
            </div>
          </div>

          <div
            className="table-responsive-wrapper"
            style={{
              background: 'rgba(15, 20, 32, 0.95)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '16px',
              overflow: 'hidden',
            }}
          >
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(0,0,0,0.5)', borderBottom: '1px solid rgba(212, 175, 55, 0.2)' }}>
                    <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px' }}>RANK</th>
                    <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px' }}>TEAM SQUAD</th>
                    <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px' }}>ASSIGNED HOUSE</th>
                    <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px' }}>LEADER</th>
                    <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px' }}>COLLEGE / INSTITUTION</th>
                    <th style={{ padding: '16px 20px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '12px', textAlign: 'right' }}>POINTS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTeams.map((team, idx) => (
                    <tr
                      key={team.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                        background: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)',
                      }}
                    >
                      <td style={{ padding: '14px 20px', color: idx < 3 ? '#ffd700' : '#94a3b8', fontWeight: 800, fontFamily: 'Cinzel, serif' }}>
                        #{idx + 1}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>{team.teamName}</div>
                        <div style={{ color: '#64748b', fontSize: '11px', fontFamily: 'monospace' }}>{team.id}</div>
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <HouseCrestBadge house={team.house} size={24} />
                          <span style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: 600 }}>{team.house}</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 20px', color: '#cbd5e1', fontSize: '13px' }}>
                        {team.leaderName}
                      </td>
                      <td style={{ padding: '14px 20px', color: '#94a3b8', fontSize: '12px' }}>
                        {team.college}
                      </td>
                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <span
                          className="font-cinzel"
                          style={{
                            fontSize: '16px',
                            fontWeight: 900,
                            color: '#ffd700',
                          }}
                        >
                          {team.totalPoints || 0} pts
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

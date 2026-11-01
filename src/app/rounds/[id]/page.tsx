'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  WandIcon,
  ClockIcon,
  TrophyIcon,
  ShieldIcon,
  CheckCircleIcon,
  SparklesIcon,
  ScrollIcon
} from '../../../components/Icons';
import { getRound, getRounds, submitRound, subscribeToStore } from '../../../lib/store';
import { RoundConfig } from '../../../types';
import { ROUND_1_QUESTIONS, INITIAL_ROUNDS } from '../../../lib/initialData';

export default function RoundDetailPage() {
  const params = useParams();
  const roundId = Number(params?.id || 1);

  const [round, setRound] = useState<RoundConfig | undefined>(INITIAL_ROUNDS.find(r => r.id === roundId));
  const [teamId, setTeamId] = useState('');
  const [teamName, setTeamName] = useState('');

  // Round 1 Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Round 2 Code Submission State
  const [codeLanguage, setCodeLanguage] = useState('python');
  const [codeSnippet, setCodeSnippet] = useState(
    '# Cast your spell here\ndef escape_dragon(maze_grid, start, exit):\n    """Return shortest steps to reach exit without waking Horntail."""\n    pass'
  );
  const [round2Repo, setRound2Repo] = useState('');
  const [round2Success, setRound2Success] = useState(false);

  // Round 3 Hackathon State
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [round3Success, setRound3Success] = useState(false);

  useEffect(() => {
    const load = () => setRound(getRound(roundId));
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, [roundId]);

  if (!round) {
    return (
      <div style={{ maxWidth: '800px', margin: '60px auto', textAlign: 'center', padding: '0 20px' }}>
        <h2 className="font-cinzel" style={{ color: '#ffd700', fontSize: '24px' }}>Trial Not Found in Hogwarts Archives</h2>
        <Link href="/rounds" className="btn-hogwarts-primary" style={{ marginTop: '20px' }}>
          Return to Trials
        </Link>
      </div>
    );
  }

  // Handle Quiz Answer selection
  const handleSelectQuiz = (qId: string, optIdx: number) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [qId]: optIdx }));
  };

  // Submit Quiz for Round 1
  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamId.trim()) {
      alert('Please enter your Hogwarts Registration ID (e.g. HOG-2026-XXXX)');
      return;
    }

    let calculated = 0;
    ROUND_1_QUESTIONS.forEach(q => {
      if (quizAnswers[q.id] === q.correctIndex) {
        calculated += q.points;
      }
    });

    setQuizScore(calculated);
    setQuizSubmitted(true);

    submitRound({
      teamId: teamId.trim(),
      teamName: teamName || 'Wizarding Team',
      roundNumber: 1,
      score: calculated,
      data: {
        quizScore: calculated,
        quizAnswers,
      },
    });
  };

  // Submit Round 2
  const handleRound2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamId.trim()) {
      alert('Please enter your Hogwarts Registration ID');
      return;
    }

    submitRound({
      teamId: teamId.trim(),
      teamName: teamName || 'Wizarding Team',
      roundNumber: 2,
      data: {
        codeLanguage,
        codeSnippet,
        repoUrl: round2Repo,
      },
    });

    setRound2Success(true);
  };

  // Submit Round 3
  const handleRound3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamId.trim() || !projectTitle.trim() || !githubUrl.trim()) {
      alert('Please fill in Team ID, Project Title, and GitHub Repository URL.');
      return;
    }

    submitRound({
      teamId: teamId.trim(),
      teamName: teamName || 'Wizarding Team',
      roundNumber: 3,
      data: {
        projectTitle,
        projectDescription: projectDesc,
        githubUrl,
        demoUrl,
        videoUrl,
      },
    });

    setRound3Success(true);
  };

  return (
    <div style={{ maxWidth: '980px', margin: '40px auto', padding: '0 20px' }}>
      {/* Top Breadcrumb */}
      <div style={{ marginBottom: '20px' }}>
        <Link href="/rounds" style={{ color: '#d4af37', fontSize: '13px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          ← Back to All Trials
        </Link>
      </div>

      {/* Trial Header Banner */}
      <div className="magic-card" style={{ padding: '36px 30px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
          <span
            style={{
              background: 'rgba(212, 175, 55, 0.2)',
              border: '1px solid #ffd700',
              color: '#ffd700',
              fontSize: '13px',
              fontFamily: 'Cinzel, serif',
              fontWeight: 800,
              padding: '4px 14px',
              borderRadius: '9999px',
            }}
          >
            TRIAL {round.id} OF 3
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#cbd5e1', fontSize: '13px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ClockIcon size={16} style={{ color: '#ffd700' }} />
              {round.durationMinutes} Minutes
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <TrophyIcon size={16} style={{ color: '#ffd700' }} />
              Max {round.maxScore} Galleons
            </span>
          </div>
        </div>

        <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '30px', fontWeight: 900, marginBottom: '8px' }}>
          {round.magicalName}
        </h1>
        <p style={{ color: '#e2e8f0', fontSize: '14px', fontStyle: 'italic', marginBottom: '16px' }}>
          {round.tagline}
        </p>
        <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6 }}>
          {round.description}
        </p>
      </div>

      {/* Team ID Bar */}
      <div
        style={{
          background: 'rgba(20, 16, 35, 0.7)',
          border: '1px solid rgba(212, 175, 55, 0.3)',
          borderRadius: '12px',
          padding: '18px 24px',
          marginBottom: '32px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          alignItems: 'center',
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', fontWeight: 700, marginBottom: '4px' }}>
            YOUR REGISTRATION ID *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. HOG-2026-7A1B"
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            style={{
              width: '100%',
              background: 'rgba(0, 0, 0, 0.5)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '6px',
              padding: '8px 12px',
              color: '#fff',
              fontSize: '13px',
              fontFamily: 'monospace',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', fontWeight: 700, marginBottom: '4px' }}>
            TEAM NAME (OPTIONAL)
          </label>
          <input
            type="text"
            placeholder="e.g. Order of the Binary"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            style={{
              width: '100%',
              background: 'rgba(0, 0, 0, 0.5)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '6px',
              padding: '8px 12px',
              color: '#fff',
              fontSize: '13px',
            }}
          />
        </div>
      </div>

      {/* ========================================================
          ROUND 1 CONTENT: CHAMBER OF SYNTAX & LOGIC CHARMS
          ======================================================== */}
      {roundId === 1 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '22px', fontWeight: 800 }}>
              The 5 Chamber Invocations (MCQ Trial)
            </h2>
            {quizSubmitted && (
              <span style={{ background: '#064e3b', border: '1px solid #10b981', color: '#6ee7b7', padding: '6px 16px', borderRadius: '9999px', fontSize: '13px', fontWeight: 800 }}>
                Score: {quizScore} / 20 Galleons
              </span>
            )}
          </div>

          <form onSubmit={handleQuizSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '30px' }}>
              {ROUND_1_QUESTIONS.map((q, idx) => {
                const selected = quizAnswers[q.id];
                return (
                  <div key={q.id} className="magic-card" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span className="font-cinzel" style={{ fontSize: '12px', color: '#ffd700', fontWeight: 700 }}>
                        QUESTION {idx + 1} • {q.points} PTS
                      </span>
                      <span style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>
                        {q.spellContext}
                      </span>
                    </div>

                    <p style={{ color: '#f3f4f6', fontSize: '15px', fontWeight: 600, marginBottom: '16px', lineHeight: 1.5 }}>
                      {q.question}
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                      {q.options.map((opt, optIdx) => {
                        const isChosen = selected === optIdx;
                        let btnStyle: React.CSSProperties = {
                          background: isChosen ? 'rgba(212, 175, 55, 0.25)' : 'rgba(255, 255, 255, 0.03)',
                          border: isChosen ? '2px solid #ffd700' : '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: '8px',
                          padding: '12px 14px',
                          color: isChosen ? '#ffd700' : '#e5e7eb',
                          textAlign: 'left',
                          fontSize: '13px',
                          cursor: quizSubmitted ? 'default' : 'pointer',
                        };

                        if (quizSubmitted) {
                          if (optIdx === q.correctIndex) {
                            btnStyle = { ...btnStyle, background: 'rgba(34, 197, 94, 0.25)', border: '2px solid #22c55e', color: '#86efac' };
                          } else if (isChosen && optIdx !== q.correctIndex) {
                            btnStyle = { ...btnStyle, background: 'rgba(239, 68, 68, 0.25)', border: '2px solid #ef4444', color: '#fca5a5' };
                          }
                        }

                        return (
                          <button
                            type="button"
                            key={optIdx}
                            disabled={quizSubmitted}
                            onClick={() => handleSelectQuiz(q.id, optIdx)}
                            style={btnStyle}
                          >
                            <span>{String.fromCharCode(65 + optIdx)}. </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div style={{ marginTop: '14px', background: 'rgba(0, 0, 0, 0.4)', borderRadius: '6px', padding: '10px 14px', fontSize: '12px', color: '#cbd5e1' }}>
                        <strong style={{ color: '#ffd700' }}>Grimoire Note:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!quizSubmitted ? (
              <button type="submit" className="btn-hogwarts-primary" style={{ width: '100%', padding: '14px', fontSize: '15px' }}>
                <WandIcon size={18} />
                <span>Submit Chamber Answers to the Goblet</span>
              </button>
            ) : (
              <div style={{ textAlign: 'center', background: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22c55e', borderRadius: '12px', padding: '20px' }}>
                <CheckCircleIcon size={32} style={{ color: '#4ade80', margin: '0 auto 8px' }} />
                <h3 className="font-cinzel" style={{ color: '#86efac', fontSize: '18px', fontWeight: 800 }}>
                  Trial 1 Answers Recorded!
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '13px', marginTop: '4px' }}>
                  Your team has been awarded {quizScore} Galleon points on the live leaderboard.
                </p>
                <Link href="/leaderboard" className="btn-hogwarts-secondary" style={{ marginTop: '14px', display: 'inline-block' }}>
                  View House Standings
                </Link>
              </div>
            )}
          </form>
        </div>
      )}

      {/* ========================================================
          ROUND 2 CONTENT: THE TRIWIZARD ALGORITHM MAZE
          ======================================================== */}
      {roundId === 2 && (
        <div>
          <div className="magic-card" style={{ padding: '28px', marginBottom: '28px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '8px' }}>
              Problem: The Hungarian Horntail Escape (Shortest Path Traversal)
            </h3>
            <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.6, marginBottom: '16px' }}>
              You are placed in an <code>N x M</code> magical grid filled with sleeping dragons, enchanted portkeys, and stone obstacles. Given starting point <code>(0, 0)</code> and the Golden Cup at <code>(N-1, M-1)</code>, compute the minimum number of spell jumps needed without venturing into any adjacent dragon fire cell.
            </p>

            <div style={{ background: 'rgba(0, 0, 0, 0.4)', borderRadius: '8px', padding: '14px', fontSize: '12px', color: '#94a3b8', fontFamily: 'monospace' }}>
              <div>Input: grid = [[0, 0, 1], [1, 0, 0], [0, 0, 0]]</div>
              <div>Output: 4 steps</div>
              <div style={{ marginTop: '6px', color: '#ffd700' }}>Constraints: 1 ≤ N, M ≤ 1000, Time Limit: 1.0s, Memory: 256MB</div>
            </div>
          </div>

          <form onSubmit={handleRound2Submit} className="magic-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <label className="font-cinzel" style={{ fontSize: '14px', color: '#ffd700', fontWeight: 700 }}>
                Cast Your Algorithmic Spell (Code):
              </label>

              <select
                value={codeLanguage}
                onChange={(e) => setCodeLanguage(e.target.value)}
                style={{
                  background: 'rgba(0, 0, 0, 0.6)',
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                  color: '#ffd700',
                  borderRadius: '6px',
                  padding: '6px 12px',
                  fontSize: '12px',
                }}
              >
                <option value="python">Python 3</option>
                <option value="cpp">C++ 20</option>
                <option value="java">Java 21</option>
                <option value="javascript">JavaScript (Node.js)</option>
              </select>
            </div>

            <textarea
              rows={10}
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              style={{
                width: '100%',
                background: '#090d16',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                borderRadius: '8px',
                padding: '14px',
                color: '#86efac',
                fontFamily: 'monospace',
                fontSize: '13px',
                marginBottom: '16px',
              }}
            />

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>
                GitHub Repository / Gist / Solution Link (Optional):
              </label>
              <input
                type="url"
                placeholder="https://github.com/myteam/triwizard-maze"
                value={round2Repo}
                onChange={(e) => setRound2Repo(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  color: '#fff',
                  fontSize: '13px',
                }}
              />
            </div>

            {round2Success ? (
              <div style={{ textAlign: 'center', background: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22c55e', borderRadius: '8px', padding: '16px' }}>
                <CheckCircleIcon size={24} style={{ color: '#4ade80', margin: '0 auto 6px' }} />
                <div style={{ color: '#86efac', fontWeight: 700 }}>Maze Solution Submitted to the Goblet!</div>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>Your code is being evaluated against the test cases.</div>
              </div>
            ) : (
              <button type="submit" className="btn-hogwarts-primary" style={{ width: '100%', padding: '12px', fontSize: '14px' }}>
                <SparklesIcon size={16} />
                <span>Submit Algorithm Solution</span>
              </button>
            )}
          </form>
        </div>
      )}

      {/* ========================================================
          ROUND 3 CONTENT: THE GRAND SORCERY HACKATHON
          ======================================================== */}
      {roundId === 3 && (
        <div>
          <div className="magic-card" style={{ padding: '28px', marginBottom: '28px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '8px' }}>
              The 4 Magical Problem Tracks
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginTop: '14px' }}>
              <div style={{ background: 'rgba(255, 215, 0, 0.05)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '8px', padding: '12px' }}>
                <div style={{ fontSize: '20px' }}>🔮</div>
                <div style={{ fontWeight: 700, color: '#ffd700', fontSize: '13px', marginTop: '4px' }}>Magical EdTech</div>
                <div style={{ fontSize: '11px', color: '#9ca3af' }}>AI-powered spell tutors, interactive sorting quizzes, dynamic learning wands.</div>
              </div>

              <div style={{ background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '8px', padding: '12px' }}>
                <div style={{ fontSize: '20px' }}>🏦</div>
                <div style={{ fontWeight: 700, color: '#60a5fa', fontSize: '13px', marginTop: '4px' }}>Gringotts FinTech</div>
                <div style={{ fontSize: '11px', color: '#9ca3af' }}>Fraud-resistant vaults, automated Galleon transactions, cryptographic spells.</div>
              </div>

              <div style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', padding: '12px' }}>
                <div style={{ fontSize: '20px' }}>🧪</div>
                <div style={{ fontWeight: 700, color: '#34d399', fontSize: '13px', marginTop: '4px' }}>Potions & HealthTech</div>
                <div style={{ fontSize: '11px', color: '#9ca3af' }}>Predictive diagnosis charms, herbal potion dosage calculators, biometric rings.</div>
              </div>

              <div style={{ background: 'rgba(168, 85, 247, 0.05)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '8px', padding: '12px' }}>
                <div style={{ fontSize: '20px' }}>🧹</div>
                <div style={{ fontWeight: 700, color: '#c084fc', fontSize: '13px', marginTop: '4px' }}>Autonomous Mobility</div>
                <div style={{ fontSize: '11px', color: '#9ca3af' }}>Autonomous flying brooms, smart Floo network routing, computer vision trackers.</div>
              </div>
            </div>
          </div>

          <form onSubmit={handleRound3Submit} className="magic-card" style={{ padding: '28px' }}>
            <h3 className="font-cinzel" style={{ fontSize: '18px', fontWeight: 800, color: '#ffd700', marginBottom: '18px' }}>
              Final Project Submission Portal
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Marauder AI: Realtime Campus Sentinel"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '13px',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>
                  GitHub Repository Link *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://github.com/wizard/my-project"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '13px',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>
                  Live Demo / Deployment URL
                </label>
                <input
                  type="url"
                  placeholder="https://marauder-ai.vercel.app"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '13px',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>
                  Video Pitch / YouTube / Drive Link
                </label>
                <input
                  type="url"
                  placeholder="https://youtube.com/watch?v=..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '13px',
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>
                Project Description & Tech Stack
              </label>
              <textarea
                rows={4}
                placeholder="Describe your architecture, the muggle problem solved, and how magical spells (Next.js, AI, Firebase) were conjured..."
                value={projectDesc}
                onChange={(e) => setProjectDesc(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '6px',
                  padding: '10px 12px',
                  color: '#fff',
                  fontSize: '13px',
                }}
              />
            </div>

            {round3Success ? (
              <div style={{ textAlign: 'center', background: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22c55e', borderRadius: '8px', padding: '16px' }}>
                <CheckCircleIcon size={24} style={{ color: '#4ade80', margin: '0 auto 6px' }} />
                <div style={{ color: '#86efac', fontWeight: 700 }}>Grand Hackathon Project Submitted!</div>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>The Wizengamot Judges will evaluate your submission. Best of luck!</div>
              </div>
            ) : (
              <button type="submit" className="btn-hogwarts-primary" style={{ width: '100%', padding: '12px', fontSize: '14px' }}>
                <WandIcon size={16} />
                <span>Submit Grand Project to the Council</span>
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}


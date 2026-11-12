'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  LockIcon,
  KeyIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EditIcon,
  TrashIcon,
  PlusIcon,
  DownloadIcon,
  SearchIcon,
  SparklesIcon,
  TrophyIcon,
  OwlIcon,
  ShieldIcon,
  EyeIcon
} from '../../components/Icons';
import { HouseCrestBadge, HogwartsCrest } from '../../components/HPCrests';
import {
  getEventConfig,
  saveEventConfig,
  getRounds,
  updateRound,
  getAnnouncements,
  addAnnouncement,
  deleteAnnouncement,
  getHouseScores,
  updateHouseScore,
  getRegistrations,
  updateRegistrationStatus,
  deleteRegistration,
  clearAllSampleData,
  getSchedule,
  updateScheduleItem,
  addScheduleItem,
  deleteScheduleItem,
  getPrizes,
  updatePrize,
  addPrize,
  deletePrize,
  getHouseCupQuestions,
  saveHouseCupQuestions,
  addHouseCupQuestion,
  updateHouseCupQuestion,
  deleteHouseCupQuestion,
  getHouseCupConfig,
  updateHouseCupConfig,
  saveRegistrations,
  checkAdminAuth,
  setAdminAuth,
  subscribeToStore
} from '../../lib/store';
import { EventConfig, RoundConfig, Announcement, HouseScore, Registration, House, ScheduleItem, PrizePosition, HouseCupDailyQuestion, HouseCupConfig } from '../../types';
import { INITIAL_EVENT_CONFIG, INITIAL_ROUNDS, INITIAL_HOUSES, INITIAL_ANNOUNCEMENTS, INITIAL_REGISTRATIONS, INITIAL_SCHEDULE, INITIAL_PRIZES, INITIAL_HOUSE_CUP_QUESTIONS, INITIAL_HOUSE_CUP_CONFIG } from '../../lib/initialData';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'event' | 'schedule' | 'prizes' | 'rounds' | 'registrations' | 'housecup' | 'announcements' | 'houses'>('overview');

  // State data
  const [config, setConfig] = useState<EventConfig>(INITIAL_EVENT_CONFIG);
  const [rounds, setRounds] = useState<RoundConfig[]>(INITIAL_ROUNDS);
  const [registrations, setRegistrations] = useState<Registration[]>(INITIAL_REGISTRATIONS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [houses, setHouses] = useState<HouseScore[]>(INITIAL_HOUSES);
  const [scheduleList, setScheduleList] = useState<ScheduleItem[]>(INITIAL_SCHEDULE);
  const [prizesList, setPrizesList] = useState<PrizePosition[]>(INITIAL_PRIZES);
  const [houseCupQuestions, setHouseCupQuestions] = useState<HouseCupDailyQuestion[]>(INITIAL_HOUSE_CUP_QUESTIONS);
  const [houseCupConfig, setHouseCupConfig] = useState<HouseCupConfig>(INITIAL_HOUSE_CUP_CONFIG);

  // New House Cup Question Form
  const [newHcqDay, setNewHcqDay] = useState(1);
  const [newHcqDateStr, setNewHcqDateStr] = useState('Day 1 - Daily Challenge');
  const [newHcqCategory, setNewHcqCategory] = useState<'Algorithm' | 'Data Structures' | 'Debugging' | 'Logical Spell' | 'Tech Trivia'>('Algorithm');
  const [newHcqQuestion, setNewHcqQuestion] = useState('');
  const [newHcqOptA, setNewHcqOptA] = useState('');
  const [newHcqOptB, setNewHcqOptB] = useState('');
  const [newHcqOptC, setNewHcqOptC] = useState('');
  const [newHcqOptD, setNewHcqOptD] = useState('');
  const [newHcqCorrect, setNewHcqCorrect] = useState(0);
  const [newHcqPoints, setNewHcqPoints] = useState(20);
  const [newHcqNegPoints, setNewHcqNegPoints] = useState(5);
  const [newHcqExpl, setNewHcqExpl] = useState('');

  // New schedule item form
  const [newSchedTime, setNewSchedTime] = useState('');
  const [newSchedTitle, setNewSchedTitle] = useState('');
  const [newSchedDesc, setNewSchedDesc] = useState('');
  const [newSchedStage, setNewSchedStage] = useState('Event Timeline');
  const [newSchedBadge, setNewSchedBadge] = useState('Scheduled');
  const [newSchedIcon, setNewSchedIcon] = useState('⚡');
  const [newSchedLink, setNewSchedLink] = useState('');

  // Search & filter
  const [regFilter, setRegFilter] = useState<'all' | 'pending' | 'verified' | 'rejected' | 'blocked'>('all');
  const [regSearch, setRegSearch] = useState('');
  const [previewProof, setPreviewProof] = useState<string | null>(null);
  const [selectedTeamModal, setSelectedTeamModal] = useState<Registration | null>(null);

  // New announcement form
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');
  const [newAnnSender, setNewAnnSender] = useState('Headmaster Dumbledore');
  const [newAnnType, setNewAnnType] = useState<'urgent' | 'info' | 'scroll'>('scroll');

  // Success toast message
  const [toast, setToast] = useState('');

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    setIsAuthenticated(checkAdminAuth());
    const load = () => {
      setConfig(getEventConfig());
      setRounds(getRounds());
      setRegistrations(getRegistrations());
      setAnnouncements(getAnnouncements());
      setHouses(getHouseScores());
      setScheduleList(getSchedule());
      setPrizesList(getPrizes());
      setHouseCupQuestions(getHouseCupQuestions());
      setHouseCupConfig(getHouseCupConfig());
    };
    load();
    const unsub = subscribeToStore(load);
    return () => unsub();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'softtech.admin.st@gmail.com', password: passwordInput.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('hogwarts_admin_token', data.token);
        }
        setAdminAuth(true);
        setIsAuthenticated(true);
        setAuthError('');
        triggerToast('Alohomora! Access granted to Headmaster Sanctum.');
      } else {
        setAuthError(data.error || 'Incorrect Admin Password!');
      }
    } catch {
      setAuthError('Authentication verification failed.');
    }
  };

  const handleLogout = () => {
    setAdminAuth(false);
    setIsAuthenticated(false);
    window.location.href = '/login';
  };

  // Event Config Save
  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveEventConfig(config);
    triggerToast('Event details updated across the entire website!');
  };

  // Round Update
  const handleUpdateRound = (id: number, updates: Partial<RoundConfig>) => {
    updateRound(id, updates);
    triggerToast(`Round ${id} settings updated!`);
  };

  // Payment Status Change & Automated Dispatch
  const handleSetRegStatus = async (id: string, status: 'verified' | 'rejected' | 'pending' | 'blocked', notes?: string) => {
    const targetReg = registrations.find(r => r.id === id);

    // Auto-generate credentials on approval if not present
    let assignedLoginId = targetReg?.loginId;
    let assignedPassword = targetReg?.loginPassword;

    if (status === 'verified' && targetReg) {
      if (!assignedLoginId) {
        const houseCode = (targetReg.house || 'GRY').substring(0, 3).toUpperCase();
        const randNum = Math.floor(100 + Math.random() * 900);
        assignedLoginId = `LEADER-${houseCode}-${randNum}`;
      }
      if (!assignedPassword) {
        assignedPassword = targetReg.preferredPassword || `magic${Math.floor(1000 + Math.random() * 9000)}`;
      }

      // Update in storage with new credentials
      const updated = registrations.map(r => r.id === id ? {
        ...r,
        paymentStatus: status,
        loginId: assignedLoginId,
        loginPassword: assignedPassword,
        notes: notes !== undefined ? notes : r.notes
      } : r);
      saveRegistrations(updated);

      // Collect all 3 team member emails
      const recipientEmails = [
        targetReg.leaderEmail,
        ...(targetReg.members || []).map(m => m.email)
      ].filter(Boolean);

      // Dispatch Harry Potter themed approval email
      try {
        fetch('/api/send-approval-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            teamName: targetReg.teamName,
            house: targetReg.house,
            loginId: assignedLoginId,
            loginPassword: assignedPassword,
            emails: recipientEmails,
            leaderName: targetReg.leaderName,
          })
        }).catch(() => {});
      } catch {}

      triggerToast(`⚡ Approved! Credentials generated & Owl dispatched to all 3 member emails.`);
    } else {
      updateRegistrationStatus(id, status, notes);
      triggerToast(`Registration ${id} marked as ${status.toUpperCase()}!`);
    }
  };

  // Add Announcement
  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnTitle.trim() || !newAnnContent.trim()) return;
    addAnnouncement({
      title: newAnnTitle.trim(),
      content: newAnnContent.trim(),
      sender: newAnnSender.trim(),
      type: newAnnType,
      active: true,
    });
    setNewAnnTitle('');
    setNewAnnContent('');
    triggerToast('Owl dispatched! Announcement is now live.');
  };

  // Export Roster to CSV
  const handleExportCSV = () => {
    const headers = ['Registration ID', 'Team Name', 'House', 'Leader Name', 'Leader Email', 'Leader Phone', 'College', 'Team Size', 'Payment Status', 'Fee Paid', 'UTR Reference', 'Desk Check-In', 'Registered At'];
    const rows = registrations.map(r => [
      r.id,
      `"${r.teamName.replace(/"/g, '""')}"`,
      r.house,
      `"${r.leaderName.replace(/"/g, '""')}"`,
      r.leaderEmail,
      r.leaderPhone,
      `"${r.college.replace(/"/g, '""')}"`,
      r.teamSize,
      r.paymentStatus,
      r.paymentAmount,
      r.transactionId,
      (r as any).isCheckedIn ? 'ARRIVED' : 'NOT_CHECKED_IN',
      r.registeredAt,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `hogwarts_codathon_participants_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    triggerToast('Participant roster exported to CSV!');
  };

  // If NOT Authenticated, show Login Screen
  if (!isAuthenticated) {
    return (
      <div style={{ maxWidth: '440px', margin: '80px auto', padding: '0 20px' }}>
        <div className="magic-card" style={{ padding: '40px 32px', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🗝</div>
          <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '26px', fontWeight: 900 }}>
            Headmaster Sanctum
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '13px', marginTop: '6px', marginBottom: '24px' }}>
            Whisper the Alohomora passkey to access event administrative controls
          </p>

          {authError && (
            <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', borderRadius: '8px', padding: '10px', color: '#fca5a5', fontSize: '13px', marginBottom: '18px' }}>
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '20px' }}>
              <input
                type="password"
                required
                placeholder="Enter Alohomora Spell Key..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(0, 0, 0, 0.5)',
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  color: '#fff',
                  fontSize: '14px',
                  textAlign: 'center',
                  fontFamily: 'monospace',
                }}
              />
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '8px' }}>
                Enter admin password to access controls
              </div>
            </div>

            <button type="submit" className="btn-hogwarts-primary" style={{ width: '100%', padding: '12px', fontSize: '14px' }}>
              <KeyIcon size={16} />
              <span>Unlock Admin Controls</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Filtered registrations
  const filteredRegs = registrations.filter(r => {
    if (regFilter !== 'all' && r.paymentStatus !== regFilter) return false;
    if (regSearch.trim()) {
      const q = regSearch.toLowerCase();
      return r.teamName.toLowerCase().includes(q) || r.leaderName.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || r.transactionId.toLowerCase().includes(q);
    }
    return true;
  });

  const totalRevenue = registrations.filter(r => r.paymentStatus === 'verified').reduce((sum, r) => sum + (r.paymentAmount || 0), 0);
  const pendingCount = registrations.filter(r => r.paymentStatus === 'pending').length;
  const verifiedCount = registrations.filter(r => r.paymentStatus === 'verified').length;
  const totalWizards = registrations.reduce((sum, r) => sum + (r.teamSize || 1), 0);

  return (
    <div style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 20px' }}>
      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            background: 'linear-gradient(135deg, #1f1406, #3a270c)',
            border: '2px solid #ffd700',
            color: '#fdf5e6',
            padding: '12px 20px',
            borderRadius: '10px',
            boxShadow: '0 0 25px rgba(212, 175, 55, 0.5)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13px',
          }}
          className="font-cinzel"
        >
          <SparklesIcon size={16} style={{ color: '#ffd700' }} />
          <span>{toast}</span>
        </div>
      )}

      {/* Admin Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '24px' }}>🧙‍♂️</span>
            <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '28px', fontWeight: 900 }}>
              Headmaster Admin Command
            </h1>
          </div>
          <p style={{ color: '#9ca3af', fontSize: '13px', marginTop: '2px' }}>
            Full control over event details, 3 trials, dynamic fees, payment approvals, & announcements
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleExportCSV} className="btn-hogwarts-secondary" style={{ fontSize: '12px', padding: '8px 16px' }}>
            <DownloadIcon size={14} /> Export CSV Roster
          </button>
          <button onClick={handleLogout} className="btn-hogwarts-secondary" style={{ fontSize: '12px', padding: '8px 16px', borderColor: '#ef4444', color: '#f87171' }}>
            Lock Sanctum (Logout)
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <div className="magic-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '11px', color: '#9ca3af', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>TOTAL TEAMS</div>
          <div className="font-cinzel gold-gradient-text" style={{ fontSize: '28px', fontWeight: 900, marginTop: '4px' }}>
            {registrations.length}
          </div>
          <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>{totalWizards} Total Wizards</div>
        </div>

        <div className="magic-card" style={{ padding: '18px 20px', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ fontSize: '11px', color: '#f59e0b', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>PENDING PAYMENTS</div>
          <div className="font-cinzel" style={{ fontSize: '28px', fontWeight: 900, color: '#fbbf24', marginTop: '4px' }}>
            {pendingCount}
          </div>
          <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>Require Approval</div>
        </div>

        <div className="magic-card" style={{ padding: '18px 20px', borderLeft: '4px solid #10b981' }}>
          <div style={{ fontSize: '11px', color: '#10b981', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>VERIFIED PASSES</div>
          <div className="font-cinzel" style={{ fontSize: '28px', fontWeight: 900, color: '#34d399', marginTop: '4px' }}>
            {verifiedCount}
          </div>
          <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>Ready for Trials</div>
        </div>

        <div className="magic-card" style={{ padding: '18px 20px', borderLeft: '4px solid #ffd700' }}>
          <div style={{ fontSize: '11px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>REVENUE COLLECTED</div>
          <div className="font-cinzel gold-gradient-text" style={{ fontSize: '28px', fontWeight: 900, marginTop: '4px' }}>
            ₹{totalRevenue.toLocaleString()}
          </div>
          <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>In Hogwarts Vault</div>
        </div>

        <div className="magic-card" style={{ padding: '18px 20px', borderLeft: '4px solid #60a5fa' }}>
          <div style={{ fontSize: '11px', color: '#60a5fa', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>SEATS REMAINING</div>
          <div className="font-cinzel" style={{ fontSize: '28px', fontWeight: 900, color: '#93c5fd', marginTop: '4px' }}>
            {Math.max(0, 200 - registrations.length)} / 200
          </div>
          <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>Hard Cap at 200 Teams</div>
        </div>

        <div className="magic-card" style={{ padding: '18px 20px', borderLeft: '4px solid #a855f7' }}>
          <div style={{ fontSize: '11px', color: '#a855f7', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>DESK CHECK-IN</div>
          <div className="font-cinzel" style={{ fontSize: '28px', fontWeight: 900, color: '#d8b4fe', marginTop: '4px' }}>
            {registrations.filter(r => (r as any).isCheckedIn).length}
          </div>
          <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>Teams Arrived at PG Lab</div>
        </div>
      </div>

      {/* Professional Segmented Navigation Command Bar */}
      <div
        className="admin-nav-tabs"
        style={{
          background: 'linear-gradient(180deg, rgba(17, 22, 38, 0.85) 0%, rgba(8, 10, 20, 0.95) 100%)',
          border: '1.5px solid rgba(212, 175, 55, 0.35)',
          borderRadius: '16px',
          padding: '8px 12px',
          marginBottom: '28px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          alignItems: 'center',
        }}
      >
        {[
          { id: 'overview', icon: '📊', label: 'Overview' },
          { id: 'registrations', icon: '🎟️', label: 'Registrations & Desk', badge: pendingCount > 0 ? `${pendingCount} Pending` : undefined, badgeColor: '#f59e0b' },
          { id: 'rounds', icon: '⚡', label: '3 Trials Controller' },
          { id: 'housecup', icon: '🏆', label: 'House Cup MCQs' },
          { id: 'houses', icon: '🏰', label: 'House Points' },
          { id: 'event', icon: '📅', label: 'Venue & FAQ' },
          { id: 'schedule', icon: '⏳', label: 'Timeline' },
          { id: 'prizes', icon: '🏅', label: 'Prizes' },
          { id: 'announcements', icon: '🦉', label: 'Owl Posts' },
        ].map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: isActive
                  ? 'linear-gradient(135deg, #d4af37 0%, #ffd700 100%)'
                  : 'transparent',
                color: isActive ? '#0a0d18' : '#cbd5e1',
                border: isActive
                  ? '1px solid #ffd700'
                  : '1px solid transparent',
                borderRadius: '10px',
                padding: '8px 14px',
                fontSize: '12.5px',
                fontFamily: 'Cinzel, serif',
                fontWeight: isActive ? 800 : 600,
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: isActive
                  ? '0 4px 15px rgba(255, 215, 0, 0.35)'
                  : 'none',
              }}
            >
              <span style={{ fontSize: '14px' }}>{t.icon}</span>
              <span>{t.label}</span>
              {t.badge && (
                <span
                  style={{
                    background: isActive ? '#78350f' : t.badgeColor || '#ffd700',
                    color: isActive ? '#fef3c7' : '#000',
                    fontSize: '10px',
                    fontWeight: 800,
                    borderRadius: '9999px',
                    padding: '2px 7px',
                    letterSpacing: '0.3px',
                  }}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================
          TAB: OVERVIEW
          ======================================================== */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="magic-card" style={{ padding: '24px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, marginBottom: '14px' }}>
              Quick Control Actions
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <button
                onClick={() => {
                  const toggled = !config.registrationOpen;
                  const updated = { ...config, registrationOpen: toggled };
                  setConfig(updated);
                  saveEventConfig(updated);
                  triggerToast(`Registrations are now ${toggled ? 'OPEN' : 'CLOSED'}!`);
                }}
                style={{
                  background: config.registrationOpen ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  border: config.registrationOpen ? '1px solid #22c55e' : '1px solid #ef4444',
                  borderRadius: '10px',
                  padding: '16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>REGISTRATION STATUS</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: config.registrationOpen ? '#4ade80' : '#f87171', marginTop: '4px' }}>
                  {config.registrationOpen ? '🟢 OPEN (Click to Close)' : '🔴 CLOSED (Click to Open)'}
                </div>
              </button>

              <button
                onClick={() => setActiveTab('registrations')}
                style={{
                  background: 'rgba(212, 175, 55, 0.1)',
                  border: '1px solid #d4af37',
                  borderRadius: '10px',
                  padding: '16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>PAYMENT APPROVALS</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#ffd700', marginTop: '4px' }}>
                  ⚡ Review {pendingCount} Pending
                </div>
              </button>

              <button
                onClick={() => setActiveTab('rounds')}
                style={{
                  background: 'rgba(59, 130, 246, 0.1)',
                  border: '1px solid #3b82f6',
                  borderRadius: '10px',
                  padding: '16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>TRIAL ROUNDS STATUS</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#60a5fa', marginTop: '4px' }}>
                  Manage Live Rounds
                </div>
              </button>
            </div>
          </div>

          {/* Rounds Quick Status Overview */}
          <div className="magic-card" style={{ padding: '24px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>
              Current 3 Trials State
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {rounds.map(r => (
                <div key={r.id} style={{ background: 'rgba(0,0,0,0.4)', borderRadius: '10px', padding: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span className="font-cinzel" style={{ fontWeight: 700, color: '#ffd700', fontSize: '13px' }}>Round {r.id}</span>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, color: r.status === 'active' ? '#4ade80' : '#9ca3af' }}>
                      {r.status}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, color: '#f3f4f6', fontSize: '14px', marginBottom: '4px' }}>{r.magicalName}</div>
                  <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '12px' }}>{r.venue} • {r.durationMinutes} min</div>
                  <button
                    onClick={() => {
                      const nextStatus = r.status === 'active' ? 'completed' : r.status === 'upcoming' ? 'active' : 'upcoming';
                      handleUpdateRound(r.id, { status: nextStatus });
                    }}
                    style={{
                      background: 'rgba(212, 175, 55, 0.15)',
                      border: '1px solid #d4af37',
                      color: '#ffd700',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      cursor: 'pointer',
                    }}
                  >
                    Change Status (Currently: {r.status})
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB: REGISTRATIONS & PAYMENTS MANAGER
          ======================================================== */}
      {activeTab === 'registrations' && (
        <div className="magic-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
            <div>
              <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800 }}>
                Wizard Registrations & Payment Proofs
              </h2>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                Review UPI UTRs and screenshots, approve passes, or disqualify
              </div>
            </div>

            {/* Filter Pills & Sorting Action */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                onClick={() => {
                  if (confirm('🎩 Run Sorting Hat Ceremony? This will automatically and evenly distribute all teams across Gryffindor, Ravenclaw, Hufflepuff, and Slytherin.')) {
                    const houses: House[] = ['Gryffindor', 'Ravenclaw', 'Hufflepuff', 'Slytherin'];
                    const updated = registrations.map((r, i) => ({
                      ...r,
                      house: houses[i % 4],
                    }));
                    saveRegistrations(updated);
                    triggerToast(`🎩 Sorting Hat ceremony complete! ${updated.length} teams sorted evenly across 4 Houses.`);
                  }
                }}
                style={{
                  background: 'linear-gradient(135deg, rgba(212,175,55,0.25), rgba(255,215,0,0.1))',
                  color: '#ffd700',
                  border: '1.5px solid #ffd700',
                  borderRadius: '9999px',
                  padding: '4px 14px',
                  fontSize: '11px',
                  fontFamily: 'Cinzel, serif',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>🎩</span> Auto-Sort All Houses
              </button>

              {/* Clean Corrupted / Empty Teams Button */}
              <button
                onClick={() => {
                  const cleaned = registrations.filter(r => r && r.id && r.teamName && r.teamName.trim().length > 0);
                  const removedCount = registrations.length - cleaned.length;
                  saveRegistrations(cleaned);
                  setRegistrations(cleaned);
                  triggerToast(removedCount > 0 ? `🧹 Removed ${removedCount} empty/corrupted default team(s)!` : 'All registrations are valid!');
                }}
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  color: '#f87171',
                  border: '1px solid #ef4444',
                  borderRadius: '9999px',
                  padding: '4px 12px',
                  fontSize: '11px',
                  fontFamily: 'Cinzel, serif',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>🧹</span> Clean Invalid Teams
              </button>

              {/* Wipe All Sample Data Button */}
              <button
                onClick={() => {
                  if (confirm('⚠️ Wipe all sample registrations and reset database to zero? This will start with an empty team roster for real participant registrations.')) {
                    clearAllSampleData();
                    setRegistrations([]);
                    triggerToast('All sample data and dummy teams wiped! Starting fresh with 0 registrations.');
                  }
                }}
                style={{
                  background: 'rgba(185, 28, 28, 0.25)',
                  color: '#fca5a5',
                  border: '1px solid #dc2626',
                  borderRadius: '9999px',
                  padding: '4px 12px',
                  fontSize: '11px',
                  fontFamily: 'Cinzel, serif',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>🗑️</span> Wipe All Sample Data
              </button>

              {(['all', 'pending', 'verified', 'rejected', 'blocked'] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setRegFilter(status)}
                  style={{
                    background: regFilter === status ? '#ffd700' : 'rgba(255,255,255,0.05)',
                    color: regFilter === status ? '#111827' : '#e5e7eb',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '9999px',
                    padding: '4px 12px',
                    fontSize: '11px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <div style={{ marginBottom: '18px' }}>
            <input
              type="text"
              placeholder="Search by Team Name, ID, Leader, or UTR..."
              value={regSearch}
              onChange={(e) => setRegSearch(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                borderRadius: '8px',
                padding: '8px 14px',
                color: '#fff',
                fontSize: '13px',
              }}
            />
          </div>

          {/* Registrations List */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(212, 175, 55, 0.3)', color: '#ffd700', fontFamily: 'Cinzel, serif' }}>
                  <th style={{ padding: '10px 8px' }}>TEAM / ID</th>
                  <th style={{ padding: '10px 8px' }}>ASSIGNED HOUSE</th>
                  <th style={{ padding: '10px 8px' }}>LEADER & CREDENTIALS</th>
                  <th style={{ padding: '10px 8px' }}>COLLEGE / SIZE</th>
                  <th style={{ padding: '10px 8px' }}>PAYMENT / UTR</th>
                  <th style={{ padding: '10px 8px' }}>STATUS</th>
                  <th style={{ padding: '10px 8px' }}>DESK CHECK-IN</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegs.map((reg, regIdx) => (
                  <tr key={reg.id || `reg-${regIdx}`} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ fontWeight: 700, color: '#f3f4f6' }}>{reg.teamName}</div>
                      <div style={{ fontFamily: 'monospace', color: '#9ca3af' }}>{reg.id}</div>
                    </td>

                    <td style={{ padding: '12px 8px' }}>
                      <select
                        value={reg.house || 'Gryffindor'}
                        onChange={(e) => {
                          const newHouse = e.target.value as House;
                          const updated = registrations.map(r => r.id === reg.id ? { ...r, house: newHouse } : r);
                          saveRegistrations(updated);
                          triggerToast(`Assigned ${reg.teamName} to ${newHouse}!`);
                        }}
                        style={{
                          background: 'rgba(0,0,0,0.6)',
                          border: '1px solid rgba(212,175,55,0.4)',
                          color: '#ffd700',
                          borderRadius: '6px',
                          padding: '4px 8px',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <option value="Gryffindor">🦁 Gryffindor</option>
                        <option value="Ravenclaw">🦅 Ravenclaw</option>
                        <option value="Slytherin">🐍 Slytherin</option>
                        <option value="Hufflepuff">🦡 Hufflepuff</option>
                      </select>
                    </td>

                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ color: '#e5e7eb', fontWeight: 600 }}>{reg.leaderName}</div>
                      <div style={{ color: '#9ca3af', fontSize: '11px' }}>{reg.leaderEmail}</div>
                      <div style={{ marginTop: '4px', display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span style={{ fontSize: '10px', color: '#60a5fa', fontFamily: 'monospace' }}>
                          ID: {reg.loginId || 'Not set'}
                        </span>
                        <span style={{ fontSize: '10px', color: '#ffd700', fontFamily: 'monospace' }}>
                          PW: {reg.loginPassword || 'Not set'}
                        </span>
                        <button
                          onClick={() => {
                            const houseCode = (reg.house || 'GRY').substring(0, 3).toUpperCase();
                            const newId = prompt('Assign Login ID for Leader:', reg.loginId || `LEADER-${houseCode}-${Math.floor(100 + Math.random()*900)}`);
                            if (newId) {
                              const newPw = prompt('Assign Password for Leader:', reg.loginPassword || 'magic2027');
                              if (newPw) {
                                const updated = registrations.map(r => r.id === reg.id ? { ...r, loginId: newId, loginPassword: newPw } : r);
                                saveRegistrations(updated);
                                triggerToast(`Credentials saved for ${reg.teamName}!`);
                              }
                            }
                          }}
                          style={{
                            background: 'rgba(212,175,55,0.2)',
                            border: '1px solid rgba(212,175,55,0.4)',
                            color: '#ffd700',
                            borderRadius: '4px',
                            padding: '2px 6px',
                            fontSize: '10px',
                            cursor: 'pointer',
                          }}
                        >
                          ✎ Edit
                        </button>
                      </div>
                    </td>

                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ color: '#e5e7eb' }}>{reg.college}</div>
                      <div style={{ color: '#ffd700', fontSize: '11px' }}>{reg.teamSize} Wizards</div>
                    </td>

                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ fontWeight: 700, color: '#86efac' }}>₹{reg.paymentAmount}</div>
                      <div style={{ fontFamily: 'monospace', color: '#cbd5e1', fontSize: '11px' }}>
                        {reg.transactionId}
                      </div>
                      {reg.paymentProofUrl && (
                        <button
                          onClick={() => setPreviewProof(reg.paymentProofUrl || null)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#60a5fa',
                            textDecoration: 'underline',
                            cursor: 'pointer',
                            fontSize: '11px',
                            padding: 0,
                            marginTop: '2px',
                          }}
                        >
                          👁 View Screenshot
                        </button>
                      )}
                    </td>

                    <td style={{ padding: '12px 8px' }}>
                      {reg.isBlocked || reg.paymentStatus === 'blocked' ? (
                        <span style={{ background: '#450a0a', color: '#f87171', border: '1px solid #ef4444', padding: '3px 8px', borderRadius: '4px', fontWeight: 800, fontSize: '10px' }}>
                          ⛔ BLOCKED
                        </span>
                      ) : reg.paymentStatus === 'verified' ? (
                        <span style={{ background: '#064e3b', color: '#6ee7b7', padding: '3px 8px', borderRadius: '4px', fontWeight: 700, fontSize: '10px' }}>
                          VERIFIED
                        </span>
                      ) : reg.paymentStatus === 'pending' ? (
                        <span style={{ background: '#78350f', color: '#fde68a', padding: '3px 8px', borderRadius: '4px', fontWeight: 700, fontSize: '10px' }}>
                          PENDING
                        </span>
                      ) : (
                        <span style={{ background: '#7f1d1d', color: '#fca5a5', padding: '3px 8px', borderRadius: '4px', fontWeight: 700, fontSize: '10px' }}>
                          REJECTED
                        </span>
                      )}
                    </td>

                    <td style={{ padding: '12px 8px' }}>
                      <button
                        onClick={() => {
                          const currentChecked = Boolean((reg as any).isCheckedIn);
                          const updated = registrations.map(r => r.id === reg.id ? { ...r, isCheckedIn: !currentChecked } : r);
                          saveRegistrations(updated);
                          triggerToast(!currentChecked ? `✅ Marked ${reg.teamName} as Checked In at PG Lab Desk!` : `Marked ${reg.teamName} as Absent`);
                        }}
                        style={{
                          background: (reg as any).isCheckedIn ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                          border: (reg as any).isCheckedIn ? '1.5px solid #22c55e' : '1px solid rgba(255, 255, 255, 0.2)',
                          color: (reg as any).isCheckedIn ? '#4ade80' : '#9ca3af',
                          borderRadius: '6px',
                          padding: '4px 10px',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {(reg as any).isCheckedIn ? '✓ Arrived' : '⏳ Check In'}
                      </button>
                    </td>

                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {/* View Full Details Button */}
                        <button
                          onClick={() => setSelectedTeamModal(reg)}
                          title="View Full Team & Participant Details"
                          style={{
                            background: 'rgba(212, 175, 55, 0.15)',
                            border: '1px solid #d4af37',
                            color: '#ffd700',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            cursor: 'pointer',
                            fontWeight: 700,
                          }}
                        >
                          👁 Details
                        </button>

                        {/* Approve Button */}
                        {reg.paymentStatus !== 'verified' && (
                          <button
                            onClick={() => handleSetRegStatus(reg.id, 'verified')}
                            title="Approve Payment"
                            style={{
                              background: '#16a34a',
                              border: 'none',
                              color: '#fff',
                              borderRadius: '4px',
                              padding: '4px 8px',
                              fontSize: '11px',
                              cursor: 'pointer',
                              fontWeight: 700,
                            }}
                          >
                            ✓ Approve
                          </button>
                        )}

                        {/* Block / Unblock Team (Stops Login) */}
                        {reg.isBlocked || reg.paymentStatus === 'blocked' ? (
                          <button
                            onClick={() => {
                              handleSetRegStatus(reg.id, 'verified', 'Unblocked by admin');
                              triggerToast(`Team ${reg.teamName} unblocked! Login access restored.`);
                            }}
                            title="Unblock team login"
                            style={{
                              background: 'rgba(74, 222, 128, 0.2)',
                              border: '1px solid #4ade80',
                              color: '#4ade80',
                              borderRadius: '4px',
                              padding: '4px 8px',
                              fontSize: '11px',
                              cursor: 'pointer',
                              fontWeight: 700,
                            }}
                          >
                            Unblock
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              if (confirm(`Block team "${reg.teamName}"? This will disable their login access immediately.`)) {
                                handleSetRegStatus(reg.id, 'blocked', 'Blocked by admin');
                              }
                            }}
                            title="Block team login"
                            style={{
                              background: 'rgba(239, 68, 68, 0.2)',
                              border: '1px solid #ef4444',
                              color: '#f87171',
                              borderRadius: '4px',
                              padding: '4px 8px',
                              fontSize: '11px',
                              cursor: 'pointer',
                              fontWeight: 700,
                            }}
                          >
                            ⛔ Block
                          </button>
                        )}

                        {/* Delete Team Button */}
                        <button
                          onClick={() => {
                            const name = reg.teamName || reg.id || 'this team';
                            if (confirm(`⚠️ Permanently DELETE "${name}"? This will remove all their data from the database and cannot be undone.`)) {
                              deleteRegistration(reg.id);
                              setRegistrations(prev => prev.filter(r => r.id !== reg.id));
                              triggerToast(`Team "${name}" deleted permanently.`);
                            }
                          }}
                          title="Permanently Delete Team"
                          style={{
                            background: 'rgba(127, 29, 29, 0.5)',
                            border: '1px solid #ef4444',
                            color: '#fca5a5',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            cursor: 'pointer',
                            fontWeight: 700,
                          }}
                        >
                          🗑 Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredRegs.length === 0 && (
              <div style={{ textAlign: 'center', padding: '30px 0', color: '#9ca3af' }}>
                No registrations found matching the criteria.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB: PRELUDE HOUSE CUP DAILY MCQS & TIMELINE
          ======================================================== */}
      {activeTab === 'housecup' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* House Cup Timeline & Dates Controller */}
          <div className="magic-card" style={{ padding: '28px' }}>
            <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '6px' }}>
              ⏳ Prelude House Cup Timeline &amp; Dates
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '13px', margin: '0 0 20px' }}>
              Prelude House Cup starts before Codathon and officially ends <strong style={{ color: '#ffd700' }}>one day before the Codathon main event</strong>.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>
                  House Cup Start Date
                </label>
                <input
                  type="date"
                  value={houseCupConfig.startDate ? houseCupConfig.startDate.split('T')[0] : '2027-01-02'}
                  onChange={(e) => {
                    const newStart = `${e.target.value}T00:00:00Z`;
                    updateHouseCupConfig({ startDate: newStart });
                    triggerToast('House Cup start date updated in Firebase!');
                  }}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(212,175,55,0.4)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>
                  House Cup End Date (Ends 1 Day Before Codathon)
                </label>
                <input
                  type="date"
                  value={houseCupConfig.endDate ? houseCupConfig.endDate.split('T')[0] : '2027-01-09'}
                  onChange={(e) => {
                    const newEnd = `${e.target.value}T23:59:59Z`;
                    updateHouseCupConfig({ endDate: newEnd });
                    triggerToast('House Cup end date updated in Firebase!');
                  }}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(212,175,55,0.4)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>
                  Tournament Status
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const newActive = !houseCupConfig.isActive;
                    updateHouseCupConfig({ isActive: newActive });
                    triggerToast(`House Cup tournament ${newActive ? 'activated' : 'paused'}!`);
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: houseCupConfig.isActive ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    border: `1px solid ${houseCupConfig.isActive ? '#22c55e' : '#ef4444'}`,
                    color: houseCupConfig.isActive ? '#86efac' : '#fca5a5',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {houseCupConfig.isActive ? '● TOURNAMENT IS ACTIVE' : '○ TOURNAMENT IS PAUSED'}
                </button>
              </div>
            </div>
          </div>

          {/* Add New Question */}
          <div className="magic-card" style={{ padding: '28px' }}>
            <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '6px' }}>
              Add Daily House Cup MCQ Question
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '13px', margin: '0 0 20px' }}>
              Admin publishes N daily technical questions. Teams answer together: <strong style={{ color: '#4ade80' }}>Positive points for correct</strong>, <strong style={{ color: '#f87171' }}>Negative points for wrong answers</strong>!
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newHcqQuestion.trim() || !newHcqOptA.trim() || !newHcqOptB.trim()) {
                  alert('Please enter the question and at least options A and B!');
                  return;
                }
                addHouseCupQuestion({
                  dayNumber: newHcqDay,
                  dateStr: newHcqDateStr,
                  category: newHcqCategory,
                  question: newHcqQuestion,
                  options: [newHcqOptA, newHcqOptB, newHcqOptC || 'Option C', newHcqOptD || 'Option D'],
                  correctIndex: newHcqCorrect,
                  points: newHcqPoints,
                  negativePoints: newHcqNegPoints,
                  explanation: newHcqExpl || 'Correct answer verified by Admin.',
                  isActive: true,
                });
                setNewHcqQuestion('');
                setNewHcqOptA('');
                setNewHcqOptB('');
                setNewHcqOptC('');
                setNewHcqOptD('');
                setNewHcqExpl('');
                triggerToast('New House Cup Daily Question published to Firebase!');
              }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>Day Number</label>
                <input
                  type="number"
                  value={newHcqDay}
                  onChange={(e) => setNewHcqDay(parseInt(e.target.value) || 1)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>Date / Label</label>
                <input
                  type="text"
                  value={newHcqDateStr}
                  onChange={(e) => setNewHcqDateStr(e.target.value)}
                  placeholder="e.g. Day 1 - Daily Algorithm"
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>Category</label>
                <select
                  value={newHcqCategory}
                  onChange={(e) => setNewHcqCategory(e.target.value as any)}
                  style={{ width: '100%', background: 'rgba(15,20,32,0.95)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '8px 12px', color: '#ffd700', fontSize: '13px' }}
                >
                  <option value="Algorithm">Algorithm</option>
                  <option value="Data Structures">Data Structures</option>
                  <option value="Debugging">Debugging</option>
                  <option value="Logical Spell">Logical Spell</option>
                  <option value="Tech Trivia">Tech Trivia</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#4ade80', marginBottom: '4px', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>
                  ✓ Positive Points (Correct Ans)
                </label>
                <input
                  type="number"
                  value={newHcqPoints}
                  onChange={(e) => setNewHcqPoints(parseInt(e.target.value) || 10)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid #22c55e', borderRadius: '6px', padding: '8px 12px', color: '#4ade80', fontWeight: 700, fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#f87171', marginBottom: '4px', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>
                  ✗ Negative Points (Wrong Ans)
                </label>
                <input
                  type="number"
                  value={newHcqNegPoints}
                  onChange={(e) => setNewHcqNegPoints(parseInt(e.target.value) || 0)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid #ef4444', borderRadius: '6px', padding: '8px 12px', color: '#f87171', fontWeight: 700, fontSize: '13px' }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>Question Statement</label>
                <textarea
                  rows={2}
                  required
                  value={newHcqQuestion}
                  onChange={(e) => setNewHcqQuestion(e.target.value)}
                  placeholder="Enter the technical / algorithmic question..."
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Option A</label>
                <input
                  type="text"
                  required
                  value={newHcqOptA}
                  onChange={(e) => setNewHcqOptA(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '12px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Option B</label>
                <input
                  type="text"
                  required
                  value={newHcqOptB}
                  onChange={(e) => setNewHcqOptB(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '12px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Option C</label>
                <input
                  type="text"
                  value={newHcqOptC}
                  onChange={(e) => setNewHcqOptC(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '12px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Option D</label>
                <input
                  type="text"
                  value={newHcqOptD}
                  onChange={(e) => setNewHcqOptD(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '12px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#22c55e', marginBottom: '4px', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>Correct Option</label>
                <select
                  value={newHcqCorrect}
                  onChange={(e) => setNewHcqCorrect(parseInt(e.target.value) || 0)}
                  style={{ width: '100%', background: 'rgba(15,20,32,0.95)', border: '1px solid #22c55e', borderRadius: '6px', padding: '8px 12px', color: '#86efac', fontSize: '13px', fontWeight: 700 }}
                >
                  <option value={0}>Option A</option>
                  <option value={1}>Option B</option>
                  <option value={2}>Option C</option>
                  <option value={3}>Option D</option>
                </select>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>Answer Explanation</label>
                <input
                  type="text"
                  value={newHcqExpl}
                  onChange={(e) => setNewHcqExpl(e.target.value)}
                  placeholder="Explanation displayed to participants after attempt..."
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '8px 12px', color: '#cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1', marginTop: '8px' }}>
                <button type="submit" className="btn-ww-primary" style={{ padding: '10px 24px', fontSize: '13px' }}>
                  + Publish Daily House Question
                </button>
              </div>
            </form>
          </div>

          {/* Existing Questions List */}
          <div className="magic-card" style={{ padding: '28px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>
              Published Daily House Cup Questions ({houseCupQuestions.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {houseCupQuestions.map((q, idx) => (
                <div
                  key={q.id}
                  style={{
                    background: 'rgba(0,0,0,0.4)',
                    border: '1px solid rgba(212,175,55,0.3)',
                    borderRadius: '10px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: '#ffd700', fontFamily: 'Cinzel, serif', fontWeight: 800, fontSize: '13px' }}>
                        #{idx + 1} • {q.dateStr}
                      </span>
                      <span style={{ fontSize: '11px', color: '#93c5fd', background: 'rgba(59,130,246,0.15)', padding: '2px 8px', borderRadius: '4px' }}>
                        {q.category}
                      </span>
                      <span style={{ fontSize: '11px', color: '#ffd700', fontWeight: 700 }}>
                        +{q.points} pts
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        if (confirm('Delete this question?')) {
                          deleteHouseCupQuestion(q.id);
                          triggerToast('Question deleted');
                        }
                      }}
                      style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.4)',
                        color: '#fca5a5',
                        borderRadius: '4px',
                        padding: '4px 10px',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      Delete
                    </button>
                  </div>

                  <div style={{ color: '#f8fafc', fontSize: '14px', fontWeight: 600 }}>{q.question}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', fontSize: '12px' }}>
                    {q.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          background: optIdx === q.correctIndex ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255,255,255,0.03)',
                          border: optIdx === q.correctIndex ? '1px solid #22c55e' : '1px solid rgba(255,255,255,0.08)',
                          color: optIdx === q.correctIndex ? '#86efac' : '#cbd5e1',
                        }}
                      >
                        {String.fromCharCode(65 + optIdx)}. {opt} {optIdx === q.correctIndex ? '✓' : ''}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB: EVENT & PAYMENT CONFIGURATION
          ======================================================== */}
      {activeTab === 'event' && (
        <form onSubmit={handleSaveConfig} className="magic-card" style={{ padding: '28px' }}>
          <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '6px' }}>
            Landing Page Event Details & Controls
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '22px' }}>
            Admin controls for the Landing Page: Date, Time (Countdown Target), and Venue location.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Event Dates (Display Text) *
              </label>
              <input
                type="text"
                placeholder="e.g. JANUARY 10, 2027"
                value={config.dates}
                onChange={(e) => setConfig({ ...config, dates: e.target.value })}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
              />
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Shown on the landing page info strip under the calendar icon.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Target Date & Time (Countdown ISO) *
              </label>
              <input
                type="text"
                placeholder="e.g. 2027-01-10T09:00:00Z"
                value={config.eventStartDate}
                onChange={(e) => setConfig({ ...config, eventStartDate: e.target.value })}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px', fontFamily: 'monospace' }}
              />
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Powers the live DAYS, HOURS, MINUTES, SECONDS countdown.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Venue Location *
              </label>
              <input
                type="text"
                placeholder="e.g. PG LAB, AYYA NADAR JANAKI AMMAL COLLEGE"
                value={config.venue}
                onChange={(e) => setConfig({ ...config, venue: e.target.value })}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
              />
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Shown on the landing page info strip under the map pin icon.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Registration Entry Fee (₹ per Team) *
              </label>
              <input
                type="number"
                min="0"
                step="10"
                placeholder="e.g. 600"
                value={config.entryFee}
                onChange={(e) => setConfig({ ...config, entryFee: Number(e.target.value) || 0 })}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#ffd700', fontSize: '16px', fontWeight: 700 }}
              />
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Updates registration fee and UPI payment QR code amount automatically.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                UPI ID (for payments) *
              </label>
              <input
                type="text"
                placeholder="e.g. merchant@upi"
                value={config.upiId}
                onChange={(e) => setConfig({ ...config, upiId: e.target.value })}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
              />
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                The UPI ID shown to participants in the enrolment payment step.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Google Maps Embed URL (Iframe Src) *
              </label>
              <input
                type="text"
                placeholder="e.g. https://www.google.com/maps/embed?pb=..."
                value={config.mapEmbedUrl || ''}
                onChange={(e) => setConfig({ ...config, mapEmbedUrl: e.target.value })}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '13px', fontFamily: 'monospace' }}
              />
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Embed iframe link of Ayya Nadar Janaki Ammal College (ANJAC). Powers the live interactive map on the homepage.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Convenor Contact Phone *
              </label>
              <input
                type="text"
                placeholder="e.g. +91 94420 00000"
                value={config.contactPhone}
                onChange={(e) => setConfig({ ...config, contactPhone: e.target.value })}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Admissions Contact Email *
              </label>
              <input
                type="email"
                placeholder="e.g. admissions@anjac.ac.in"
                value={config.contactEmail}
                onChange={(e) => setConfig({ ...config, contactEmail: e.target.value })}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
              />
            </div>
          </div>

          {/* FAQ Customizer in Admin Panel */}
          <div style={{ marginTop: '28px', borderTop: '1px solid rgba(212, 175, 55, 0.3)', paddingTop: '22px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '16px', fontWeight: 800, margin: 0 }}>
                  📜 Tournament Directives &amp; FAQs Manager
                </h3>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '2px' }}>
                  Manage the questions and answers shown in the landing page Marauder&apos;s Directives section
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const currentFaqs = config.faqs || [];
                  const newFaq = {
                    id: `faq-${Date.now()}`,
                    question: 'New Tournament Question?',
                    answer: 'Provide the directive or answer here.',
                  };
                  setConfig({ ...config, faqs: [...currentFaqs, newFaq] });
                }}
                style={{
                  background: 'rgba(212,175,55,0.15)',
                  border: '1px solid #ffd700',
                  color: '#ffd700',
                  borderRadius: '6px',
                  padding: '6px 14px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'Cinzel, serif',
                }}
              >
                + Add FAQ Item
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {(config.faqs || []).map((faq, fIdx) => (
                <div
                  key={faq.id || fIdx}
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(212,175,55,0.25)',
                    borderRadius: '10px',
                    padding: '14px',
                  }}
                >
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const updated = [...(config.faqs || [])];
                        updated[fIdx] = { ...updated[fIdx], question: e.target.value };
                        setConfig({ ...config, faqs: updated });
                      }}
                      placeholder="Question"
                      style={{ flex: 1, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#ffd700', fontSize: '13px', fontWeight: 700 }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = (config.faqs || []).filter((_, i) => i !== fIdx);
                        setConfig({ ...config, faqs: updated });
                      }}
                      style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid #ef4444', color: '#f87171', borderRadius: '6px', padding: '6px 10px', fontSize: '11px', cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const updated = [...(config.faqs || [])];
                      updated[fIdx] = { ...updated[fIdx], answer: e.target.value };
                      setConfig({ ...config, faqs: updated });
                    }}
                    placeholder="Answer"
                    style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#cbd5e1', fontSize: '12.5px' }}
                  />
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-hogwarts-primary" style={{ padding: '12px 28px', fontSize: '14px' }}>
            <SparklesIcon size={16} /> Save Event Config &amp; Entry Fee
          </button>
        </form>
      )}

      {/* ========================================================
          TAB: SCHEDULE & TIMELINE MANAGER
          ======================================================== */}
      {activeTab === 'schedule' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Add New Schedule Slot */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSchedTime.trim() || !newSchedTitle.trim()) {
                triggerToast('Time and Event Title are required!');
                return;
              }
              addScheduleItem({
                time: newSchedTime.trim(),
                title: newSchedTitle.trim(),
                desc: newSchedDesc.trim(),
                stage: newSchedStage.trim() || 'Timeline',
                badge: newSchedBadge.trim() || 'Scheduled',
                icon: newSchedIcon.trim() || '⚡',
                link: newSchedLink.trim() || undefined,
              });
              setNewSchedTime('');
              setNewSchedTitle('');
              setNewSchedDesc('');
              setNewSchedLink('');
              triggerToast('New time slot added to the Schedule page!');
            }}
            className="magic-card"
            style={{ padding: '28px' }}
          >
            <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '6px' }}>
              Add New Schedule Slot
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '20px' }}>
              Control all timeline events displayed on the public /schedule page.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>
                  Time Slot (e.g. 10:00 AM – 11:30 AM) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 10:00 AM – 11:30 AM"
                  value={newSchedTime}
                  onChange={(e) => setNewSchedTime(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>
                  Event / Session Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Round 1: The Golden Snitch Chase"
                  value={newSchedTitle}
                  onChange={(e) => setNewSchedTitle(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>
                  Badge Label (e.g. 90 Minutes, Banquet)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 90 Minutes"
                  value={newSchedBadge}
                  onChange={(e) => setNewSchedBadge(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>
                  Emoji Icon (e.g. ⚡, 📜, 🏆, ☕, 🍽️)
                </label>
                <input
                  type="text"
                  placeholder="⚡"
                  value={newSchedIcon}
                  onChange={(e) => setNewSchedIcon(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>
                Description
              </label>
              <textarea
                rows={2}
                placeholder="Brief description of the event session..."
                value={newSchedDesc}
                onChange={(e) => setNewSchedDesc(e.target.value)}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
              />
            </div>

            <button type="submit" className="btn-hogwarts-primary" style={{ padding: '10px 22px', fontSize: '13px' }}>
              <PlusIcon size={15} /> Add to Timeline
            </button>
          </form>

          {/* Manage Existing Schedule Items */}
          <div className="magic-card" style={{ padding: '28px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>
              Current Event Timeline ({scheduleList.length} Items)
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {scheduleList.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    background: 'rgba(0, 0, 0, 0.45)',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '12px',
                    padding: '16px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '20px' }}>{item.icon}</span>
                      <span className="font-cinzel" style={{ color: '#ffd700', fontWeight: 800, fontSize: '14px' }}>
                        Slot #{idx + 1}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete slot "${item.title}"?`)) {
                          deleteScheduleItem(item.id);
                          triggerToast('Schedule slot deleted!');
                        }
                      }}
                      style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid #ef4444',
                        color: '#f87171',
                        borderRadius: '6px',
                        padding: '4px 10px',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      Delete
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '10.5px', color: '#9ca3af', marginBottom: '3px' }}>Time</label>
                      <input
                        type="text"
                        value={item.time}
                        onChange={(e) => updateScheduleItem(item.id, { time: e.target.value })}
                        style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '6px 10px', color: '#ffd700', fontSize: '12.5px', fontWeight: 700 }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '10.5px', color: '#9ca3af', marginBottom: '3px' }}>Title</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => updateScheduleItem(item.id, { title: e.target.value })}
                        style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '12.5px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '10.5px', color: '#9ca3af', marginBottom: '3px' }}>Badge</label>
                      <input
                        type="text"
                        value={item.badge}
                        onChange={(e) => updateScheduleItem(item.id, { badge: e.target.value })}
                        style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '12.5px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '10.5px', color: '#9ca3af', marginBottom: '3px' }}>Description</label>
                    <textarea
                      rows={2}
                      value={item.desc}
                      onChange={(e) => updateScheduleItem(item.id, { desc: e.target.value })}
                      style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#cbd5e1', fontSize: '12px', lineHeight: 1.4 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB: WINNING PRIZES MANAGER
          ======================================================== */}
      {activeTab === 'prizes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="magic-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>
                  🏆 Winning Prizes & Rewards Controller
                </h2>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>
                  Manage bounties, cash amounts, trophies, house points bonuses, and perks for each winning position in real-time.
                </p>
              </div>
              <button
                onClick={() => {
                  addPrize({
                    rank: prizesList.length + 1,
                    position: `Category Award ${prizesList.length + 1}`,
                    title: 'Special Recognition Medallion',
                    prizeAmount: '₹5,000',
                    crest: '/hp-assets/sched-valedictory.png',
                    icon: '🎖️',
                    perks: ['Cash Prize & Medals', 'Certificate of Merit', 'Wizard Goodies Kit']
                  });
                  triggerToast('New prize category added!');
                }}
                className="btn-ww-primary"
                style={{ padding: '8px 18px', fontSize: '13px' }}
              >
                + Add New Prize Position
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
              {prizesList.map((pz) => (
                <div
                  key={pz.id}
                  style={{
                    background: 'rgba(0,0,0,0.5)',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    borderRadius: '12px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px' }}>{pz.icon || '🏆'}</span>
                      <div>
                        <span style={{ fontSize: '11px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>
                          RANK #{pz.rank}
                        </span>
                        <h4 className="font-cinzel" style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                          {pz.position}
                        </h4>
                      </div>
                    </div>
                    {prizesList.length > 1 && (
                      <button
                        onClick={() => {
                          if (confirm(`Delete prize position "${pz.position}"?`)) {
                            deletePrize(pz.id);
                            triggerToast(`Deleted ${pz.position}`);
                          }
                        }}
                        style={{
                          background: 'rgba(239, 68, 68, 0.15)',
                          border: '1px solid rgba(239, 68, 68, 0.4)',
                          color: '#fca5a5',
                          borderRadius: '6px',
                          padding: '4px 10px',
                          fontSize: '11px',
                          cursor: 'pointer',
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  {/* Position Title & Rank */}
                  <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>Rank #</label>
                      <input
                        type="number"
                        value={pz.rank}
                        onChange={(e) => updatePrize(pz.id, { rank: parseInt(e.target.value) || 1 })}
                        style={{ width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '6px', padding: '6px 10px', color: '#ffd700', fontWeight: 700, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>Position Name</label>
                      <input
                        type="text"
                        value={pz.position}
                        onChange={(e) => updatePrize(pz.id, { position: e.target.value })}
                        style={{ width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '6px', padding: '6px 10px', color: '#f8fafc', fontWeight: 700, fontSize: '13px' }}
                      />
                    </div>
                  </div>

                  {/* Subtitle / Trophy Name & Bounty Amount */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>Award Title / Trophy Name</label>
                      <input
                        type="text"
                        value={pz.title}
                        onChange={(e) => updatePrize(pz.id, { title: e.target.value })}
                        style={{ width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#cbd5e1', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>Prize Amount</label>
                      <input
                        type="text"
                        value={pz.prizeAmount}
                        onChange={(e) => updatePrize(pz.id, { prizeAmount: e.target.value })}
                        style={{ width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid #ffd700', borderRadius: '6px', padding: '6px 10px', color: '#ffd700', fontWeight: 800, fontSize: '13px' }}
                      />
                    </div>
                  </div>

                  {/* Emblem Selector */}
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>Emblem Crest Asset</label>
                    <select
                      value={pz.crest}
                      onChange={(e) => updatePrize(pz.id, { crest: e.target.value })}
                      style={{ width: '100%', background: 'rgba(15,20,30,0.9)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '6px', padding: '6px 10px', color: '#ffd700', fontSize: '12px' }}
                    >
                      <option value="/hp-assets/prize-first.png">🥇 First Prize Trophy Emblem (/hp-assets/prize-first.png)</option>
                      <option value="/hp-assets/prize-second.png">🥈 Second Prize Trophy Emblem (/hp-assets/prize-second.png)</option>
                      <option value="/hp-assets/prize-third.png">🥉 Third Prize Trophy Emblem (/hp-assets/prize-third.png)</option>
                      <option value="/hp-assets/sched-valedictory.png">🏆 Valedictory & House Cup Trophy (/hp-assets/sched-valedictory.png)</option>
                      <option value="/hp-assets/sched-relay.png">⚡ Triwizard Relay Cup (/hp-assets/sched-relay.png)</option>
                      <option value="/hp-assets/sched-snitch.png">✨ Golden Snitch Chase (/hp-assets/sched-snitch.png)</option>
                      <option value="/hp-assets/sched-battle.png">🏰 Battle of Hogwarts (/hp-assets/sched-battle.png)</option>
                      <option value="/hp-assets/sched-sorting.png">🧙 Sorting Hat Emblem (/hp-assets/sched-sorting.png)</option>
                      <option value="/hp-assets/round1-golden-snitch.png">🟡 Golden Snitch Wings (/hp-assets/round1-golden-snitch.png)</option>
                    </select>
                  </div>

                  {/* Perks & Benefits (multi-line textarea) */}
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', fontFamily: 'Cinzel, serif' }}>
                      Perks & Inclusions (one per line):
                    </label>
                    <textarea
                      rows={4}
                      value={pz.perks.join('\n')}
                      onChange={(e) => updatePrize(pz.id, { perks: e.target.value.split('\n').filter(Boolean) })}
                      style={{ width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '8px 10px', color: '#e2e8f0', fontSize: '12px', lineHeight: 1.5 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB: 3 TRIALS CONTROLLER
          ======================================================== */}
      {activeTab === 'rounds' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {rounds.map(round => (
            <div key={round.id} className="magic-card" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="font-cinzel" style={{ fontSize: '16px', fontWeight: 800, color: '#ffd700' }}>
                    Trial {round.id}: {round.magicalName}
                  </span>
                </div>


              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Round Name</label>
                  <input
                    type="text"
                    value={round.magicalName}
                    onChange={(e) => handleUpdateRound(round.id, { magicalName: e.target.value })}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Time / Duration (Minutes)</label>
                  <input
                    type="number"
                    value={round.durationMinutes}
                    onChange={(e) => handleUpdateRound(round.id, { durationMinutes: Number(e.target.value) })}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>
                  Rules &amp; Guidelines (One rule per line)
                </label>
                <textarea
                  rows={4}
                  value={round.rules ? round.rules.join('\n') : ''}
                  onChange={(e) => {
                    const lines = e.target.value.split('\n');
                    handleUpdateRound(round.id, { rules: lines });
                  }}
                  placeholder="Enter each rule on a new line..."
                  style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '12px', lineHeight: 1.5 }}
                />
              </div>


            </div>
          ))}
        </div>
      )}

      {/* ========================================================
          TAB: OWL POST ANNOUNCEMENTS
          ======================================================== */}
      {activeTab === 'announcements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <form onSubmit={handleAddAnnouncement} className="magic-card" style={{ padding: '24px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>
              Dispatch New Owl Post Notice
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '4px' }}>Notice Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ⚡ Round 1 Results Declared!"
                  value={newAnnTitle}
                  onChange={(e) => setNewAnnTitle(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '4px' }}>Sender Authority</label>
                <input
                  type="text"
                  value={newAnnSender}
                  onChange={(e) => setNewAnnSender(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '4px' }}>Type</label>
                <select
                  value={newAnnType}
                  onChange={(e) => setNewAnnType(e.target.value as any)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                >
                  <option value="scroll">Scroll (Standard)</option>
                  <option value="urgent">Urgent Alert</option>
                  <option value="info">General Info</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '4px' }}>Notice Content *</label>
              <textarea
                rows={2}
                required
                placeholder="The top 30 wizard teams have advanced to Trial 2 in the Forbidden Forest..."
                value={newAnnContent}
                onChange={(e) => setNewAnnContent(e.target.value)}
                style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
              />
            </div>

            <button type="submit" className="btn-hogwarts-primary" style={{ padding: '10px 20px', fontSize: '13px' }}>
              <OwlIcon size={16} /> Dispatch Owl
            </button>
          </form>

          {/* Current announcements list */}
          <div className="magic-card" style={{ padding: '24px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>
              Active Site Announcements ({announcements.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {announcements.map(a => (
                <div key={a.id} style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '8px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#ffd700', fontSize: '14px' }}>{a.title}</div>
                    <div style={{ color: '#cbd5e1', fontSize: '13px', marginTop: '2px' }}>{a.content}</div>
                    <div style={{ color: '#9ca3af', fontSize: '11px', marginTop: '4px' }}>By: {a.sender}</div>
                  </div>
                  <button
                    onClick={() => {
                      deleteAnnouncement(a.id);
                      triggerToast('Announcement removed');
                    }}
                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '6px' }}
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB: HOUSE POINTS
          ======================================================== */}
      {activeTab === 'houses' && (
        <div className="magic-card" style={{ padding: '28px' }}>
          <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '20px' }}>
            The Great Hall Hourglasses (House Points)
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
            {houses.map(h => (
              <div key={h.house} style={{ background: 'rgba(0,0,0,0.4)', border: `2px solid ${h.color}`, borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                  <HouseCrestBadge house={h.house} size={42} />
                </div>
                <h3 className="font-cinzel" style={{ fontSize: '18px', fontWeight: 800, color: '#fdf5e6' }}>{h.house}</h3>
                <div className="font-cinzel" style={{ fontSize: '28px', fontWeight: 900, color: h.secondaryColor || '#ffd700', margin: '8px 0' }}>
                  {h.points} pts
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic', textAlign: 'center' }}>
                  Live aggregate of all team quiz scores in this House
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment Screenshot Modal Preview */}
      {previewProof && (
        <div
          onClick={() => setPreviewProof(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.85)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#111827',
              border: '2px solid #ffd700',
              borderRadius: '12px',
              padding: '20px',
              maxWidth: '600px',
              width: '100%',
              textAlign: 'center',
            }}
          >
            <h4 className="font-cinzel" style={{ color: '#ffd700', marginBottom: '12px' }}>
              Payment Screenshot Verification
            </h4>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewProof}
              alt="Payment proof screenshot"
              style={{ maxWidth: '100%', maxHeight: '450px', borderRadius: '8px', objectFit: 'contain' }}
            />
            <div style={{ marginTop: '16px' }}>
              <button
                onClick={() => setPreviewProof(null)}
                className="btn-hogwarts-secondary"
                style={{ fontSize: '13px', padding: '8px 20px' }}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Team & Participants Details Modal */}
      {selectedTeamModal && (
        <div
          onClick={() => setSelectedTeamModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.88)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(160deg, #0e1222 0%, #080a14 100%)',
              border: '2px solid #ffd700',
              borderRadius: '16px',
              padding: '28px',
              maxWidth: '680px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 60px rgba(0,0,0,0.9), 0 0 30px rgba(212,175,55,0.2)',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(212,175,55,0.3)', paddingBottom: '16px', marginBottom: '20px' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#ffd700', letterSpacing: '2px', textTransform: 'uppercase', fontFamily: 'Cinzel, serif' }}>
                  Full Team Dossier
                </span>
                <h3 className="font-cinzel" style={{ fontSize: '22px', fontWeight: 900, color: '#f8fafc', margin: '4px 0 0' }}>
                  {selectedTeamModal.teamName}
                </h3>
                <div style={{ fontFamily: 'monospace', color: '#60a5fa', fontSize: '12px' }}>
                  ID: {selectedTeamModal.id}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    background: selectedTeamModal.isBlocked ? '#450a0a' : selectedTeamModal.paymentStatus === 'verified' ? '#064e3b' : '#78350f',
                    color: selectedTeamModal.isBlocked ? '#f87171' : selectedTeamModal.paymentStatus === 'verified' ? '#6ee7b7' : '#fde68a',
                    border: `1px solid ${selectedTeamModal.isBlocked ? '#ef4444' : selectedTeamModal.paymentStatus === 'verified' ? '#10b981' : '#f59e0b'}`,
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: 800,
                  }}
                >
                  {selectedTeamModal.isBlocked ? 'BLOCKED' : selectedTeamModal.paymentStatus.toUpperCase()}
                </span>
                <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: 700, marginTop: '4px' }}>
                  House {selectedTeamModal.house}
                </div>
              </div>
            </div>

            {/* College & Department */}
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '14px 16px', marginBottom: '18px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase' }}>College & Department</div>
              <div style={{ fontSize: '15px', color: '#e2e8f0', fontWeight: 600, marginTop: '2px' }}>
                {selectedTeamModal.college}
              </div>
            </div>

            {/* Team Leader Details */}
            <div style={{ background: 'rgba(212,175,55,0.08)', border: '1.5px solid rgba(212,175,55,0.3)', borderRadius: '12px', padding: '16px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ fontSize: '16px' }}>👑</span>
                <span className="font-cinzel" style={{ fontSize: '13px', fontWeight: 800, color: '#ffd700' }}>
                  Team Leader Details
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', fontSize: '13px' }}>
                <div>
                  <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Name:</span>
                  <strong style={{ color: '#fff' }}>{selectedTeamModal.leaderName}</strong>
                </div>
                <div>
                  <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Email:</span>
                  <strong style={{ color: '#60a5fa' }}>{selectedTeamModal.leaderEmail}</strong>
                </div>
                <div>
                  <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Phone / WhatsApp:</span>
                  <strong style={{ color: '#4ade80' }}>{selectedTeamModal.leaderPhone}</strong>
                </div>
              </div>

              {/* Login Credentials Box */}
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(212,175,55,0.25)', display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '12px' }}>
                <div>
                  <span style={{ color: '#94a3b8' }}>Login ID: </span>
                  <code style={{ color: '#60a5fa', fontWeight: 'bold' }}>{selectedTeamModal.loginId || 'Not set'}</code>
                </div>
                <div>
                  <span style={{ color: '#94a3b8' }}>Password: </span>
                  <code style={{ color: '#ffd700', fontWeight: 'bold' }}>{selectedTeamModal.loginPassword || selectedTeamModal.preferredPassword || 'Not set'}</code>
                </div>
              </div>
            </div>

            {/* Companion Wizards */}
            <div style={{ marginBottom: '18px' }}>
              <div className="font-cinzel" style={{ fontSize: '13px', fontWeight: 800, color: '#ffd700', marginBottom: '10px' }}>
                🧙 Companion Wizards ({selectedTeamModal.members?.length || 0}):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(selectedTeamModal.members || []).map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                      gap: '10px',
                      fontSize: '12px',
                    }}
                  >
                    <div>
                      <span style={{ color: '#94a3b8', fontSize: '10px', display: 'block' }}>Member {idx + 2} Name:</span>
                      <strong style={{ color: '#e2e8f0' }}>{m.name}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#94a3b8', fontSize: '10px', display: 'block' }}>Email:</span>
                      <span style={{ color: '#cbd5e1' }}>{m.email}</span>
                    </div>
                    {m.phone && (
                      <div>
                        <span style={{ color: '#94a3b8', fontSize: '10px', display: 'block' }}>Phone:</span>
                        <span style={{ color: '#4ade80' }}>{m.phone}</span>
                      </div>
                    )}
                    {m.college && (
                      <div>
                        <span style={{ color: '#94a3b8', fontSize: '10px', display: 'block' }}>Roll / Info:</span>
                        <span style={{ color: '#ffd700' }}>{m.college}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Payment & UTR */}
            <div style={{ background: 'rgba(0, 0, 0, 0.35)', border: '1px solid rgba(212,175,55,0.25)', borderRadius: '10px', padding: '14px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Payment Reference (UTR):</div>
                  <code style={{ fontSize: '13px', color: '#4ade80', fontWeight: 'bold' }}>{selectedTeamModal.transactionId}</code>
                  <div style={{ fontSize: '11px', color: '#ffd700', marginTop: '2px' }}>Amount: ₹{selectedTeamModal.paymentAmount}</div>
                </div>
                {selectedTeamModal.paymentProofUrl && (
                  <button
                    onClick={() => setPreviewProof(selectedTeamModal.paymentProofUrl || null)}
                    className="btn-hogwarts-primary"
                    style={{ fontSize: '11px', padding: '6px 14px' }}
                  >
                    👁 View Screenshot
                  </button>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setSelectedTeamModal(null)}
                className="btn-hogwarts-secondary"
                style={{ fontSize: '13px', padding: '8px 20px' }}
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


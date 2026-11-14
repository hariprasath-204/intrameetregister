'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'event' | 'schedule' | 'prizes' | 'rounds' | 'registrations' | 'desk_security' | 'announcements' | 'contacts'>('overview');

  // Desk Officers & Audit Logs (Admin Eye)
  const [deskOfficers, setDeskOfficers] = useState<any[]>([]);
  const [deskAuditLogs, setDeskAuditLogs] = useState<any[]>([]);
  const [newOfficerId, setNewOfficerId] = useState('');
  const [newOfficerName, setNewOfficerName] = useState('');
  const [newOfficerPassword, setNewOfficerPassword] = useState('');

  // State data
  const [config, setConfig] = useState<EventConfig>(INITIAL_EVENT_CONFIG);
  const [rounds, setRounds] = useState<RoundConfig[]>(INITIAL_ROUNDS);
  const [registrations, setRegistrations] = useState<Registration[]>(INITIAL_REGISTRATIONS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [scheduleList, setScheduleList] = useState<ScheduleItem[]>(INITIAL_SCHEDULE);
  const [prizesList, setPrizesList] = useState<PrizePosition[]>(INITIAL_PRIZES);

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
    const authGranted = checkAdminAuth();
    setIsAuthenticated(authGranted);
    if (!authGranted) {
      router.replace('/login');
      return;
    }
    const load = () => {
      setConfig(getEventConfig());
      setRounds(getRounds());
      setRegistrations(getRegistrations());
      setAnnouncements(getAnnouncements());
      setScheduleList(getSchedule());
      setPrizesList(getPrizes());
    };
    load();

    // Fetch live registrations from Firestore via server API (no auth required)
    fetch('/api/admin/registrations')
      .then(res => res.json())
      .then(data => {
        if (data.registrations && Array.isArray(data.registrations)) {
          setRegistrations(data.registrations);
          if (typeof window !== 'undefined') {
            localStorage.setItem('hogwarts_registrations', JSON.stringify(data.registrations));
          }
        }
      })
      .catch(err => console.warn('Admin registrations fetch note:', err));

    const unsub = subscribeToStore(load);
    return () => unsub();
  }, [router]);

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

  const loadDeskSecurityData = async () => {
    try {
      const [offRes, logsRes] = await Promise.all([
        fetch('/api/desk/officers'),
        fetch('/api/desk/logs')
      ]);
      const offData = await offRes.json();
      const logsData = await logsRes.json();
      if (offData.officers) setDeskOfficers(offData.officers);
      if (logsData.logs) setDeskAuditLogs(logsData.logs);
    } catch (e) {
      console.error('Failed to load desk security data:', e);
    }
  };

  useEffect(() => {
    if (activeTab === 'desk_security') {
      loadDeskSecurityData();
    }
  }, [activeTab]);

  const handleCreateOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfficerId.trim() || !newOfficerName.trim() || !newOfficerPassword.trim()) {
      triggerToast('Officer ID, Name and Password are required');
      return;
    }
    try {
      const res = await fetch('/api/desk/officers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newOfficerId.trim(),
          name: newOfficerName.trim(),
          password: newOfficerPassword.trim(),
          active: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        triggerToast(`✅ Officer ${data.officer.id} account created!`);
        setNewOfficerId('');
        setNewOfficerName('');
        setNewOfficerPassword('');
        loadDeskSecurityData();
      } else {
        triggerToast(`Failed: ${data.error || 'Server error'}`);
      }
    } catch {
      triggerToast('Network error');
    }
  };

  const handleToggleOfficerActive = async (officer: any) => {
    try {
      const updatedActive = !officer.active;
      const res = await fetch('/api/desk/officers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: officer.id,
          name: officer.name,
          password: officer.password,
          active: updatedActive,
        }),
      });
      if (res.ok) {
        triggerToast(updatedActive ? `✅ Officer ${officer.id} Activated!` : `⛔ Officer ${officer.id} Revoked/Deactivated!`);
        loadDeskSecurityData();
      }
    } catch {
      triggerToast('Update error');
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

  // Payment Status Change & Automated Dispatch (Requires 3-digit Lot Number for Approval)
  const handleSetRegStatus = async (id: string, status: 'verified' | 'rejected' | 'pending' | 'blocked', notes?: string) => {
    const targetReg = registrations.find(r => r.id === id);
    if (!targetReg) return;

    if (status === 'verified') {
      const inputLot = prompt(
        `Assign a 3-digit Lot Number for "${targetReg.teamName}" (e.g. 001 to 999):`,
        targetReg.lotNumber || ''
      );

      if (inputLot === null) {
        // User clicked cancel
        return;
      }

      const cleanLot = inputLot.trim();
      if (!cleanLot || !/^\d{3}$/.test(cleanLot)) {
        alert('⚠️ Invalid Lot Number! You must enter exactly a 3-digit number (e.g. 001, 042, 105). Approval cancelled.');
        return;
      }

      // Check for duplicate lot number
      const duplicate = registrations.find(r => r.id !== id && r.lotNumber === cleanLot);
      if (duplicate) {
        const proceedAnyway = confirm(`⚠️ Warning: Lot #${cleanLot} is already assigned to "${duplicate.teamName}". Do you want to proceed anyway?`);
        if (!proceedAnyway) return;
      }

      updateRegistrationStatus(id, status, notes, cleanLot);
      setRegistrations(prev => prev.map(r => r.id === id ? { ...r, paymentStatus: status, lotNumber: cleanLot } : r));

      // Collect all team member emails
      const recipientEmails = [
        targetReg.leaderEmail,
        ...(targetReg.members || []).map(m => m.email)
      ].filter(Boolean);

      // Dispatch approval email to all members
      try {
        fetch('/api/send-approval-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            teamName: targetReg.teamName,
            emails: recipientEmails,
            leaderName: targetReg.leaderName,
            registrationId: targetReg.id,
          })
        }).catch(() => {});
      } catch {}

      triggerToast(`✅ Team Approved with Lot #${cleanLot}! Confirmation email dispatched.`);
    } else {
      updateRegistrationStatus(id, status, notes);
      setRegistrations(prev => prev.map(r => r.id === id ? { ...r, paymentStatus: status } : r));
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
    const headers = ['Registration ID', 'Team Name', 'Leader Name', 'Leader Email', 'Leader Phone', 'College', 'Team Size', 'Payment Status', 'Fee Paid', 'UTR Reference', 'Desk Check-In', 'Registered At'];
    const rows = registrations.map(r => [
      r.id,
      `"${r.teamName.replace(/"/g, '""')}"`,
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

  // If NOT Authenticated, show redirecting state
  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '15px' }}>
          🔒 Redirecting to Admin Login...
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

  const adminTabs = [
    { id: 'overview', icon: '📊', label: 'Dashboard' },
    { id: 'registrations', icon: '🎟️', label: 'Registrations & Desk', badge: pendingCount > 0 ? `${pendingCount} Pending` : undefined, badgeColor: '#f59e0b' },
    { id: 'rounds', icon: '⚡', label: '3 Trials Controller' },
    { id: 'event', icon: '📅', label: 'Venue & FAQ' },
    { id: 'schedule', icon: '⏳', label: 'Timeline' },
    { id: 'prizes', icon: '🏅', label: 'Prizes' },
    { id: 'announcements', icon: '🦉', label: 'Owl Posts' },
    { id: 'contacts', icon: '📞', label: 'Contacts' },
  ];

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: '#05070f', display: 'flex', position: 'relative' }}>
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

      {/* Main Admin Two-Column Full Layout: Left Vertical Fixed Sidebar + Right Full Content Box */}
      {/* Left Static Menu: Single clean sidebar directly */}
      <aside
        style={{
          width: '260px',
          minWidth: '260px',
          flexShrink: 0,
          background: 'linear-gradient(180deg, #0e1220 0%, #070913 100%)',
          borderRight: '1.5px solid rgba(212, 175, 55, 0.3)',
          padding: '18px 14px',
          position: 'sticky',
          top: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          zIndex: 40,
          boxSizing: 'border-box',
          overflowY: 'auto',
        }}
      >
        {/* User Profile Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '4px 6px 14px 6px',
            borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #d4af37, #996515)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              boxShadow: '0 0 12px rgba(212, 175, 55, 0.4)',
              border: '1.5px solid #ffd700',
              flexShrink: 0,
            }}
          >
            🧙‍♂️
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              className="font-cinzel"
              style={{
                fontSize: '13px',
                fontWeight: 800,
                color: '#ffd700',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                letterSpacing: '0.5px',
              }}
            >
              Mageshwaran B
            </div>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#94a3b8',
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
              Admin
            </div>
          </div>
        </div>

        {/* Group 1: CORE / OPERATIONS */}
        <div>
          <div
            style={{
              fontSize: '9.5px',
              color: '#8c6d3b',
              fontWeight: 800,
              letterSpacing: '1.5px',
              padding: '3px 8px',
              fontFamily: 'Cinzel, serif',
              textTransform: 'uppercase',
            }}
          >
            Overview &amp; Control
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '3px' }}>
            {[
              { id: 'overview', icon: '📊', label: 'Dashboard' },
              { id: 'registrations', icon: '🎟️', label: 'Registrations & Desk', badge: pendingCount > 0 ? `${pendingCount} Pending` : undefined, badgeColor: '#f59e0b' },
              { id: 'desk_security', icon: '👁️', label: 'Admin Eye & Desk Log' },
              { id: 'rounds', icon: '⚡', label: '3 Trials Controller' },
            ].map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    width: '100%',
                    background: isActive
                      ? 'linear-gradient(135deg, #d4af37 0%, #b8860b 100%)'
                      : 'transparent',
                    color: isActive ? '#0a0d18' : '#cbd5e1',
                    border: isActive
                      ? '1px solid #ffd700'
                      : '1px solid transparent',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    fontSize: '12px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: isActive ? 800 : 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    boxShadow: isActive
                      ? '0 3px 14px rgba(255, 215, 0, 0.35)'
                      : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(212, 175, 55, 0.08)';
                      e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.3)';
                      e.currentTarget.style.color = '#ffd700';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.borderColor = 'transparent';
                      e.currentTarget.style.color = '#cbd5e1';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px' }}>{t.icon}</span>
                    <span>{t.label}</span>
                  </div>
                  {t.badge && (
                    <span
                      style={{
                        background: isActive ? '#581c87' : t.badgeColor || '#ffd700',
                        color: isActive ? '#fef3c7' : '#000',
                        fontSize: '9px',
                        fontWeight: 800,
                        borderRadius: '9999px',
                        padding: '1px 5px',
                        letterSpacing: '0.3px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Group 2: EVENT CONTENT & SETUP */}
        <div>
          <div
            style={{
              fontSize: '9.5px',
              color: '#8c6d3b',
              fontWeight: 800,
              letterSpacing: '1.5px',
              padding: '3px 8px',
              fontFamily: 'Cinzel, serif',
              textTransform: 'uppercase',
            }}
          >
            Event Setup
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '3px' }}>
            {[
              { id: 'event', icon: '📅', label: 'Venue & FAQ' },
              { id: 'schedule', icon: '⏳', label: 'Timeline' },
              { id: 'prizes', icon: '🏅', label: 'Prizes' },
            ].map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    width: '100%',
                    background: isActive
                      ? 'linear-gradient(135deg, #d4af37 0%, #b8860b 100%)'
                      : 'transparent',
                    color: isActive ? '#0a0d18' : '#cbd5e1',
                    border: isActive
                      ? '1px solid #ffd700'
                      : '1px solid transparent',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    fontSize: '12px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: isActive ? 800 : 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    boxShadow: isActive
                      ? '0 3px 14px rgba(255, 215, 0, 0.35)'
                      : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(212, 175, 55, 0.08)';
                      e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.3)';
                      e.currentTarget.style.color = '#ffd700';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.borderColor = 'transparent';
                      e.currentTarget.style.color = '#cbd5e1';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px' }}>{t.icon}</span>
                    <span>{t.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Group 3: COMMUNICATIONS */}
        <div>
          <div
            style={{
              fontSize: '9.5px',
              color: '#8c6d3b',
              fontWeight: 800,
              letterSpacing: '1.5px',
              padding: '3px 8px',
              fontFamily: 'Cinzel, serif',
              textTransform: 'uppercase',
            }}
          >
            Communications
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '3px' }}>
            {[
              { id: 'announcements', icon: '🦉', label: 'Owl Posts' },
              { id: 'contacts', icon: '📞', label: 'Contacts' },
            ].map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    width: '100%',
                    background: isActive
                      ? 'linear-gradient(135deg, #d4af37 0%, #b8860b 100%)'
                      : 'transparent',
                    color: isActive ? '#0a0d18' : '#cbd5e1',
                    border: isActive
                      ? '1px solid #ffd700'
                      : '1px solid transparent',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    fontSize: '12px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: isActive ? 800 : 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    boxShadow: isActive
                      ? '0 3px 14px rgba(255, 215, 0, 0.35)'
                      : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(212, 175, 55, 0.08)';
                      e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.3)';
                      e.currentTarget.style.color = '#ffd700';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.borderColor = 'transparent';
                      e.currentTarget.style.color = '#cbd5e1';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px' }}>{t.icon}</span>
                    <span>{t.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions: Logout Only */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: '8px',
            borderTop: '1px solid rgba(212, 175, 55, 0.2)',
          }}
        >
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              width: '100%',
              background: 'rgba(239, 68, 68, 0.08)',
              color: '#f87171',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '12px',
              fontFamily: 'Cinzel, serif',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
              e.currentTarget.style.borderColor = '#ef4444';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.35)';
            }}
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Right Content Area: dedicated full-bleed viewport container for all tab pages */}
      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: '24px 32px',
          boxSizing: 'border-box',
          overflowY: 'auto',
          minHeight: '100vh',
        }}
      >
      {/* ========================================================
          TAB: OVERVIEW / DASHBOARD
          ======================================================== */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Metrics Row (Now inside Dashboard) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
            <div className="magic-card" style={{ padding: '16px 18px' }}>
              <div style={{ fontSize: '11px', color: '#9ca3af', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>TOTAL TEAMS</div>
              <div className="font-cinzel gold-gradient-text" style={{ fontSize: '26px', fontWeight: 900, marginTop: '4px' }}>
                {registrations.length}
              </div>
              <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>{totalWizards} Total Wizards</div>
            </div>

            <div className="magic-card" style={{ padding: '16px 18px', borderLeft: '4px solid #f59e0b' }}>
              <div style={{ fontSize: '11px', color: '#f59e0b', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>PENDING PAYMENTS</div>
              <div className="font-cinzel" style={{ fontSize: '26px', fontWeight: 900, color: '#fbbf24', marginTop: '4px' }}>
                {pendingCount}
              </div>
              <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>Require Approval</div>
            </div>

            <div className="magic-card" style={{ padding: '16px 18px', borderLeft: '4px solid #10b981' }}>
              <div style={{ fontSize: '11px', color: '#10b981', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>VERIFIED PASSES</div>
              <div className="font-cinzel" style={{ fontSize: '26px', fontWeight: 900, color: '#34d399', marginTop: '4px' }}>
                {verifiedCount}
              </div>
              <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>Ready for Trials</div>
            </div>

            <div className="magic-card" style={{ padding: '16px 18px', borderLeft: '4px solid #ffd700' }}>
              <div style={{ fontSize: '11px', color: '#ffd700', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>REVENUE COLLECTED</div>
              <div className="font-cinzel gold-gradient-text" style={{ fontSize: '26px', fontWeight: 900, marginTop: '4px' }}>
                ₹{totalRevenue.toLocaleString()}
              </div>
              <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>In Hogwarts Vault</div>
            </div>

            <div className="magic-card" style={{ padding: '16px 18px', borderLeft: '4px solid #a855f7' }}>
              <div style={{ fontSize: '11px', color: '#a855f7', fontFamily: 'Cinzel, serif', fontWeight: 700 }}>DESK CHECK-IN</div>
              <div className="font-cinzel" style={{ fontSize: '26px', fontWeight: 900, color: '#d8b4fe', marginTop: '4px' }}>
                {registrations.filter(r => (r as any).isCheckedIn).length}
              </div>
              <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>Teams Arrived at PG Lab</div>
            </div>
          </div>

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

            {/* Filter Pills & Actions */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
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
                  <th style={{ padding: '10px 8px' }}>LOT #</th>
                  <th style={{ padding: '10px 8px' }}>LEADER &amp; EMAIL</th>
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
                      {reg.lotNumber ? (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <span
                            style={{
                              background: 'rgba(212, 175, 55, 0.15)',
                              border: '1.5px solid #ffd700',
                              color: '#ffd700',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              fontFamily: 'monospace',
                              fontWeight: 800,
                              fontSize: '13px',
                            }}
                          >
                            #{reg.lotNumber}
                          </span>
                          <button
                            type="button"
                            title="Edit Lot Number"
                            onClick={() => {
                              const newLot = prompt(`Change 3-digit Lot Number for "${reg.teamName}":`, reg.lotNumber);
                              if (newLot && /^\d{3}$/.test(newLot.trim())) {
                                updateRegistrationStatus(reg.id, reg.paymentStatus, reg.notes, newLot.trim());
                                setRegistrations(prev => prev.map(r => r.id === reg.id ? { ...r, lotNumber: newLot.trim() } : r));
                                triggerToast(`Lot number updated to #${newLot.trim()}`);
                              } else if (newLot !== null) {
                                alert('Please enter exactly a 3-digit number (e.g. 042).');
                              }
                            }}
                            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '11px' }}
                          >
                            ✎
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '11px', fontStyle: 'italic' }}>
                          Not Assigned
                        </span>
                      )}
                    </td>

                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ color: '#e5e7eb', fontWeight: 600 }}>{reg.leaderName}</div>
                      <div style={{ color: '#9ca3af', fontSize: '11px' }}>{reg.leaderEmail}</div>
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
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <button
                          onClick={async () => {
                            const currentChecked = Boolean((reg as any).isCheckedIn);
                            const action = !currentChecked ? 'ARRIVED' : 'NOT_ARRIVED';
                            try {
                              const res = await fetch('/api/desk/verify', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  teamId: reg.id,
                                  action,
                                  officerId: 'ADMIN',
                                  officerName: 'Admin (Master Override)',
                                  method: 'ADMIN_OVERRIDE',
                                }),
                              });
                              const data = await res.json();
                              if (res.ok && data.success) {
                                setRegistrations(prev => prev.map(r => r.id === reg.id ? { ...r, isCheckedIn: !currentChecked, arrivedByOfficerName: !currentChecked ? 'Admin' : undefined } : r));
                                triggerToast(!currentChecked ? `✅ Marked ${reg.teamName} as Checked In!` : `Marked ${reg.teamName} as Not Arrived`);
                              } else {
                                triggerToast(data.error || 'Check-in failed');
                              }
                            } catch {
                              triggerToast('Network failure');
                            }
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
                        {(reg as any).isCheckedIn && (
                          <div style={{ fontSize: '9.5px', color: '#94a3b8' }}>
                            By: {(reg as any).arrivedByOfficerName || (reg as any).arrivedByOfficerId || 'Desk'}
                          </div>
                        )}
                      </div>
                    </td>

                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px', alignItems: 'center' }}>

                        {/* View Details */}
                        <button
                          onClick={() => setSelectedTeamModal(reg)}
                          title="View Full Details"
                          style={{
                            background: 'rgba(212,175,55,0.15)',
                            border: '1px solid rgba(212,175,55,0.5)',
                            borderRadius: '6px',
                            padding: '5px 7px',
                            cursor: 'pointer',
                            fontSize: '15px',
                            lineHeight: 1,
                          }}
                        >👁</button>

                        {/* Approve — only when not yet verified */}
                        {reg.paymentStatus !== 'verified' && (
                          <button
                            onClick={() => handleSetRegStatus(reg.id, 'verified')}
                            title="Approve Payment"
                            style={{
                              background: 'rgba(22,163,74,0.2)',
                              border: '1px solid #16a34a',
                              borderRadius: '6px',
                              padding: '5px 7px',
                              cursor: 'pointer',
                              fontSize: '15px',
                              lineHeight: 1,
                            }}
                          >✅</button>
                        )}

                        {/* Disapprove — only when verified, reverts to pending */}
                        {reg.paymentStatus === 'verified' && (
                          <button
                            onClick={() => handleSetRegStatus(reg.id, 'pending', 'Disapproved by admin')}
                            title="Disapprove (revert to Pending)"
                            style={{
                              background: 'rgba(234,179,8,0.2)',
                              border: '1px solid #ca8a04',
                              borderRadius: '6px',
                              padding: '5px 7px',
                              cursor: 'pointer',
                              fontSize: '15px',
                              lineHeight: 1,
                            }}
                          >↩️</button>
                        )}

                        {/* Denied */}
                        {reg.paymentStatus !== 'rejected' && (
                          <button
                            onClick={() => {
                              if (confirm(`Deny team "${reg.teamName}"? This will mark them as rejected.`)) {
                                handleSetRegStatus(reg.id, 'rejected', 'Denied by admin');
                              }
                            }}
                            title="Deny Registration"
                            style={{
                              background: 'rgba(239,68,68,0.15)',
                              border: '1px solid #ef4444',
                              borderRadius: '6px',
                              padding: '5px 7px',
                              cursor: 'pointer',
                              fontSize: '15px',
                              lineHeight: 1,
                            }}
                          >🚫</button>
                        )}

                        {/* Delete */}
                        <button
                          onClick={() => {
                            const name = reg.teamName || reg.id || 'this team';
                            if (confirm(`⚠️ Permanently DELETE "${name}"? This cannot be undone.`)) {
                              deleteRegistration(reg.id);
                              setRegistrations(prev => prev.filter(r => r.id !== reg.id));
                              triggerToast(`Team "${name}" deleted permanently.`);
                            }
                          }}
                          title="Delete Team Permanently"
                          style={{
                            background: 'rgba(127,29,29,0.4)',
                            border: '1px solid #b91c1c',
                            borderRadius: '6px',
                            padding: '5px 7px',
                            cursor: 'pointer',
                            fontSize: '15px',
                            lineHeight: 1,
                          }}
                        >🗑️</button>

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
          TAB: EVENT & PAYMENT CONFIGURATION
          ======================================================== */}
      {activeTab === 'event' && (
        <div className="magic-card" style={{ padding: '28px' }}>
          <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '6px' }}>
            Landing Page Event Details & Controls
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '22px' }}>
            Admin controls for the Landing Page: Date, Time (Countdown Target), and Venue location. Update each field individually or all at once.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            {/* Event Dates */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Event Dates (Display Text) *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="e.g. JANUARY 10, 2026"
                  value={config.dates}
                  onChange={(e) => setConfig({ ...config, dates: e.target.value })}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    saveEventConfig(config);
                    triggerToast('✅ Event Dates updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Shown on the landing page info strip under the calendar icon.
              </span>
            </div>

            {/* Target Date ISO */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Target Date & Time (Countdown ISO) *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="e.g. 2026-01-10T09:00:00Z"
                  value={config.eventStartDate}
                  onChange={(e) => setConfig({ ...config, eventStartDate: e.target.value })}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px', fontFamily: 'monospace' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    saveEventConfig(config);
                    triggerToast('✅ Target Date & Time updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Powers the live DAYS, HOURS, MINUTES, SECONDS countdown.
              </span>
            </div>

            {/* Venue Location */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Venue Location *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="e.g. PG LAB, AYYA NADAR JANAKI AMMAL COLLEGE"
                  value={config.venue}
                  onChange={(e) => setConfig({ ...config, venue: e.target.value })}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    saveEventConfig(config);
                    triggerToast('✅ Venue Location updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Shown on the landing page info strip under the map pin icon.
              </span>
            </div>

            {/* Entry Fee */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Registration Entry Fee (₹ per Team) *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="number"
                  min="0"
                  step="10"
                  placeholder="e.g. 600"
                  value={config.entryFee}
                  onChange={(e) => setConfig({ ...config, entryFee: Number(e.target.value) || 0 })}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#ffd700', fontSize: '16px', fontWeight: 700 }}
                />
                <button
                  type="button"
                  onClick={() => {
                    saveEventConfig(config);
                    triggerToast('✅ Registration Entry Fee updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Updates registration fee and UPI payment QR code amount automatically.
              </span>
            </div>

            {/* UPI ID */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                UPI ID (for payments) *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="e.g. merchant@upi"
                  value={config.upiId}
                  onChange={(e) => setConfig({ ...config, upiId: e.target.value })}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    saveEventConfig(config);
                    triggerToast('✅ UPI ID updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                The UPI ID shown to participants in the enrolment payment step.
              </span>
            </div>

            {/* UPI Payee Name */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                UPI Payee Name (Account Holder Name) *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="e.g. MAGESHWARAN B"
                  value={config.upiPayeeName || ''}
                  onChange={(e) => setConfig({ ...config, upiPayeeName: e.target.value })}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    saveEventConfig(config);
                    triggerToast('✅ UPI Payee Name updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                The beneficiary / payee name shown next to the UPI QR code on the payment page.
              </span>
            </div>

            {/* Google Maps Embed URL */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Google Maps Embed URL (Iframe Src) *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="e.g. https://www.google.com/maps/embed?pb=..."
                  value={config.mapEmbedUrl || ''}
                  onChange={(e) => setConfig({ ...config, mapEmbedUrl: e.target.value })}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '13px', fontFamily: 'monospace' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    saveEventConfig(config);
                    triggerToast('✅ Google Maps Embed URL updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Embed iframe link of Ayya Nadar Janaki Ammal College (ANJAC). Powers the live interactive map on the homepage.
              </span>
            </div>

            {/* Convenor Contact Phone */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Convenor Contact Phone *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="e.g. +91 94420 00000"
                  value={config.contactPhone}
                  onChange={(e) => setConfig({ ...config, contactPhone: e.target.value })}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    saveEventConfig(config);
                    triggerToast('✅ Convenor Contact Phone updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
            </div>

            {/* Admissions Contact Email */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Admissions Contact Email *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="email"
                  placeholder="e.g. admissions@anjac.ac.in"
                  value={config.contactEmail}
                  onChange={(e) => setConfig({ ...config, contactEmail: e.target.value })}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    saveEventConfig(config);
                    triggerToast('✅ Admissions Contact Email updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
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

          <button
            type="button"
            onClick={() => {
              saveEventConfig(config);
              triggerToast('Event details updated across the entire website!');
            }}
            className="btn-hogwarts-primary"
            style={{ padding: '12px 28px', fontSize: '14px', cursor: 'pointer' }}
          >
            <SparklesIcon size={16} /> Save All Event Details
          </button>
        </div>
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
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          value={item.time}
                          onChange={(e) => updateScheduleItem(item.id, { time: e.target.value })}
                          style={{ flex: 1, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '6px 10px', color: '#ffd700', fontSize: '12.5px', fontWeight: 700 }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateScheduleItem(item.id, { time: item.time });
                            triggerToast(`✅ Slot #${idx + 1} Time updated!`);
                          }}
                          className="btn-hogwarts-primary"
                          style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                        >
                          Update
                        </button>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '10.5px', color: '#9ca3af', marginBottom: '3px' }}>Title</label>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateScheduleItem(item.id, { title: e.target.value })}
                          style={{ flex: 1, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '12.5px' }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateScheduleItem(item.id, { title: item.title });
                            triggerToast(`✅ Slot #${idx + 1} Title updated!`);
                          }}
                          className="btn-hogwarts-primary"
                          style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                        >
                          Update
                        </button>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '10.5px', color: '#9ca3af', marginBottom: '3px' }}>Badge</label>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          value={item.badge}
                          onChange={(e) => updateScheduleItem(item.id, { badge: e.target.value })}
                          style={{ flex: 1, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '12.5px' }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateScheduleItem(item.id, { badge: item.badge });
                            triggerToast(`✅ Slot #${idx + 1} Badge updated!`);
                          }}
                          className="btn-hogwarts-primary"
                          style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '10.5px', color: '#9ca3af', marginBottom: '3px' }}>Description</label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                      <textarea
                        rows={2}
                        value={item.desc}
                        onChange={(e) => updateScheduleItem(item.id, { desc: e.target.value })}
                        style={{ flex: 1, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', color: '#cbd5e1', fontSize: '12px', lineHeight: 1.4 }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          updateScheduleItem(item.id, { desc: item.desc });
                          triggerToast(`✅ Slot #${idx + 1} Description updated!`);
                        }}
                        className="btn-hogwarts-primary"
                        style={{ padding: '8px 12px', fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                      >
                        Update
                      </button>
                    </div>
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

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>
                    ⚡ Harry Potter Theme Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. The Golden Snitch Quiz"
                    value={round.magicalName}
                    onChange={(e) => handleUpdateRound(round.id, { magicalName: e.target.value })}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>
                    💻 Real / Technical Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. The Algorithm Sprint"
                    value={round.realName || ''}
                    onChange={(e) => handleUpdateRound(round.id, { realName: e.target.value })}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '6px 10px', color: '#fff', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>
                    Sub-tagline (e.g. Individual Coding Round)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Individual Coding Round"
                    value={round.tagline || ''}
                    onChange={(e) => handleUpdateRound(round.id, { tagline: e.target.value })}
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
          TAB: DESK SECURITY & SURVEILLANCE LOG (ADMIN EYE)
          ======================================================== */}
      {activeTab === 'desk_security' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Desk Officers Manager */}
          <div className="magic-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>
                  🛡️ Desk Officers &amp; Access Controls
                </h2>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '2px' }}>
                  Create and manage authorized Spot Verification Officers for the physical Registration Desk
                </div>
              </div>
              <button
                type="button"
                onClick={loadDeskSecurityData}
                style={{
                  background: 'rgba(212,175,55,0.15)',
                  border: '1px solid rgba(212,175,55,0.4)',
                  color: '#ffd700',
                  borderRadius: '6px',
                  padding: '6px 14px',
                  fontSize: '11px',
                  cursor: 'pointer',
                }}
              >
                🔄 Refresh Officers &amp; Logs
              </button>
            </div>

            {/* Create Officer Form */}
            <form onSubmit={handleCreateOfficer} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '10px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Officer ID *</label>
                <input
                  type="text"
                  placeholder="e.g. GATE-01"
                  value={newOfficerId}
                  onChange={(e) => setNewOfficerId(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '12.5px', textTransform: 'uppercase', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Officer Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh K (Volunteer)"
                  value={newOfficerName}
                  onChange={(e) => setNewOfficerName(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '12.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Secret Password *</label>
                <input
                  type="text"
                  placeholder="e.g. gatePass2026!"
                  value={newOfficerPassword}
                  onChange={(e) => setNewOfficerPassword(e.target.value)}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '12.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button
                  type="submit"
                  className="btn-hogwarts-primary"
                  style={{ width: '100%', padding: '9px 16px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                >
                  + Add Desk Officer
                </button>
              </div>
            </form>

            {/* Officers List Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(212,175,55,0.3)', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '11px' }}>
                    <th style={{ padding: '8px' }}>OFFICER ID</th>
                    <th style={{ padding: '8px' }}>NAME</th>
                    <th style={{ padding: '8px' }}>PASSWORD</th>
                    <th style={{ padding: '8px' }}>STATUS</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {deskOfficers.map((off) => (
                    <tr key={off.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '10px 8px', fontFamily: 'monospace', color: '#60a5fa', fontWeight: 700 }}>
                        {off.id}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#fff', fontWeight: 600 }}>
                        {off.name}
                      </td>
                      <td style={{ padding: '10px 8px', fontFamily: 'monospace', color: '#94a3b8' }}>
                        {off.password}
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '10px',
                            fontSize: '10px',
                            fontWeight: 700,
                            background: off.active ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                            color: off.active ? '#4ade80' : '#f87171',
                            border: `1px solid ${off.active ? '#22c55e' : '#ef4444'}`,
                          }}
                        >
                          {off.active ? 'ACTIVE' : 'REVOKED / INACTIVE'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => handleToggleOfficerActive(off)}
                          style={{
                            background: off.active ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)',
                            border: `1px solid ${off.active ? '#ef4444' : '#22c55e'}`,
                            color: off.active ? '#f87171' : '#4ade80',
                            borderRadius: '6px',
                            padding: '4px 10px',
                            fontSize: '11px',
                            cursor: 'pointer',
                            fontWeight: 700,
                          }}
                        >
                          {off.active ? 'Revoke Access' : 'Reactivate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {deskOfficers.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                        No desk officers created yet. Add one above so your desk team can log in at <code>/desk/login</code>.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Surveillance Audit Log (The "Snake Detector") */}
          <div className="magic-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>
                  👁️ Admin Eye: Live Desk Audit Trail
                </h2>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '2px' }}>
                  Complete timestamped log of every check-in and undo action, along with the Officer ID who executed it
                </div>
              </div>
            </div>

            <div style={{ overflowX: 'auto', maxHeight: '500px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1.5px solid rgba(212, 175, 55, 0.3)', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '11px' }}>
                    <th style={{ padding: '10px 8px' }}>TIMESTAMP</th>
                    <th style={{ padding: '10px 8px' }}>ACTION</th>
                    <th style={{ padding: '10px 8px' }}>TEAM / PASS ID</th>
                    <th style={{ padding: '10px 8px' }}>OFFICER RESPONSIBLE</th>
                    <th style={{ padding: '10px 8px' }}>VERIFY METHOD</th>
                  </tr>
                </thead>
                <tbody>
                  {deskAuditLogs.map((log) => {
                    const isArrived = log.action === 'ARRIVED';
                    const timeStr = log.timestamp ? new Date(log.timestamp).toLocaleTimeString() + ', ' + new Date(log.timestamp).toLocaleDateString() : 'N/A';

                    return (
                      <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '10px 8px', color: '#94a3b8', fontSize: '11.5px' }}>
                          {timeStr}
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: '10px',
                              fontSize: '10.5px',
                              fontWeight: 800,
                              background: isArrived ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
                              color: isArrived ? '#4ade80' : '#f87171',
                              border: `1px solid ${isArrived ? '#22c55e' : '#ef4444'}`,
                            }}
                          >
                            {isArrived ? '✓ ARRIVED' : '↩ NOT ARRIVED (UNDO)'}
                          </span>
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          <div style={{ color: '#fff', fontWeight: 600 }}>{log.teamName}</div>
                          <div style={{ fontFamily: 'monospace', color: '#ffd700', fontSize: '10.5px' }}>{log.teamId}</div>
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          <div style={{ color: '#60a5fa', fontWeight: 700 }}>{log.officerName}</div>
                          <div style={{ fontFamily: 'monospace', color: '#94a3b8', fontSize: '10.5px' }}>ID: {log.officerId}</div>
                        </td>
                        <td style={{ padding: '10px 8px', color: '#cbd5e1', fontSize: '11px' }}>
                          <code>{log.method}</code>
                        </td>
                      </tr>
                    );
                  })}
                  {deskAuditLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: '#94a3b8' }}>
                        No check-in actions recorded yet today.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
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

      {/* ========================================================
          TAB: CONTACTS MANAGEMENT
          ======================================================== */}
      {activeTab === 'contacts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="magic-card" style={{ padding: '24px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>
              ➕ Add New Contact Person
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const fd = new FormData(form);
                const newContact = {
                  id: `c-${Date.now()}`,
                  category: (fd.get('category') as string) || 'General Enquiry',
                  role: (fd.get('role') as string) || 'Student Coordinator',
                  name: (fd.get('name') as string) || '',
                  designation: (fd.get('designation') as string) || '',
                  phone: (fd.get('phone') as string) || '',
                  email: (fd.get('email') as string) || '',
                };
                if (!newContact.name || !newContact.phone) {
                  triggerToast('Name and Phone are required!');
                  return;
                }
                const updatedContacts = [...(config.contacts || []), newContact];
                const updatedConfig = { ...config, contacts: updatedContacts };
                setConfig(updatedConfig);
                saveEventConfig(updatedConfig);
                triggerToast(`Contact "${newContact.name}" added!`);
                form.reset();
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Category *</label>
                  <select name="category" defaultValue="General Enquiry" style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '13px' }}>
                    <option value="Registration & Payment">Registration &amp; Payment</option>
                    <option value="Venue & Transport">Venue &amp; Transport</option>
                    <option value="Event & Rounds">Event &amp; Rounds</option>
                    <option value="General Enquiry">General Enquiry</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Role *</label>
                  <select name="role" defaultValue="Student Coordinator" style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '13px' }}>
                    <option value="Faculty Coordinator">Faculty Coordinator</option>
                    <option value="Student Coordinator">Student Coordinator</option>
                    <option value="Head of Department">Head of Department</option>
                    <option value="Lab In-Charge">Lab In-Charge</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Person Name *</label>
                  <input name="name" type="text" required placeholder="e.g. Dr. K. Subramanian" style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '13px' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Designation</label>
                  <input name="designation" type="text" placeholder="e.g. Assistant Professor" style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '13px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Mobile Number *</label>
                  <input name="phone" type="text" required placeholder="e.g. 7358810478" style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '13px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#ffd700', marginBottom: '4px', fontWeight: 700 }}>Email (Optional)</label>
                  <input name="email" type="email" placeholder="e.g. name@anjac.ac.in" style={{ width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '6px', padding: '8px 10px', color: '#fff', fontSize: '13px' }} />
                </div>
              </div>
              <button type="submit" className="btn-hogwarts-primary" style={{ fontSize: '13px', padding: '10px 24px' }}>➕ Add Contact</button>
            </form>
          </div>

          <div className="magic-card" style={{ padding: '24px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>
              📞 All Contact Persons ({(config.contacts || []).length})
            </h3>
            {(config.contacts || []).length === 0 && (
              <div style={{ color: '#94a3b8', fontSize: '13px', padding: '20px 0', textAlign: 'center' }}>
                No contacts added yet. Use the form above to add contact persons.
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(config.contacts || []).map((person) => {
                const isFaculty = person.role.toLowerCase().includes('faculty') || person.role.toLowerCase().includes('head');
                return (
                  <div key={person.id} style={{ background: 'rgba(7, 9, 18, 0.7)', border: isFaculty ? '1px solid rgba(212, 175, 55, 0.4)' : '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '12px', padding: '16px 18px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <span className="font-cinzel" style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{person.name}</span>
                        <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '9999px', fontWeight: 700, background: isFaculty ? 'rgba(212, 175, 55, 0.18)' : 'rgba(59, 130, 246, 0.18)', color: isFaculty ? '#ffd700' : '#60a5fa', border: isFaculty ? '1px solid rgba(212, 175, 55, 0.3)' : '1px solid rgba(59, 130, 246, 0.3)' }}>{person.role}</span>
                        <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '9999px', fontWeight: 600, background: 'rgba(255,255,255,0.06)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.1)' }}>{person.category}</span>
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '12px' }}>
                        {person.designation && <span>{person.designation} · </span>}
                        📞 {person.phone}
                        {person.email && <span> · ✉ {person.email}</span>}
                      </div>
                    </div>
                    <button type="button" onClick={() => { if (confirm(`Remove "${person.name}" from contacts?`)) { const updated = (config.contacts || []).filter(c => c.id !== person.id); const updatedConfig = { ...config, contacts: updated }; setConfig(updatedConfig); saveEventConfig(updatedConfig); triggerToast(`"${person.name}" removed.`); } }} style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#f87171', borderRadius: '6px', padding: '6px 14px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>
                      🗑 Remove
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      </main>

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
                  {selectedTeamModal.lotNumber && (
                    <span style={{ marginLeft: '10px', color: '#ffd700', fontWeight: 'bold' }}>
                      • LOT #{selectedTeamModal.lotNumber}
                    </span>
                  )}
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                  <span style={{ color: '#94a3b8', fontSize: '11px', minWidth: '44px' }}>Name:</span>
                  <strong style={{ color: '#fff' }}>{selectedTeamModal.leaderName}</strong>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                  <span style={{ color: '#94a3b8', fontSize: '11px', minWidth: '44px' }}>Email:</span>
                  <strong style={{ color: '#60a5fa', wordBreak: 'break-all' }}>{selectedTeamModal.leaderEmail}</strong>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                  <span style={{ color: '#94a3b8', fontSize: '11px', minWidth: '44px' }}>Phone:</span>
                  <strong style={{ color: '#4ade80' }}>{selectedTeamModal.leaderPhone}</strong>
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


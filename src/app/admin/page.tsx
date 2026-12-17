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
import { EventConfig, RoundConfig, Announcement, HouseScore, Registration, TeamMember, House, ScheduleItem, PrizePosition, HouseCupDailyQuestion, HouseCupConfig } from '../../types';
import { INITIAL_EVENT_CONFIG, INITIAL_ROUNDS, INITIAL_HOUSES, INITIAL_ANNOUNCEMENTS, INITIAL_REGISTRATIONS, INITIAL_SCHEDULE, INITIAL_PRIZES, INITIAL_HOUSE_CUP_QUESTIONS, INITIAL_HOUSE_CUP_CONFIG } from '../../lib/initialData';

function getLeaderRoll(reg: Registration): string {
  return (
    reg.leaderRollNo ||
    reg.loginPassword ||
    reg.notes?.match(/Leader Roll:\s*([^\s|]+)/)?.[1] ||
    ''
  );
}

function getMemberRoll(member: TeamMember): string {
  return member.rollNo || member.college?.match(/\(([^)]+)\)\s*$/)?.[1] || '';
}

function splitCollegeDept(collegeStr: string): { collegeName: string; deptName: string } {
  const parts = (collegeStr || '').split(/\s+—\s+/);
  if (parts.length >= 2) {
    return { collegeName: parts[0].trim(), deptName: parts.slice(1).join(' — ').trim() };
  }
  return { collegeName: (collegeStr || '').trim(), deptName: '' };
}

function getRegDepartment(reg: Registration): string {
  const raw = (reg as unknown as { department?: string }).department;
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  const { deptName } = splitCollegeDept(reg.college);
  return deptName || 'Unspecified Department';
}

export default function AdminPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'event' | 'schedule' | 'prizes' | 'rounds' | 'registrations' | 'team-leaders' | 'all-members' | 'announcements' | 'contacts'>('overview');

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
  const [selectedRegId, setSelectedRegId] = useState<string>('');
  const [refreshingRegs, setRefreshingRegs] = useState(false);

  // Team Leaders (ID, Name, Roll No) tab state
  const [leaderSortBy, setLeaderSortBy] = useState<'dept-asc' | 'dept-desc' | 'id-asc' | 'id-desc'>('dept-asc');
  const [leaderDeptFilter, setLeaderDeptFilter] = useState<string>('all');
  const [leaderSearch, setLeaderSearch] = useState('');

  // All Team Members tab state
  const [memberDeptFilter, setMemberDeptFilter] = useState<string>('all');
  const [memberSortBy, setMemberSortBy] = useState<'dept-asc' | 'dept-desc' | 'id-asc' | 'name-asc'>('dept-asc');
  const [memberSearch, setMemberSearch] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [previewProof, setPreviewProof] = useState<string | null>(null);
  const [selectedTeamModal, setSelectedTeamModal] = useState<Registration | null>(null);

  // New announcement form
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');
  const [newAnnSender, setNewAnnSender] = useState('Headmaster Dumbledore');
  const [newAnnType, setNewAnnType] = useState<'urgent' | 'info' | 'scroll'>('scroll');

  // Success toast message
  const [toast, setToast] = useState('');
  const [uploadingRoundId, setUploadingRoundId] = useState<number | null>(null);
  const [uploadingSchedId, setUploadingSchedId] = useState<string | null>(null);

  const handleUploadRoundImage = async (roundId: number, file: File) => {
    if (!file) return;
    setUploadingRoundId(roundId);
    triggerToast(`Uploading Round ${roundId} image to Cloudinary...`);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.secure_url) {
        handleUpdateRound(roundId, { imageUrl: data.secure_url });
        triggerToast(`✅ Round ${roundId} image updated via Cloudinary!`);
      } else {
        triggerToast(`Upload failed: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      triggerToast(`Upload failed: ${err.message || 'Network error'}`);
    } finally {
      setUploadingRoundId(null);
    }
  };

  const handleUploadScheduleImage = async (itemId: string, file: File) => {
    if (!file) return;
    setUploadingSchedId(itemId);
    triggerToast(`Uploading timeline badge image to Cloudinary...`);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.secure_url) {
        updateScheduleItem(itemId, { image: data.secure_url });
        triggerToast(`✅ Schedule item badge updated via Cloudinary!`);
      } else {
        triggerToast(`Upload failed: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      triggerToast(`Upload failed: ${err.message || 'Network error'}`);
    } finally {
      setUploadingSchedId(null);
    }
  };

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

    // Fetch live event config from Firestore via server API
    fetch('/api/event-config')
      .then(res => res.json())
      .then(data => {
        if (data.config) {
          setConfig(data.config);
          if (typeof window !== 'undefined') {
            localStorage.setItem('hogwarts_event_config', JSON.stringify(data.config));
          }
        }
      })
      .catch(err => console.warn('Admin event config fetch note:', err));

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
    if (!targetReg) return;

    if (status === 'verified') {
      updateRegistrationStatus(id, status, notes);
      setRegistrations(prev => prev.map(r => r.id === id ? { ...r, paymentStatus: status } : r));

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

      triggerToast(`✅ Team Approved! Confirmation email dispatched.`);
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

  const refreshLiveRegistrations = async () => {
    setRefreshingRegs(true);
    try {
      const res = await fetch('/api/admin/registrations');
      const data = await res.json();
      if (res.ok && Array.isArray(data.registrations)) {
        setRegistrations(data.registrations);
        if (typeof window !== 'undefined') {
          localStorage.setItem('hogwarts_registrations', JSON.stringify(data.registrations));
        }
        triggerToast('Live participant details refreshed.');
      }
    } catch {
      triggerToast('Failed to refresh live details.');
    } finally {
      setRefreshingRegs(false);
    }
  };

  // Export Roster to CSV (exact codathan_teams_template format)
  const handleExportCSV = () => {
    const csvEscape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Team ID',
      'College / Institution Name',
      'Department',
      'Member 1 Name',
      'Member 1 Roll No',
      'Member 1 Email',
      'Member 1 Mobile',
      'Member 2 Name',
      'Member 2 Roll No',
      'Member 2 Email',
      'Member 2 Mobile',
    ];
    const sorted = [...registrations].sort((a, b) => (a.id || '').localeCompare(b.id || ''));
    const rows = sorted.map(r => {
      const { collegeName, deptName } = splitCollegeDept(r.college);
      const leaderRoll = getLeaderRoll(r);
      const m2 = (r.members || [])[0];
      const m2Roll = m2 ? getMemberRoll(m2) : '';
      return [
        csvEscape(r.id),
        csvEscape(collegeName),
        csvEscape(deptName),
        csvEscape(r.leaderName),
        csvEscape(leaderRoll),
        csvEscape(r.leaderEmail),
        csvEscape(r.leaderPhone),
        csvEscape(m2?.name || ''),
        csvEscape(m2Roll),
        csvEscape(m2?.email || ''),
        csvEscape(m2?.phone || ''),
      ];
    });

    const csvString = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `codathon_teams_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    triggerToast('Team roster exported in template CSV format!');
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
      return (
        r.leaderName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        getLeaderRoll(r).toLowerCase().includes(q) ||
        (r.members || []).some(m => m.name.toLowerCase().includes(q) || getMemberRoll(m).toLowerCase().includes(q))
      );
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
    { id: 'team-leaders', icon: '👑', label: 'Team Leaders' },
    { id: 'all-members', icon: '👥', label: 'All Team Members' },
    { id: 'event', icon: '⚙️', label: 'Config Settings' },
    { id: 'contacts', icon: '📞', label: 'Contacts' },
  ];

  return (
    <div className="admin-shell" style={{ width: '100%', minHeight: '100vh', background: '#05070f', display: 'flex', position: 'relative' }}>
      {/* Mobile Admin Header */}
      <div className="admin-mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #d4af37, #996515)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              border: '1.5px solid #ffd700',
              flexShrink: 0,
            }}
          >
            🧙‍♂️
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="font-cinzel" style={{ fontSize: '13px', fontWeight: 800, color: '#ffd700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Admin Portal
            </div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Mageshwaran B</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          style={{
            background: 'rgba(212, 175, 55, 0.14)',
            border: '1px solid rgba(212, 175, 55, 0.5)',
            color: '#ffd700',
            borderRadius: '8px',
            padding: '7px 12px',
            fontSize: '12px',
            fontFamily: 'Cinzel, serif',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {mobileNavOpen ? '✕ Close' : '☰ Menu'}
        </button>
      </div>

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
            maxWidth: 'calc(100vw - 40px)',
          }}
          className="font-cinzel"
        >
          <SparklesIcon size={16} style={{ color: '#ffd700', flexShrink: 0 }} />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Admin Two-Column Full Layout: Left Vertical Fixed Sidebar + Right Full Content Box */}
      {/* Left Static Menu: Single clean sidebar directly */}
      <aside
        className={`admin-sidebar ${mobileNavOpen ? 'is-open' : 'is-closed'}`}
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
          className="admin-sidebar-profile"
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
              { id: 'registrations', icon: '🎟️', label: 'Registrations', badge: pendingCount > 0 ? `${pendingCount} Pending` : undefined, badgeColor: '#f59e0b' },
              { id: 'team-leaders', icon: '👑', label: 'Team Leaders' },
              { id: 'all-members', icon: '👥', label: 'All Team Members' },
              { id: 'event', icon: '⚙️', label: 'Config Settings' },
            ].map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveTab(t.id as any);
                    setMobileNavOpen(false);
                  }}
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

        {/* Group 2: COMMUNICATIONS */}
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
              { id: 'contacts', icon: '📞', label: 'Contacts' },
            ].map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveTab(t.id as any);
                    setMobileNavOpen(false);
                  }}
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
        className="admin-main"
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
          TAB: REGISTRATIONS & TEAM ROSTER VIEW
          ======================================================== */}
      {activeTab === 'registrations' && (() => {
        const sortedRegs = [...filteredRegs].sort((a, b) => (b.id || '').localeCompare(a.id || ''));
        const activeReg = sortedRegs.find(r => r.id === selectedRegId) || sortedRegs[0] || null;

        const formatStatus = (r: Registration) => {
          if (r.isBlocked || r.paymentStatus === 'blocked') return 'BLOCKED';
          if (r.paymentStatus === 'verified') return 'APPROVED';
          return r.paymentStatus.toUpperCase();
        };

        return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Top 4 KPI Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '14px' }}>
            <div className="magic-card" style={{ padding: '16px 18px' }}>
              <div style={{ fontSize: '10.5px', color: '#9ca3af', fontFamily: 'Cinzel, serif', fontWeight: 700, letterSpacing: '1px' }}>
                TOTAL ENROLLED TEAMS
              </div>
              <div className="font-cinzel gold-gradient-text" style={{ fontSize: '28px', fontWeight: 900, marginTop: '4px' }}>
                {registrations.length}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>Active Registered Squads</div>
            </div>

            <div className="magic-card" style={{ padding: '16px 18px' }}>
              <div style={{ fontSize: '10.5px', color: '#9ca3af', fontFamily: 'Cinzel, serif', fontWeight: 700, letterSpacing: '1px' }}>
                APPROVED TEAMS
              </div>
              <div className="font-cinzel" style={{ fontSize: '28px', fontWeight: 900, color: '#10b981', marginTop: '4px' }}>
                {verifiedCount}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>Ready for Arena Hall</div>
            </div>

            <div className="magic-card" style={{ padding: '16px 18px' }}>
              <div style={{ fontSize: '10.5px', color: '#9ca3af', fontFamily: 'Cinzel, serif', fontWeight: 700, letterSpacing: '1px' }}>
                CONFIGURED TEAM SIZE
              </div>
              <div className="font-cinzel" style={{ fontSize: '28px', fontWeight: 900, color: '#38bdf8', marginTop: '4px' }}>
                2
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>Members per Squad</div>
            </div>

            <div className="magic-card" style={{ padding: '16px 18px' }}>
              <div style={{ fontSize: '10.5px', color: '#9ca3af', fontFamily: 'Cinzel, serif', fontWeight: 700, letterSpacing: '1px' }}>
                LOGIN PASSWORD RULE
              </div>
              <div className="font-cinzel" style={{ fontSize: '14px', fontWeight: 900, color: '#ffd700', marginTop: '10px', letterSpacing: '0.5px' }}>
                LEADER REGISTRATION NO
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>Candidate Auth Token</div>
            </div>
          </div>

          {/* Filter & Export Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              {([
                { key: 'all', label: 'ALL' },
                { key: 'verified', label: 'APPROVED' },
                { key: 'pending', label: 'PENDING' },
                { key: 'rejected', label: 'REJECTED' },
              ] as const).map(item => (
                <button
                  key={item.key}
                  onClick={() => setRegFilter(item.key)}
                  style={{
                    background: regFilter === item.key ? '#ffd700' : 'rgba(255,255,255,0.05)',
                    color: regFilter === item.key ? '#111827' : '#e5e7eb',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '9999px',
                    padding: '5px 14px',
                    fontSize: '11px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Search Team ID, Name, Roll No..."
                value={regSearch}
                onChange={(e) => setRegSearch(e.target.value)}
                style={{
                  background: 'rgba(0, 0, 0, 0.45)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '8px',
                  padding: '7px 12px',
                  color: '#fff',
                  fontSize: '12.5px',
                  minWidth: '220px',
                }}
              />
              <button
                type="button"
                onClick={handleExportCSV}
                style={{
                  background: 'rgba(212, 175, 55, 0.14)',
                  border: '1px solid rgba(212, 175, 55, 0.5)',
                  color: '#ffd700',
                  borderRadius: '8px',
                  padding: '7px 14px',
                  fontSize: '11.5px',
                  fontFamily: 'Cinzel, serif',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <DownloadIcon size={14} />
                <span>EXPORT CSV</span>
              </button>
            </div>
          </div>

          {/* Select Team ID Bar */}
          <div className="magic-card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
              <div className="font-cinzel" style={{ fontSize: '12.5px', fontWeight: 800, color: '#ffd700', letterSpacing: '1px' }}>
                🛡️ SELECT TEAM ID TO VIEW PARTICIPANT DETAILS
              </div>
              <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                (On-demand live fetch: loads only selected team details)
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                value={activeReg?.id || ''}
                onChange={(e) => setSelectedRegId(e.target.value)}
                style={{
                  flex: '1 1 240px',
                  width: '100%',
                  maxWidth: '100%',
                  minWidth: 0,
                  backgroundColor: '#050814',
                  border: '1.5px solid rgba(212, 175, 55, 0.45)',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontFamily: 'Cinzel, serif',
                  fontWeight: 700,
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {sortedRegs.length === 0 ? (
                  <option value="">No teams found</option>
                ) : (
                  sortedRegs.map(reg => {
                    const { collegeName } = splitCollegeDept(reg.college);
                    return (
                      <option key={reg.id} value={reg.id} style={{ backgroundColor: '#0a0d18', color: '#fff' }}>
                        {reg.id} — {reg.leaderName} [{collegeName.toUpperCase()}] • ({formatStatus(reg)})
                      </option>
                    );
                  })
                )}
              </select>

              <button
                type="button"
                onClick={refreshLiveRegistrations}
                disabled={refreshingRegs}
                style={{
                  background: 'rgba(15, 23, 42, 0.9)',
                  border: '1.5px solid rgba(212, 175, 55, 0.5)',
                  borderRadius: '10px',
                  padding: '12px 18px',
                  color: '#ffd700',
                  fontSize: '12px',
                  fontFamily: 'Cinzel, serif',
                  fontWeight: 800,
                  cursor: refreshingRegs ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.8px',
                  whiteSpace: 'nowrap',
                  opacity: refreshingRegs ? 0.65 : 1,
                }}
              >
                {refreshingRegs ? '⏳ REFRESHING...' : '👁 REFRESH DETAILS'}
              </button>
            </div>
          </div>

          {/* Selected Team Detail Card */}
          {activeReg ? (() => {
            const { collegeName, deptName } = splitCollegeDept(activeReg.college);
            const leaderRoll = getLeaderRoll(activeReg);
            const statusText = formatStatus(activeReg);
            const isApproved = statusText === 'APPROVED';
            const totalMembers = 1 + (activeReg.members?.length || 0);

            return (
              <div className="magic-card" style={{ padding: '24px' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', paddingBottom: '18px', borderBottom: '1px solid rgba(212, 175, 55, 0.2)' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <h3 className="font-cinzel" style={{ fontSize: '22px', fontWeight: 900, color: '#ffd700', margin: 0 }}>
                        {activeReg.id}
                      </h3>
                      <span style={{ background: 'rgba(212, 175, 55, 0.14)', border: '1px solid rgba(212, 175, 55, 0.4)', color: '#ffd700', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 800 }}>
                        👑 {activeReg.leaderName}
                      </span>
                      <span
                        style={{
                          background: isApproved ? 'rgba(16, 185, 129, 0.15)' : statusText === 'REJECTED' || statusText === 'BLOCKED' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                          border: `1px solid ${isApproved ? '#10b981' : statusText === 'REJECTED' || statusText === 'BLOCKED' ? '#ef4444' : '#f59e0b'}`,
                          color: isApproved ? '#34d399' : statusText === 'REJECTED' || statusText === 'BLOCKED' ? '#f87171' : '#fbbf24',
                          padding: '3px 12px',
                          borderRadius: '9999px',
                          fontSize: '11px',
                          fontWeight: 800,
                          letterSpacing: '0.5px',
                        }}
                      >
                        {statusText}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', marginTop: '10px', fontSize: '12.5px' }}>
                      <span style={{ color: '#cbd5e1' }}>🏢 {collegeName}</span>
                      {deptName && (
                        <>
                          <span style={{ color: '#64748b' }}>•</span>
                          <span style={{ color: '#ffd700', fontWeight: 700 }}>🎓 {deptName}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {activeReg.paymentStatus !== 'verified' && (
                      <button
                        type="button"
                        onClick={() => handleSetRegStatus(activeReg.id, 'verified')}
                        style={{
                          background: 'rgba(16, 185, 129, 0.16)',
                          border: '1px solid #10b981',
                          color: '#34d399',
                          borderRadius: '8px',
                          padding: '7px 14px',
                          fontSize: '11.5px',
                          fontFamily: 'Cinzel, serif',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        ✓ APPROVE
                      </button>
                    )}
                    {activeReg.paymentStatus !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Reject team "${activeReg.id}"?`)) {
                            handleSetRegStatus(activeReg.id, 'rejected', 'Rejected by admin');
                          }
                        }}
                        style={{
                          background: 'rgba(239, 68, 68, 0.12)',
                          border: '1px solid rgba(239, 68, 68, 0.5)',
                          color: '#fca5a5',
                          borderRadius: '8px',
                          padding: '7px 14px',
                          fontSize: '11.5px',
                          fontFamily: 'Cinzel, serif',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        ⊗ REJECT
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const label = activeReg.id || activeReg.leaderName || 'this team';
                        if (confirm(`⚠️ Permanently DELETE "${label}"? This cannot be undone.`)) {
                          deleteRegistration(activeReg.id);
                          setRegistrations(prev => prev.filter(r => r.id !== activeReg.id));
                          setSelectedRegId('');
                          triggerToast(`Team "${label}" deleted permanently.`);
                        }
                      }}
                      style={{
                        background: 'rgba(127, 29, 29, 0.4)',
                        border: '1px solid #b91c1c',
                        color: '#fca5a5',
                        borderRadius: '8px',
                        padding: '7px 14px',
                        fontSize: '11.5px',
                        fontFamily: 'Cinzel, serif',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      🗑️ DELETE TEAM
                    </button>
                  </div>
                </div>

                {/* Participant Credentials & Member Roster Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginTop: '18px', marginBottom: '16px' }}>
                  <div className="font-cinzel" style={{ fontSize: '13px', fontWeight: 800, color: '#ffd700', letterSpacing: '0.8px' }}>
                    👥 PARTICIPANT CREDENTIALS &amp; MEMBER ROSTER ({totalMembers} {totalMembers === 1 ? 'MEMBER' : 'MEMBERS'})
                  </div>
                  <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: 600 }}>
                    ★ Team Leader Registration Number is the candidate login password.
                  </div>
                </div>

                {/* Member Cards Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: '16px' }}>
                  {/* Member #1: Team Leader */}
                  <div
                    style={{
                      background: 'rgba(10, 14, 28, 0.85)',
                      border: '1.5px solid rgba(212, 175, 55, 0.65)',
                      borderRadius: '14px',
                      padding: '18px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <span className="font-cinzel" style={{ fontSize: '12px', fontWeight: 800, color: '#ffd700' }}>
                        MEMBER #1
                      </span>
                      <span style={{ background: 'rgba(212, 175, 55, 0.16)', border: '1px solid rgba(212, 175, 55, 0.6)', color: '#ffd700', padding: '2px 10px', borderRadius: '9999px', fontSize: '10px', fontWeight: 800, fontFamily: 'Cinzel, serif' }}>
                        👑 TEAM LEADER
                      </span>
                    </div>

                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.8px' }}>FULL NAME</div>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                        {activeReg.leaderName}
                      </div>
                    </div>

                    <div style={{ background: 'rgba(212, 175, 55, 0.08)', border: '1px solid rgba(212, 175, 55, 0.35)', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px' }}>
                      <div style={{ fontSize: '10px', color: '#ffd700', fontWeight: 800, letterSpacing: '0.6px' }}>
                        🔑 ROLL NO / REGISTER NUMBER (LOGIN PASSWORD)
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: 900, color: '#ffd700', fontFamily: 'monospace', marginTop: '4px' }}>
                        {leaderRoll || '—'}
                      </div>
                    </div>

                    <div style={{ marginBottom: '8px' }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.8px' }}>EMAIL ADDRESS</div>
                      <div style={{ fontSize: '12.5px', color: '#60a5fa', wordBreak: 'break-all', marginTop: '2px' }}>
                        {activeReg.leaderEmail}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.8px' }}>PHONE</div>
                      <div style={{ fontSize: '12.5px', color: '#4ade80', fontFamily: 'monospace', marginTop: '2px' }}>
                        {activeReg.leaderPhone || '—'}
                      </div>
                    </div>
                  </div>

                  {/* Companion Members */}
                  {(activeReg.members || []).map((m, mIdx) => {
                    const memberRoll = getMemberRoll(m);
                    return (
                      <div
                        key={mIdx}
                        style={{
                          background: 'rgba(8, 11, 22, 0.75)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          borderRadius: '14px',
                          padding: '18px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                          <span className="font-cinzel" style={{ fontSize: '12px', fontWeight: 800, color: '#cbd5e1' }}>
                            MEMBER #{mIdx + 2}
                          </span>
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.8px' }}>FULL NAME</div>
                          <div style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                            {m.name}
                          </div>
                        </div>

                        <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px' }}>
                          <div style={{ fontSize: '10px', color: '#ffd700', fontWeight: 800, letterSpacing: '0.6px' }}>
                            🔑 ROLL NO / REGISTER NUMBER
                          </div>
                          <div style={{ fontSize: '16px', fontWeight: 900, color: '#ffd700', fontFamily: 'monospace', marginTop: '4px' }}>
                            {memberRoll || '—'}
                          </div>
                        </div>

                        <div style={{ marginBottom: '8px' }}>
                          <div style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.8px' }}>EMAIL ADDRESS</div>
                          <div style={{ fontSize: '12.5px', color: '#60a5fa', wordBreak: 'break-all', marginTop: '2px' }}>
                            {m.email}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.8px' }}>PHONE</div>
                          <div style={{ fontSize: '12.5px', color: '#4ade80', fontFamily: 'monospace', marginTop: '2px' }}>
                            {m.phone || '—'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })() : (
            <div className="magic-card" style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>
              No registrations found matching the criteria.
            </div>
          )}
        </div>
        );
      })()}

      {/* ========================================================
          TAB: TEAM LEADERS (TEAM ID, LEADER NAME & ROLL NO.)
          ======================================================== */}
      {activeTab === 'team-leaders' && (() => {
        const departments = Array.from(new Set(registrations.map(getRegDepartment))).sort((a, b) => a.localeCompare(b));

        const filteredLeaders = registrations
          .filter(r => {
            const dept = getRegDepartment(r);
            if (leaderDeptFilter !== 'all' && dept !== leaderDeptFilter) return false;
            if (leaderSearch.trim()) {
              const q = leaderSearch.toLowerCase();
              const roll = getLeaderRoll(r).toLowerCase();
              return (
                (r.id || '').toLowerCase().includes(q) ||
                (r.leaderName || '').toLowerCase().includes(q) ||
                roll.includes(q) ||
                dept.toLowerCase().includes(q)
              );
            }
            return true;
          })
          .sort((a, b) => {
            const deptA = getRegDepartment(a);
            const deptB = getRegDepartment(b);
            if (leaderSortBy === 'dept-asc') {
              const d = deptA.localeCompare(deptB);
              return d !== 0 ? d : (a.id || '').localeCompare(b.id || '');
            }
            if (leaderSortBy === 'dept-desc') {
              const d = deptB.localeCompare(deptA);
              return d !== 0 ? d : (a.id || '').localeCompare(b.id || '');
            }
            if (leaderSortBy === 'id-desc') {
              return (b.id || '').localeCompare(a.id || '');
            }
            return (a.id || '').localeCompare(b.id || '');
          });

        const handleExportLeadersCSV = () => {
          const csvEscape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
          const headers = ['Team ID', 'Leader Name', 'Roll No', 'Department'];
          const rows = filteredLeaders.map(r => [
            csvEscape(r.id),
            csvEscape(r.leaderName),
            csvEscape(getLeaderRoll(r)),
            csvEscape(getRegDepartment(r)),
          ]);
          const csvString = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
          const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.setAttribute('href', url);
          link.setAttribute('download', `team_leaders_dept_sorted_${new Date().toISOString().slice(0, 10)}.csv`);
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          triggerToast('Team Leaders list exported to CSV!');
        };

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header */}
            <div className="magic-card" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 900, margin: 0 }}>
                  👑 TEAM LEADERS DIRECTORY
                </h2>
                <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: '4px 0 0 0' }}>
                  Showing Team ID, Leader Name &amp; Roll No. only — sorted department-wise ({filteredLeaders.length} {filteredLeaders.length === 1 ? 'team' : 'teams'})
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={refreshLiveRegistrations}
                  disabled={refreshingRegs}
                  style={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(212, 175, 55, 0.5)',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    color: '#ffd700',
                    fontSize: '11.5px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: 800,
                    cursor: refreshingRegs ? 'not-allowed' : 'pointer',
                    opacity: refreshingRegs ? 0.65 : 1,
                  }}
                >
                  {refreshingRegs ? '⏳ REFRESHING...' : '🔄 REFRESH'}
                </button>
                <button
                  type="button"
                  onClick={handleExportLeadersCSV}
                  style={{
                    background: 'rgba(212, 175, 55, 0.14)',
                    border: '1px solid rgba(212, 175, 55, 0.5)',
                    color: '#ffd700',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    fontSize: '11.5px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <DownloadIcon size={14} />
                  <span>EXPORT CSV</span>
                </button>
              </div>
            </div>

            {/* Filter & Sort Controls */}
            <div className="magic-card" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', flex: '1 1 360px' }}>
                <select
                  value={leaderSortBy}
                  onChange={(e) => setLeaderSortBy(e.target.value as 'dept-asc' | 'dept-desc' | 'id-asc' | 'id-desc')}
                  style={{
                    backgroundColor: '#050814',
                    border: '1px solid rgba(212, 175, 55, 0.45)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#ffd700',
                    fontSize: '12.5px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <option value="dept-asc">Sort: Department (A → Z)</option>
                  <option value="dept-desc">Sort: Department (Z → A)</option>
                  <option value="id-asc">Sort: Team ID (A → Z)</option>
                  <option value="id-desc">Sort: Team ID (Z → A)</option>
                </select>

                <select
                  value={leaderDeptFilter}
                  onChange={(e) => setLeaderDeptFilter(e.target.value)}
                  style={{
                    backgroundColor: '#050814',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#e2e8f0',
                    fontSize: '12.5px',
                    maxWidth: '320px',
                    cursor: 'pointer',
                  }}
                >
                  <option value="all">All Departments ({departments.length})</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                placeholder="Search Team ID, Leader Name, Roll No..."
                value={leaderSearch}
                onChange={(e) => setLeaderSearch(e.target.value)}
                style={{
                  background: 'rgba(0, 0, 0, 0.45)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  color: '#fff',
                  fontSize: '12.5px',
                  minWidth: '240px',
                  flex: '0 1 280px',
                }}
              />
            </div>

            {/* Leaders Table */}
            <div className="magic-card" style={{ padding: '0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'rgba(212, 175, 55, 0.1)', borderBottom: '1px solid rgba(212, 175, 55, 0.3)' }}>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px', width: '56px' }}>#</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>TEAM ID</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>LEADER NAME</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>ROLL NO.</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>DEPARTMENT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeaders.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                          No team leaders found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredLeaders.map((reg, idx) => {
                        const dept = getRegDepartment(reg);
                        const roll = getLeaderRoll(reg);
                        return (
                          <tr
                            key={reg.id}
                            style={{
                              borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                              background: idx % 2 === 0 ? 'rgba(255, 255, 255, 0.01)' : 'transparent',
                            }}
                          >
                            <td style={{ padding: '12px 16px', fontSize: '12.5px', color: '#94a3b8', fontWeight: 700 }}>{idx + 1}</td>
                            <td style={{ padding: '12px 16px', fontSize: '13px', color: '#ffd700', fontWeight: 800, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                              {reg.id}
                            </td>
                            <td style={{ padding: '12px 16px', fontSize: '13.5px', color: '#ffffff', fontWeight: 700 }}>
                              {reg.leaderName}
                            </td>
                            <td style={{ padding: '12px 16px', fontSize: '13px', color: '#38bdf8', fontWeight: 800, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                              {roll || '—'}
                            </td>
                            <td style={{ padding: '12px 16px', fontSize: '12.5px', color: '#cbd5e1' }}>
                              <span style={{ background: 'rgba(212, 175, 55, 0.1)', border: '1px solid rgba(212, 175, 55, 0.25)', padding: '3px 10px', borderRadius: '9999px', fontSize: '11.5px', color: '#fde68a', display: 'inline-block' }}>
                                {dept}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================
          TAB: ALL TEAM MEMBERS & DEPARTMENT STUDENT COUNTS
          ======================================================== */}
      {activeTab === 'all-members' && (() => {
        interface FlattenedMember {
          teamId: string;
          name: string;
          role: 'Leader' | 'Member';
          rollNo: string;
          department: string;
          email: string;
          phone: string;
        }

        const allMembersList: FlattenedMember[] = [];
        const deptStatsMap = new Map<string, { studentCount: number; teamIds: Set<string> }>();

        for (const reg of registrations) {
          const dept = getRegDepartment(reg);
          if (!deptStatsMap.has(dept)) {
            deptStatsMap.set(dept, { studentCount: 0, teamIds: new Set() });
          }
          const stat = deptStatsMap.get(dept)!;
          stat.teamIds.add(reg.id);

          // Team Leader
          allMembersList.push({
            teamId: reg.id,
            name: reg.leaderName,
            role: 'Leader',
            rollNo: getLeaderRoll(reg),
            department: dept,
            email: reg.leaderEmail || '',
            phone: reg.leaderPhone || '',
          });
          stat.studentCount += 1;

          // Companion Members
          for (const m of reg.members || []) {
            allMembersList.push({
              teamId: reg.id,
              name: m.name,
              role: 'Member',
              rollNo: getMemberRoll(m),
              department: dept,
              email: m.email || '',
              phone: m.phone || '',
            });
            stat.studentCount += 1;
          }
        }

        const deptStats = Array.from(deptStatsMap.entries())
          .map(([department, data]) => ({
            department,
            studentCount: data.studentCount,
            teamCount: data.teamIds.size,
          }))
          .sort((a, b) => b.studentCount - a.studentCount || a.department.localeCompare(b.department));

        const departments = deptStats.map(d => d.department).sort((a, b) => a.localeCompare(b));

        const filteredMembers = allMembersList
          .filter(m => {
            if (memberDeptFilter !== 'all' && m.department !== memberDeptFilter) return false;
            if (memberSearch.trim()) {
              const q = memberSearch.toLowerCase();
              return (
                m.name.toLowerCase().includes(q) ||
                m.rollNo.toLowerCase().includes(q) ||
                m.teamId.toLowerCase().includes(q) ||
                m.department.toLowerCase().includes(q) ||
                m.email.toLowerCase().includes(q)
              );
            }
            return true;
          })
          .sort((a, b) => {
            if (memberSortBy === 'dept-asc') {
              const d = a.department.localeCompare(b.department);
              return d !== 0 ? d : a.teamId.localeCompare(b.teamId);
            }
            if (memberSortBy === 'dept-desc') {
              const d = b.department.localeCompare(a.department);
              return d !== 0 ? d : a.teamId.localeCompare(b.teamId);
            }
            if (memberSortBy === 'name-asc') {
              return a.name.localeCompare(b.name);
            }
            return a.teamId.localeCompare(b.teamId);
          });

        const handleExportMembersCSV = () => {
          const csvEscape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
          const headers = ['Team ID', 'Student Name', 'Role', 'Roll No', 'Department', 'Email', 'Phone'];
          const rows = filteredMembers.map(m => [
            csvEscape(m.teamId),
            csvEscape(m.name),
            csvEscape(m.role),
            csvEscape(m.rollNo),
            csvEscape(m.department),
            csvEscape(m.email),
            csvEscape(m.phone),
          ]);
          const csvString = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
          const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.setAttribute('href', url);
          link.setAttribute('download', `all_team_members_${new Date().toISOString().slice(0, 10)}.csv`);
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          triggerToast('All Team Members exported to CSV!');
        };

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header */}
            <div className="magic-card" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 900, margin: 0 }}>
                  👥 ALL TEAM MEMBERS &amp; DEPARTMENT STUDENT COUNTS
                </h2>
                <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: '4px 0 0 0' }}>
                  Total {allMembersList.length} {allMembersList.length === 1 ? 'student' : 'students'} across {deptStats.length} {deptStats.length === 1 ? 'department' : 'departments'} ({registrations.length} teams)
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={refreshLiveRegistrations}
                  disabled={refreshingRegs}
                  style={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(212, 175, 55, 0.5)',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    color: '#ffd700',
                    fontSize: '11.5px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: 800,
                    cursor: refreshingRegs ? 'not-allowed' : 'pointer',
                    opacity: refreshingRegs ? 0.65 : 1,
                  }}
                >
                  {refreshingRegs ? '⏳ REFRESHING...' : '🔄 REFRESH'}
                </button>
                <button
                  type="button"
                  onClick={handleExportMembersCSV}
                  style={{
                    background: 'rgba(212, 175, 55, 0.14)',
                    border: '1px solid rgba(212, 175, 55, 0.5)',
                    color: '#ffd700',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    fontSize: '11.5px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <DownloadIcon size={14} />
                  <span>EXPORT CSV</span>
                </button>
              </div>
            </div>

            {/* Department-wise Student Count Cards */}
            <div className="magic-card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                <div className="font-cinzel" style={{ fontSize: '13px', fontWeight: 800, color: '#ffd700', letterSpacing: '0.8px' }}>
                  🎓 NO. OF STUDENTS PER DEPARTMENT
                </div>
                {memberDeptFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setMemberDeptFilter('all')}
                    style={{
                      background: 'rgba(212, 175, 55, 0.14)',
                      border: '1px solid rgba(212, 175, 55, 0.45)',
                      color: '#ffd700',
                      borderRadius: '9999px',
                      padding: '4px 12px',
                      fontSize: '11px',
                      fontFamily: 'Cinzel, serif',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Show All Departments
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(230px, 100%), 1fr))', gap: '12px' }}>
                {deptStats.map(stat => {
                  const isSelected = memberDeptFilter === stat.department;
                  return (
                    <button
                      key={stat.department}
                      type="button"
                      onClick={() => setMemberDeptFilter(isSelected ? 'all' : stat.department)}
                      style={{
                        textAlign: 'left',
                        background: isSelected ? 'rgba(212, 175, 55, 0.16)' : 'rgba(10, 14, 28, 0.8)',
                        border: isSelected ? '1.5px solid #ffd700' : '1px solid rgba(212, 175, 55, 0.25)',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ fontSize: '12px', color: '#e2e8f0', fontWeight: 700, lineHeight: 1.35, minHeight: '32px' }}>
                        {stat.department}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '8px' }}>
                        <span className="font-cinzel" style={{ fontSize: '22px', fontWeight: 900, color: '#ffd700' }}>
                          {stat.studentCount} <span style={{ fontSize: '11px', fontWeight: 700, color: '#cbd5e1' }}>Students</span>
                        </span>
                        <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 700 }}>
                          {stat.teamCount} {stat.teamCount === 1 ? 'Team' : 'Teams'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter & Sort Controls */}
            <div className="magic-card" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', flex: '1 1 360px' }}>
                <select
                  value={memberSortBy}
                  onChange={(e) => setMemberSortBy(e.target.value as 'dept-asc' | 'dept-desc' | 'id-asc' | 'name-asc')}
                  style={{
                    backgroundColor: '#050814',
                    border: '1px solid rgba(212, 175, 55, 0.45)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#ffd700',
                    fontSize: '12.5px',
                    fontFamily: 'Cinzel, serif',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <option value="dept-asc">Sort: Department (A → Z)</option>
                  <option value="dept-desc">Sort: Department (Z → A)</option>
                  <option value="id-asc">Sort: Team ID (A → Z)</option>
                  <option value="name-asc">Sort: Student Name (A → Z)</option>
                </select>

                <select
                  value={memberDeptFilter}
                  onChange={(e) => setMemberDeptFilter(e.target.value)}
                  style={{
                    backgroundColor: '#050814',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#e2e8f0',
                    fontSize: '12.5px',
                    maxWidth: '320px',
                    cursor: 'pointer',
                  }}
                >
                  <option value="all">All Departments ({allMembersList.length} Students)</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                placeholder="Search Name, Roll No, Team ID..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                style={{
                  background: 'rgba(0, 0, 0, 0.45)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  color: '#fff',
                  fontSize: '12.5px',
                  minWidth: '240px',
                  flex: '0 1 280px',
                }}
              />
            </div>

            {/* All Team Members Table */}
            <div className="magic-card" style={{ padding: '0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'rgba(212, 175, 55, 0.1)', borderBottom: '1px solid rgba(212, 175, 55, 0.3)' }}>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px', width: '52px' }}>#</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>TEAM ID</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>STUDENT NAME</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>ROLE</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>ROLL NO.</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>DEPARTMENT</th>
                      <th className="font-cinzel" style={{ padding: '14px 16px', fontSize: '11.5px', color: '#ffd700', letterSpacing: '0.8px' }}>CONTACT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                          No team members found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredMembers.map((m, idx) => (
                        <tr
                          key={`${m.teamId}-${m.role}-${idx}`}
                          style={{
                            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                            background: idx % 2 === 0 ? 'rgba(255, 255, 255, 0.01)' : 'transparent',
                          }}
                        >
                          <td style={{ padding: '12px 16px', fontSize: '12.5px', color: '#94a3b8', fontWeight: 700 }}>{idx + 1}</td>
                          <td style={{ padding: '12px 16px', fontSize: '13px', color: '#ffd700', fontWeight: 800, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                            {m.teamId}
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: '13.5px', color: '#ffffff', fontWeight: 700 }}>
                            {m.name}
                          </td>
                          <td style={{ padding: '12px 16px', whiteSpace: 'nowrap' }}>
                            <span
                              style={{
                                background: m.role === 'Leader' ? 'rgba(212, 175, 55, 0.16)' : 'rgba(56, 189, 248, 0.12)',
                                border: `1px solid ${m.role === 'Leader' ? 'rgba(212, 175, 55, 0.55)' : 'rgba(56, 189, 248, 0.35)'}`,
                                color: m.role === 'Leader' ? '#ffd700' : '#7dd3fc',
                                padding: '2px 8px',
                                borderRadius: '9999px',
                                fontSize: '10.5px',
                                fontWeight: 800,
                                fontFamily: 'Cinzel, serif',
                              }}
                            >
                              {m.role === 'Leader' ? '👑 LEADER' : 'MEMBER'}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: '13px', color: '#38bdf8', fontWeight: 800, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                            {m.rollNo || '—'}
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: '12px', color: '#fde68a' }}>
                            {m.department}
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: '12px', color: '#94a3b8' }}>
                            {m.email && <div style={{ color: '#60a5fa' }}>{m.email}</div>}
                            {m.phone && <div style={{ color: '#4ade80', fontFamily: 'monospace' }}>{m.phone}</div>}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================
          TAB: CONFIG SETTINGS
          ======================================================== */}
      {activeTab === 'event' && (() => {
        const toLocalInput = (iso: string) => {
          const d = new Date(iso);
          if (Number.isNaN(d.getTime())) return '';
          const pad = (n: number) => String(n).padStart(2, '0');
          return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        };

        return (
        <div className="magic-card" style={{ padding: '28px' }}>
          <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '6px' }}>
            ⚙️ Event Config Settings
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '24px' }}>
            Manage landing page event date, countdown timer target, venue, and registration status.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '20px', marginBottom: '24px' }}>
            {/* Event Date Display Text */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Event Date (Landing Page Badge) *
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
                    triggerToast('✅ Event Date updated successfully!');
                  }}
                  className="btn-hogwarts-primary"
                  style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  Update
                </button>
              </div>
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Shown inside the 📅 badge under the countdown timer on the landing page.
              </span>
            </div>

            {/* Countdown Date Picker */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Pick Countdown Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={toLocalInput(config.eventStartDate)}
                onChange={(e) => {
                  if (!e.target.value) return;
                  const parsed = new Date(e.target.value);
                  if (!Number.isNaN(parsed.getTime())) {
                    const formattedDate = parsed.toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    });
                    setConfig({
                      ...config,
                      eventStartDate: parsed.toISOString(),
                      dates: formattedDate,
                    });
                  }
                }}
                style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '6px', padding: '10px 14px', color: '#fff', fontSize: '14px', colorScheme: 'dark' }}
              />
              <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                Selecting a date/time updates both the countdown target and the Event Date badge.
              </span>
            </div>

            {/* Target Date ISO */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Target Date &amp; Time (Countdown ISO) *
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
                Included in registration confirmation emails.
              </span>
            </div>

            {/* Registration Open / Closed */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', marginBottom: '6px', fontWeight: 700 }}>
                Registration Portal Status
              </label>
              <button
                type="button"
                onClick={() => {
                  const updated = { ...config, registrationOpen: !config.registrationOpen };
                  setConfig(updated);
                  saveEventConfig(updated);
                  triggerToast(`Registrations are now ${updated.registrationOpen ? 'OPEN' : 'CLOSED'}!`);
                }}
                style={{
                  background: config.registrationOpen ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  border: config.registrationOpen ? '1px solid #22c55e' : '1px solid #ef4444',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  color: config.registrationOpen ? '#4ade80' : '#f87171',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                {config.registrationOpen ? '🟢 OPEN — Click to Close Registrations' : '🔴 CLOSED — Click to Open Registrations'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              saveEventConfig(config);
              triggerToast('Config settings saved across the entire website!');
            }}
            className="btn-hogwarts-primary"
            style={{ padding: '12px 28px', fontSize: '14px', cursor: 'pointer' }}
          >
            <SparklesIcon size={16} /> Save All Config Settings
          </button>
        </div>
        );
      })()}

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

                  {/* Cloudinary Schedule Badge Image Control */}
                  <div
                    style={{
                      marginTop: '6px',
                      padding: '12px 14px',
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid rgba(212, 175, 55, 0.25)',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: '1px solid #ffd700',
                          background: '#0a0d18',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        ) : (
                          <span style={{ fontSize: '20px' }}>{item.icon || '⚡'}</span>
                        )}
                      </div>
                      <div>
                        <div className="font-cinzel" style={{ fontSize: '12px', fontWeight: 800, color: '#ffd700' }}>
                          Timeline Crest / Badge
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8', wordBreak: 'break-all', maxWidth: '340px' }}>
                          {item.image || 'Using Default Icon'}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <label
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: uploadingSchedId === item.id ? '#64748b' : 'linear-gradient(135deg, #d4af37, #ffd700)',
                          color: '#0a0d18',
                          fontWeight: 800,
                          fontSize: '11px',
                          fontFamily: 'Cinzel, serif',
                          padding: '6px 14px',
                          borderRadius: '6px',
                          cursor: uploadingSchedId === item.id ? 'not-allowed' : 'pointer',
                          boxShadow: '0 2px 10px rgba(212, 175, 55, 0.25)',
                        }}
                      >
                        <span>{uploadingSchedId === item.id ? '⏳ Uploading...' : '☁️ Change Image (Cloudinary)'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingSchedId === item.id}
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleUploadScheduleImage(item.id, file);
                          }}
                        />
                      </label>

                      {item.image && (
                        <button
                          type="button"
                          onClick={() => {
                            updateScheduleItem(item.id, { image: '' });
                            triggerToast(`Reset Slot #${idx + 1} image.`);
                          }}
                          style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid #ef4444',
                            color: '#f87171',
                            borderRadius: '6px',
                            padding: '6px 10px',
                            fontSize: '11px',
                            cursor: 'pointer',
                          }}
                        >
                          Remove Image
                        </button>
                      )}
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

              {/* Cloudinary Round Image Control */}
              <div
                style={{
                  background: 'rgba(0, 0, 0, 0.35)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '10px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div
                    style={{
                      width: '72px',
                      height: '72px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      border: '1.5px solid #ffd700',
                      background: '#0a0d18',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={round.imageUrl || (round.id === 1 ? '/hp-assets/round1-golden-snitch.png' : round.id === 2 ? '/hp-assets/round2-relay.png' : '/hp-assets/round3-battle.png')}
                      alt={round.magicalName}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>
                  <div>
                    <div className="font-cinzel" style={{ fontSize: '13px', fontWeight: 800, color: '#ffd700' }}>
                      Level Image (Round {round.id})
                    </div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px', wordBreak: 'break-all', maxWidth: '380px' }}>
                      {round.imageUrl || 'Using Default Preset Theme Image'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: uploadingRoundId === round.id ? '#64748b' : 'linear-gradient(135deg, #d4af37, #ffd700)',
                      color: '#0a0d18',
                      fontWeight: 800,
                      fontSize: '12px',
                      fontFamily: 'Cinzel, serif',
                      padding: '8px 16px',
                      borderRadius: '6px',
                      cursor: uploadingRoundId === round.id ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)',
                    }}
                  >
                    <span>{uploadingRoundId === round.id ? '⏳ Uploading to Cloudinary...' : '☁️ Change Image (Cloudinary)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingRoundId === round.id}
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadRoundImage(round.id, file);
                      }}
                    />
                  </label>

                  {round.imageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        const defaultImg = round.id === 1 ? '/hp-assets/round1-golden-snitch.png' : round.id === 2 ? '/hp-assets/round2-relay.png' : '/hp-assets/round3-battle.png';
                        handleUpdateRound(round.id, { imageUrl: defaultImg });
                        triggerToast(`Reset Round ${round.id} image to default.`);
                      }}
                      style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid #ef4444',
                        color: '#f87171',
                        borderRadius: '6px',
                        padding: '8px 12px',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      Reset Default
                    </button>
                  )}
                </div>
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
                  {selectedTeamModal.id}
                </h3>
                <div style={{ fontFamily: 'monospace', color: '#60a5fa', fontSize: '12px' }}>
                  Leader: {selectedTeamModal.leaderName}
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
            {(() => {
              const { collegeName, deptName } = splitCollegeDept(selectedTeamModal.college);
              const leaderRoll = getLeaderRoll(selectedTeamModal);
              return (
                <>
                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '14px 16px', marginBottom: '18px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase' }}>Department Name</div>
                      <div style={{ fontSize: '14px', color: '#ffd700', fontWeight: 700, marginTop: '2px' }}>
                        {deptName || '—'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase' }}>College Name</div>
                      <div style={{ fontSize: '14px', color: '#e2e8f0', fontWeight: 600, marginTop: '2px' }}>
                        {collegeName}
                      </div>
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
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                        <span style={{ color: '#94a3b8', fontSize: '11px', minWidth: '58px' }}>Name:</span>
                        <strong style={{ color: '#fff' }}>{selectedTeamModal.leaderName}</strong>
                      </div>
                      {leaderRoll && (
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                          <span style={{ color: '#94a3b8', fontSize: '11px', minWidth: '58px' }}>Roll No:</span>
                          <strong style={{ color: '#93c5fd', fontFamily: 'monospace' }}>{leaderRoll}</strong>
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                        <span style={{ color: '#94a3b8', fontSize: '11px', minWidth: '58px' }}>Email:</span>
                        <strong style={{ color: '#60a5fa', wordBreak: 'break-all' }}>{selectedTeamModal.leaderEmail}</strong>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                        <span style={{ color: '#94a3b8', fontSize: '11px', minWidth: '58px' }}>Phone:</span>
                        <strong style={{ color: '#4ade80' }}>{selectedTeamModal.leaderPhone}</strong>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}

            {/* Team Members */}
            <div style={{ marginBottom: '18px' }}>
              <div className="font-cinzel" style={{ fontSize: '13px', fontWeight: 800, color: '#ffd700', marginBottom: '10px' }}>
                👥 Team Members ({selectedTeamModal.members?.length || 0}):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(selectedTeamModal.members || []).map((m, idx) => {
                  const memberRoll = getMemberRoll(m);
                  return (
                  <div
                    key={idx}
                    style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                      gap: '10px',
                      fontSize: '12px',
                    }}
                  >
                    <div>
                      <span style={{ color: '#94a3b8', fontSize: '10px', display: 'block' }}>Member {idx + 2} Name:</span>
                      <strong style={{ color: '#e2e8f0' }}>{m.name}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#94a3b8', fontSize: '10px', display: 'block' }}>Roll No:</span>
                      <strong style={{ color: '#86efac', fontFamily: 'monospace' }}>{memberRoll || '—'}</strong>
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
                  </div>
                  );
                })}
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


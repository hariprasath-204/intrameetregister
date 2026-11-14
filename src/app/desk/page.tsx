'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircleIcon, XCircleIcon, SearchIcon } from '../../components/Icons';
import { Registration } from '../../types';

interface OfficerSession {
  id: string;
  name: string;
}

export default function DeskVerificationPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [officer, setOfficer] = useState<OfficerSession | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [teams, setTeams] = useState<Registration[]>([]);
  const [filteredTeams, setFilteredTeams] = useState<Registration[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Registration | null>(null);

  // QR Scanning Simulation / Input State
  const [qrCodeInput, setQrCodeInput] = useState('');
  const [isQrMode, setIsQrMode] = useState(false);

  // Feedback state
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);

  // Authentication & Initial Load
  useEffect(() => {
    setMounted(true);
    const raw = typeof window !== 'undefined' ? localStorage.getItem('codathon_desk_officer') : null;
    if (!raw) {
      router.replace('/desk/login');
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.id) {
        router.replace('/desk/login');
        return;
      }
      setOfficer(parsed);
      loadTeams();
    } catch {
      router.replace('/desk/login');
    }
  }, [router]);

  const loadTeams = async () => {
    setFetchingData(true);
    try {
      const res = await fetch('/api/admin/registrations');
      const data = await res.json();
      if (data.registrations) {
        // We focus on verified teams for on-desk verification
        setTeams(data.registrations);
        setFilteredTeams(data.registrations);
      }
    } catch (err) {
      console.error('Failed to load teams:', err);
    } finally {
      setFetchingData(false);
    }
  };

  // Filter teams when search query changes
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setFilteredTeams(teams);
      return;
    }
    const filtered = teams.filter((t) => {
      return (
        t.id?.toLowerCase().includes(q) ||
        t.teamName?.toLowerCase().includes(q) ||
        t.leaderEmail?.toLowerCase().includes(q) ||
        t.leaderName?.toLowerCase().includes(q) ||
        t.college?.toLowerCase().includes(q)
      );
    });
    setFilteredTeams(filtered);
  }, [searchQuery, teams]);

  // Handle QR code parse/scan
  const handleProcessQr = (code: string) => {
    const clean = code.trim();
    if (!clean) return;

    // Handles format: "HOGWARTS-VERIFY-CDT-001-ZX0L" or raw ID "CDT-001-ZX0L" or ticket link
    let extractedId = clean;
    if (clean.includes('HOGWARTS-VERIFY-')) {
      extractedId = clean.replace('HOGWARTS-VERIFY-', '').trim();
    } else if (clean.includes('?id=')) {
      const parts = clean.split('?id=');
      extractedId = parts[1].split('&')[0].trim();
    }

    const matched = teams.find((t) => t.id.toLowerCase() === extractedId.toLowerCase());
    if (matched) {
      setSelectedTeam(matched);
      setMsg({ type: 'success', text: `Found team: ${matched.teamName} (${matched.id})` });
    } else {
      setMsg({ type: 'error', text: `No team found matching QR code payload: "${clean}"` });
    }
  };

  // Check In (Arrived) or Undo (Not Arrived)
  const handleToggleArrival = async (action: 'ARRIVED' | 'NOT_ARRIVED') => {
    if (!selectedTeam || !officer) return;

    if (selectedTeam.paymentStatus !== 'verified') {
      setMsg({
        type: 'error',
        text: `⛔ STOP: ${selectedTeam.teamName} is NOT approved (${selectedTeam.paymentStatus.toUpperCase()}). Do not let them enter!`,
      });
      return;
    }

    if (action === 'NOT_ARRIVED') {
      const confirmUndo = confirm(
        `Are you sure you want to mark "${selectedTeam.teamName}" as NOT ARRIVED? This undo will be recorded under your name in the Admin Audit Log.`
      );
      if (!confirmUndo) return;
    }

    setActionLoading(true);
    setMsg(null);

    try {
      const res = await fetch('/api/desk/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: selectedTeam.id,
          action,
          officerId: officer.id,
          officerName: officer.name,
          method: isQrMode ? 'QR_SCAN' : 'EMAIL_LOOKUP',
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const isArrived = action === 'ARRIVED';
        const lotInfo = data.lotNumber ? ` • Assigned LOT #${data.lotNumber}` : '';
        setMsg({
          type: 'success',
          text: isArrived
            ? `✅ SQUAD CHECKED IN! ${selectedTeam.teamName} marked ARRIVED${lotInfo}. Give badge to team!`
            : `↩️ SQUAD RESET! ${selectedTeam.teamName} is marked NOT ARRIVED.`,
        });

        // Update local list
        setTeams((prev) =>
          prev.map((t) =>
            t.id === selectedTeam.id
              ? {
                  ...t,
                  isCheckedIn: isArrived,
                  lotNumber: data.team.lotNumber || data.lotNumber || t.lotNumber,
                  arrivedAt: data.team.arrivedAt,
                  arrivedByOfficerId: data.team.arrivedByOfficerId,
                  arrivedByOfficerName: data.team.arrivedByOfficerName,
                }
              : t
          )
        );

        setSelectedTeam((prev) => (prev ? {
          ...prev,
          isCheckedIn: isArrived,
          lotNumber: data.team.lotNumber || data.lotNumber || prev.lotNumber,
        } : null));
      } else {
        setMsg({ type: 'error', text: data.error || 'Check-in failed.' });
      }
    } catch {
      setMsg({ type: 'error', text: 'Network connection failed.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('codathon_desk_officer');
    router.replace('/desk/login');
  };

  if (!mounted || !officer) return null;

  const arrivedCount = teams.filter((t) => (t as any).isCheckedIn).length;
  const verifiedCount = teams.filter((t) => t.paymentStatus === 'verified').length;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#040714',
        backgroundImage: `radial-gradient(ellipse at 50% 10%, rgba(212, 175, 55, 0.08) 0%, rgba(4, 7, 20, 0.98) 75%)`,
        padding: '24px 20px 80px',
        color: '#f8fafc',
      }}
    >
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

        {/* Top Header & Officer Identity */}
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1.5px solid rgba(212, 175, 55, 0.4)',
            borderRadius: '14px',
            padding: '18px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>🛡️</span>
              <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '20px', fontWeight: 900, margin: 0 }}>
                Spot Verification & Registration Desk
              </h1>
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
              Logged Officer: <strong style={{ color: '#ffd700' }}>{officer.name}</strong> ({officer.id}) •{' '}
              <span style={{ color: '#4ade80' }}>🟢 Log Active & Audited</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(212,175,55,0.3)',
                borderRadius: '8px',
                padding: '6px 14px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Check-in Progress</div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#4ade80' }}>
                {arrivedCount} / {verifiedCount} Arrived
              </div>
            </div>

            <button
              onClick={handleLogout}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#fca5a5',
                borderRadius: '8px',
                padding: '8px 14px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🚪 Exit Desk
            </button>
          </div>
        </div>

        {/* Status Toast / Alert Box */}
        {msg && (
          <div
            style={{
              padding: '14px 18px',
              borderRadius: '10px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              background: msg.type === 'success' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.2)',
              border: `1.5px solid ${msg.type === 'success' ? '#22c55e' : '#ef4444'}`,
              color: msg.type === 'success' ? '#86efac' : '#fca5a5',
              fontSize: '13.5px',
              fontWeight: 600,
            }}
          >
            <div>{msg.text}</div>
            <button
              onClick={() => setMsg(null)}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '16px' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Verification Controls: Dual Mode (QR Code Scanner vs Email / ID Lookup) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '24px' }}>

          {/* 📷 QR Code Scanner Card */}
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '12px',
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span style={{ fontSize: '18px' }}>📷</span>
              <h3 className="font-cinzel" style={{ fontSize: '15px', color: '#ffd700', margin: 0, fontWeight: 700 }}>
                Option A: Scan Participant Ticket QR
              </h3>
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 14px' }}>
              Scan with a handheld USB/Bluetooth barcode scanner, or paste the scanned string from the participant&apos;s pass.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setIsQrMode(true);
                handleProcessQr(qrCodeInput);
              }}
              style={{ display: 'flex', gap: '8px' }}
            >
              <input
                type="text"
                value={qrCodeInput}
                onChange={(e) => setQrCodeInput(e.target.value)}
                placeholder="Scan or paste QR payload (e.g. HOGWARTS-VERIFY-CDT-...)"
                style={{
                  flex: 1,
                  background: 'rgba(0, 0, 0, 0.6)',
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                  borderRadius: '6px',
                  padding: '10px 12px',
                  color: '#ffd700',
                  fontSize: '12.5px',
                  fontFamily: 'monospace',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                className="btn-hogwarts-primary"
                style={{ padding: '8px 16px', fontSize: '12px', whiteSpace: 'nowrap', cursor: 'pointer' }}
              >
                Scan / Check
              </button>
            </form>
          </div>

          {/* 🔍 Search by Email, Leader, Team ID */}
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '12px',
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span style={{ fontSize: '18px' }}>🔍</span>
              <h3 className="font-cinzel" style={{ fontSize: '15px', color: '#ffd700', margin: 0, fontWeight: 700 }}>
                Option B: Search by Email / Team ID
              </h3>
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 14px' }}>
              If participant cannot show the QR code, search their Leader Email, Team Name, or Pass ID below.
            </p>

            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsQrMode(false);
                }}
                placeholder="Search leader email (e.g. softtech.admin.st@gmail.com) or team..."
                style={{
                  width: '100%',
                  background: 'rgba(0, 0, 0, 0.6)',
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                  borderRadius: '6px',
                  padding: '10px 14px',
                  color: '#fff',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>
        </div>

        {/* Selected Team Dossier (Verification Decision Box) */}
        {selectedTeam && (
          <div
            style={{
              background: 'linear-gradient(145deg, rgba(16, 24, 42, 0.98) 0%, rgba(10, 15, 28, 0.98) 100%)',
              border: `2px solid ${
                selectedTeam.paymentStatus === 'verified'
                  ? selectedTeam.isCheckedIn
                    ? '#22c55e'
                    : '#ffd700'
                  : '#ef4444'
              }`,
              borderRadius: '14px',
              padding: '24px',
              marginBottom: '28px',
              boxShadow: '0 15px 40px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 800,
                      background: selectedTeam.paymentStatus === 'verified' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
                      border: `1px solid ${selectedTeam.paymentStatus === 'verified' ? '#22c55e' : '#ef4444'}`,
                      color: selectedTeam.paymentStatus === 'verified' ? '#4ade80' : '#f87171',
                    }}
                  >
                    {selectedTeam.paymentStatus === 'verified' ? '✓ PAYMENT APPROVED' : '⛔ PAYMENT NOT APPROVED'}
                  </span>

                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 800,
                      background: (selectedTeam as any).isCheckedIn ? 'rgba(34,197,94,0.2)' : 'rgba(234,179,8,0.2)',
                      border: `1px solid ${(selectedTeam as any).isCheckedIn ? '#22c55e' : '#ca8a04'}`,
                      color: (selectedTeam as any).isCheckedIn ? '#4ade80' : '#facc15',
                    }}
                  >
                    {(selectedTeam as any).isCheckedIn ? '🟢 ARRIVED AT DESK' : '⏳ NOT ARRIVED YET'}
                  </span>
                </div>

                <h2 className="font-cinzel gold-gradient-text" style={{ fontSize: '26px', fontWeight: 900, margin: '10px 0 4px' }}>
                  {selectedTeam.teamName}
                  {selectedTeam.lotNumber && (
                    <span
                      style={{
                        marginLeft: '12px',
                        background: 'rgba(212, 175, 55, 0.2)',
                        border: '1.5px solid #ffd700',
                        color: '#ffd700',
                        padding: '2px 10px',
                        borderRadius: '6px',
                        fontFamily: 'monospace',
                        fontSize: '18px',
                        fontWeight: 800,
                      }}
                    >
                      LOT #{selectedTeam.lotNumber}
                    </span>
                  )}
                </h2>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                  Pass ID: <span style={{ fontFamily: 'monospace', color: '#ffd700', fontWeight: 700 }}>{selectedTeam.id}</span> •{' '}
                  College: <strong style={{ color: '#fff' }}>{selectedTeam.college}</strong>
                </div>
              </div>

              {/* ACTION BUTTONS: ARRIVED ONLY (NO UNDO FOR VOLUNTEERS) */}
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                {!(selectedTeam as any).isCheckedIn ? (
                  <button
                    onClick={() => handleToggleArrival('ARRIVED')}
                    disabled={actionLoading || selectedTeam.paymentStatus !== 'verified'}
                    className="btn-hogwarts-primary"
                    style={{
                      padding: '12px 28px',
                      fontSize: '14px',
                      fontWeight: 800,
                      cursor: actionLoading || selectedTeam.paymentStatus !== 'verified' ? 'not-allowed' : 'pointer',
                      background: selectedTeam.paymentStatus === 'verified' ? '#16a34a' : 'rgba(255,255,255,0.1)',
                      border: 'none',
                      color: '#fff',
                      opacity: actionLoading ? 0.7 : 1,
                    }}
                  >
                    {actionLoading ? 'PROCESSING...' : '✓ MARK ARRIVED'}
                  </button>
                ) : (
                  <div
                    style={{
                      background: 'rgba(34, 197, 94, 0.15)',
                      border: '1.5px solid #22c55e',
                      color: '#4ade80',
                      borderRadius: '8px',
                      padding: '10px 18px',
                      fontSize: '13px',
                      fontWeight: 800,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <span>✓ ARRIVED &amp; VERIFIED</span>
                    <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 500, marginTop: '2px' }}>
                      (Only Admin can undo arrival)
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Team details grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '10px', fontSize: '13px' }}>
              <div>
                <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>TEAM LEADER</span>
                <strong style={{ color: '#fff' }}>{selectedTeam.leaderName}</strong>
                <div style={{ color: '#60a5fa', fontSize: '12px' }}>{selectedTeam.leaderEmail}</div>
                <div style={{ color: '#4ade80', fontSize: '12px' }}>{selectedTeam.leaderPhone}</div>
              </div>

              <div>
                <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>SQUAD SIZE</span>
                <strong style={{ color: '#ffd700' }}>{selectedTeam.teamSize || 3} Members</strong>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '2px' }}>
                  Fee Paid: ₹{selectedTeam.paymentAmount || 600}
                </div>
              </div>

              <div>
                <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>CHECK-IN RECORD</span>
                {(selectedTeam as any).isCheckedIn ? (
                  <div>
                    <div style={{ color: '#4ade80', fontWeight: 700 }}>Arrived</div>
                    <div style={{ color: '#94a3b8', fontSize: '11px' }}>
                      Officer: {(selectedTeam as any).arrivedByOfficerName || (selectedTeam as any).arrivedByOfficerId || 'Desk'}
                    </div>
                  </div>
                ) : (
                  <div style={{ color: '#f59e0b' }}>Awaiting at desk</div>
                )}
              </div>
            </div>

            {/* Roster members list */}
            {selectedTeam.members && selectedTeam.members.length > 0 && (
              <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px' }}>
                <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: 700, marginBottom: '8px' }}>
                  Roster Members ({selectedTeam.members.length}):
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  {selectedTeam.members.map((m, idx) => (
                    <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', padding: '8px 12px', borderRadius: '6px' }}>
                      <div style={{ color: '#fff', fontWeight: 600, fontSize: '12.5px' }}>✦ {m.name}</div>
                      <div style={{ color: '#94a3b8', fontSize: '11.5px' }}>{m.email}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* All Teams List Table */}
        <div
          style={{
            background: 'rgba(12, 18, 34, 0.95)',
            border: '1.5px solid rgba(212, 175, 55, 0.35)',
            borderRadius: '14px',
            padding: '24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 className="font-cinzel gold-gradient-text" style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>
              Teams Roster ({filteredTeams.length} Matches)
            </h3>
            <button
              onClick={loadTeams}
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
              🔄 Refresh List
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid rgba(212, 175, 55, 0.3)', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '11px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '10px 8px' }}>PASS ID / TEAM</th>
                  <th style={{ padding: '10px 8px' }}>LOT #</th>
                  <th style={{ padding: '10px 8px' }}>LEADER &amp; EMAIL</th>
                  <th style={{ padding: '10px 8px' }}>COLLEGE</th>
                  <th style={{ padding: '10px 8px' }}>PAYMENT STATUS</th>
                  <th style={{ padding: '10px 8px' }}>DESK ARRIVAL</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeams.map((t) => {
                  const isArrived = (t as any).isCheckedIn;
                  const isSelected = selectedTeam?.id === t.id;

                  return (
                    <tr
                      key={t.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        background: isSelected ? 'rgba(212,175,55,0.08)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '12px 8px' }}>
                        <div style={{ fontWeight: 700, color: '#f8fafc' }}>{t.teamName}</div>
                        <div style={{ fontFamily: 'monospace', color: '#ffd700', fontSize: '11px' }}>{t.id}</div>
                      </td>

                      <td style={{ padding: '12px 8px' }}>
                        {t.lotNumber ? (
                          <span
                            style={{
                              background: 'rgba(212, 175, 55, 0.15)',
                              border: '1px solid #ffd700',
                              color: '#ffd700',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontFamily: 'monospace',
                              fontWeight: 800,
                              fontSize: '12px',
                            }}
                          >
                            #{t.lotNumber}
                          </span>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: '11px' }}>—</span>
                        )}
                      </td>

                      <td style={{ padding: '12px 8px' }}>
                        <div style={{ color: '#fff', fontWeight: 600 }}>{t.leaderName}</div>
                        <div style={{ color: '#94a3b8', fontSize: '11px' }}>{t.leaderEmail}</div>
                      </td>

                      <td style={{ padding: '12px 8px', color: '#cbd5e1' }}>
                        {t.college}
                      </td>

                      <td style={{ padding: '12px 8px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: '10px',
                            fontSize: '10px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            background: t.paymentStatus === 'verified' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                            color: t.paymentStatus === 'verified' ? '#4ade80' : '#f87171',
                            border: `1px solid ${t.paymentStatus === 'verified' ? '#22c55e' : '#ef4444'}`,
                          }}
                        >
                          {t.paymentStatus}
                        </span>
                      </td>

                      <td style={{ padding: '12px 8px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: '10px',
                            fontSize: '11px',
                            fontWeight: 700,
                            background: isArrived ? 'rgba(34,197,94,0.2)' : 'rgba(234,179,8,0.15)',
                            color: isArrived ? '#4ade80' : '#facc15',
                            border: `1px solid ${isArrived ? '#22c55e' : '#ca8a04'}`,
                          }}
                        >
                          {isArrived ? '✓ ARRIVED' : '⏳ Awaiting'}
                        </span>
                      </td>

                      <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                        <button
                          onClick={() => {
                            setSelectedTeam(t);
                            window.scrollTo({ top: 180, behavior: 'smooth' });
                          }}
                          style={{
                            background: isSelected ? '#ffd700' : 'rgba(212,175,55,0.2)',
                            color: isSelected ? '#111827' : '#ffd700',
                            border: '1px solid #ffd700',
                            borderRadius: '6px',
                            padding: '5px 12px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {isSelected ? 'Selected' : 'Verify'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredTeams.length === 0 && !fetchingData && (
              <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                No teams found matching &quot;{searchQuery}&quot;
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}


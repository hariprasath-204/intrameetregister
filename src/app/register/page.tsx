'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  WandIcon,
  ArrowRightIcon,
  UsersIcon,
  CopyIcon,
} from '../../components/Icons';
import { getEventConfig, getRegistrations, subscribeToStore } from '../../lib/store';
import { EventConfig, House, Registration } from '../../types';

// ─── Shared input style ────────────────────────────────────────────────────────
function getInputStyle(status: 'idle' | 'valid' | 'error'): React.CSSProperties {
  return {
    width: '100%',
    background: 'rgba(0, 0, 0, 0.45)',
    border: `1.5px solid ${status === 'valid' ? '#4ade80' : status === 'error' ? '#f87171' : 'rgba(212,175,55,0.4)'}`,
    borderRadius: '8px',
    padding: '10px 14px',
    color: '#fff',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  };
}

const inputStyle: React.CSSProperties = getInputStyle('idle');

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '13px',
  color: '#cbd5e1',
  marginBottom: '6px',
  fontWeight: 600,
};

// ─── Validators ───────────────────────────────────────────────────────────────
const validators = {
  name: (v: string) => {
    if (!v.trim()) return 'Name is required';
    if (v.trim().length < 3) return 'Minimum 3 characters';
    if (!/^[a-zA-Z\s.'-]+$/.test(v.trim())) return 'Only letters allowed';
    return '';
  },
  rollNo: (v: string) => {
    if (!v.trim()) return 'Roll No is required';
    if (v.trim().length < 3) return 'Too short';
    if (!/^[a-zA-Z0-9\-/]+$/.test(v.trim())) return 'Only letters & numbers allowed';
    return '';
  },
  email: (v: string) => {
    if (!v.trim()) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) return 'Enter a valid email';
    return '';
  },
  phone: (v: string) => {
    const digits = v.replace(/\D/g, '');
    if (!v.trim()) return 'Phone is required';
    if (digits.length < 10) return 'Minimum 10 digits';
    if (digits.length > 10) return 'Maximum 10 digits';
    return '';
  },
};

const DEFAULT_COLLEGE_NAME = 'Ayya Nadar Janaki Ammal College, Sivakasi';

// Official departments list based on https://anjac.edu.in/departments
const ANJAC_DEPARTMENT_GROUPS: Array<{ label: string; departments: string[] }> = [
  {
    label: 'Undergraduate (UG) Departments',
    departments: [
      'Department of Computer Applications (BCA - UG)',
      'Department of Computer Science (UG - Regular)',
      'Department of Computer Science (UG - Self-Financed)',
      'Department of Commerce - Computer Application (UG)',
      'Department of Commerce (UG - Regular)',
      'Department of Commerce (UG - Self-Financed)',
      'Department of Commerce - Corporate Secretaryship (UG)',
      'Department of Commerce - Professional Accounting (UG)',
      'Department of Business Administration (BBA - UG)',
      'Department of Mathematics (UG)',
      'Department of Physics (UG)',
      'Department of Chemistry (UG)',
      'Department of Plant Biology & Plant Biotechnology (UG)',
      'Department of Zoology (UG)',
      'Department of Microbiology (UG)',
      'Department of Biotechnology (UG)',
      'Department of Economics (UG)',
      'Department of Tamil (UG)',
      'Department of English (UG)',
      'Department of Hindi (UG)',
      'Department of Visual Communication (UG)',
      'Department of Physical Education, Health Education and Sports (UG)',
    ],
  },
  {
    label: 'Postgraduate (PG) Departments',
    departments: [
      'Department of Computer Application (MCA - PG)',
      'Department of Computer Science / Data Science (PG)',
      'Department of Commerce - Computer Application (PG)',
      'Department of Commerce (PG)',
      'Department of Mathematics (PG)',
      'Department of Physics (PG)',
      'Department of Chemistry (PG)',
      'Department of Botany (PG)',
      'Department of Zoology (PG)',
      'Department of Microbiology (PG)',
      'Department of Biotechnology (PG)',
      'Department of Economics (PG)',
      'Department of Tamil (PG)',
      'Department of English (PG)',
    ],
  },
];

// ─── Helpers for duplicate Roll No check per department ────────────────────────
function extractRegDepartment(reg: Registration): string {
  const raw = (reg as unknown as { department?: string }).department;
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  const parts = (reg.college || '').split(/\s+—\s+/);
  return parts.length >= 2 ? parts.slice(1).join(' — ').trim() : '';
}

function extractRegRolls(reg: Registration): Set<string> {
  const rolls = new Set<string>();
  const leaderRoll =
    reg.leaderRollNo ||
    reg.loginPassword ||
    reg.notes?.match(/Leader Roll:\s*([^\s|]+)/i)?.[1] ||
    '';
  if (leaderRoll.trim()) rolls.add(leaderRoll.trim().toUpperCase());
  for (const m of reg.members || []) {
    const mRoll = m.rollNo || m.college?.match(/\(([^)]+)\)\s*$/)?.[1] || '';
    if (mRoll.trim()) rolls.add(mRoll.trim().toUpperCase());
  }
  return rolls;
}

// ─── Step Indicator ────────────────────────────────────────────────────────────
function StepIndicator({ current }: { current: number }) {
  const steps = [
    { num: 1, label: 'College & Team' },
    { num: 2, label: 'Team Members' },
  ];
  return (
    <div className="step-indicator-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0', marginBottom: '32px' }}>
      {steps.map((s, i) => {
        const done = current > s.num;
        const active = current === s.num;
        return (
          <React.Fragment key={s.num}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  border: `2px solid ${done ? '#4ade80' : active ? '#ffd700' : 'rgba(212,175,55,0.3)'}`,
                  background: done ? 'rgba(74,222,128,0.15)' : active ? 'rgba(255,215,0,0.18)' : 'rgba(0,0,0,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '15px',
                  fontWeight: 800,
                  color: done ? '#4ade80' : active ? '#ffd700' : '#64748b',
                  fontFamily: 'Cinzel, serif',
                  transition: 'all 0.3s',
                }}
              >
                {done ? '✓' : s.num}
              </div>
              <span className="step-label-text" style={{ fontSize: '11px', color: active ? '#ffd700' : done ? '#4ade80' : '#64748b', fontFamily: 'Cinzel, serif', fontWeight: 700, whiteSpace: 'nowrap' }}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className="step-divider-line" style={{ width: '48px', height: '2px', background: current > s.num ? 'rgba(74,222,128,0.5)' : 'rgba(212,175,55,0.2)', margin: '0 6px', marginBottom: '22px', flexShrink: 0 }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ─── Main Form ─────────────────────────────────────────────────────────────────
function RegisterForm() {
  const searchParams = useSearchParams();
  const preselectedHouse = searchParams.get('house') as House | null;

  const [mounted, setMounted] = useState(false);
  const [config, setConfig] = useState<EventConfig>(getEventConfig());
  const [step, setStep] = useState(1);

  // Phase 1: College & Department
  const [house] = useState<House>('Gryffindor'); // Assigned by admin after registration
  const [college, setCollege] = useState(DEFAULT_COLLEGE_NAME);
  const [department, setDepartment] = useState('');

  // Phase 2: Members (leader = member[0])
  // Each member: name, rollNo, email, phone, isLeader
  type MemberField = { name: string; rollNo: string; email: string; phone: string };
  type MemberErrors = { name: string; rollNo: string; email: string; phone: string };
  const emptyMember = (): MemberField => ({ name: '', rollNo: '', email: '', phone: '' });
  const emptyErrors = (): MemberErrors => ({ name: '', rollNo: '', email: '', phone: '' });
  const [members, setMembers] = useState<MemberField[]>([emptyMember(), emptyMember()]);
  const [memberErrors, setMemberErrors] = useState<MemberErrors[]>([emptyErrors(), emptyErrors()]);
  const [leaderIdx, setLeaderIdx] = useState(0);

  // Submission & Passcode
  const [preferredPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [copiedPassId, setCopiedPassId] = useState(false);

  const handleCopyPassId = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedPassId(true);
      setTimeout(() => setCopiedPassId(false), 2000);
    }
  };

  // Status & Existing Registration Check
  const [submitting, setSubmitting] = useState(false);
  const [registeredTeam, setRegisteredTeam] = useState<Registration | null>(null);
  const [existingRegs, setExistingRegs] = useState<Registration[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-restore pending/approved team if returning
  useEffect(() => {
    const savedRegId = typeof window !== 'undefined' ? localStorage.getItem('codathon_saved_reg_id') : null;
    if (savedRegId) {
      const all = getRegistrations();
      const found = all.find(r => r.id === savedRegId);
      if (found) {
        setRegisteredTeam(found);
      }
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    const load = () => {
      setConfig(getEventConfig());
      setExistingRegs(getRegistrations());
      // Keep registeredTeam status up-to-date in real-time if admin verifies it
      setRegisteredTeam(prev => {
        if (!prev) return null;
        const all = getRegistrations();
        const updated = all.find(r => r.id === prev.id);
        return updated || prev;
      });
    };
    load();

    // Fetch live existing registrations for instant duplicate Roll No validation
    fetch('/api/admin/registrations')
      .then(res => res.json())
      .then(data => {
        if (data.registrations && Array.isArray(data.registrations)) {
          setExistingRegs(data.registrations);
          if (typeof window !== 'undefined') {
            localStorage.setItem('hogwarts_registrations', JSON.stringify(data.registrations));
          }
        }
      })
      .catch(() => {});

    // Fetch latest live event config from API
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
      .catch(() => {});

    const unsub = subscribeToStore(load);
    return () => unsub();
  }, []);

  const isRollRegisteredInDepartment = (rollNo: string, dept: string): boolean => {
    const cleanRoll = rollNo.trim().toUpperCase();
    const cleanDept = dept.trim().toLowerCase();
    if (!cleanRoll || !cleanDept) return false;

    return existingRegs.some(reg => {
      if (reg.isBlocked || reg.paymentStatus === 'blocked' || reg.paymentStatus === 'rejected') {
        return false;
      }
      const regDept = extractRegDepartment(reg).toLowerCase();
      if (!regDept || regDept !== cleanDept) return false;
      return extractRegRolls(reg).has(cleanRoll);
    });
  };

  const updateMember = (idx: number, field: keyof MemberField, val: string) => {
    // Phone: only allow digits
    let sanitized = val;
    if (field === 'phone') sanitized = val.replace(/\D/g, '').slice(0, 10);

    const updated = [...members];
    updated[idx] = { ...updated[idx], [field]: sanitized };
    setMembers(updated);

    // Recompute errors for all members in real-time to detect duplicate Roll No, Email, and Phone immediately
    const updatedErrors = [...memberErrors];
    for (let i = 0; i < 2; i++) {
      const m = updated[i];
      let nameErr = validators.name(m.name);
      let rollErr = validators.rollNo(m.rollNo);
      let emailErr = validators.email(m.email);
      let phoneErr = validators.phone(m.phone);

      // Check duplicates with earlier team members (only flag the second member) and existing registrations
      if (!rollErr && m.rollNo.trim()) {
        const isDuplicateRoll = updated.some((other, oIdx) => oIdx < i && other.rollNo.trim().toLowerCase() === m.rollNo.trim().toLowerCase());
        if (isDuplicateRoll) {
          rollErr = 'Same Roll No as Member 1 — enter a different Roll No';
        } else if (isRollRegisteredInDepartment(m.rollNo, department)) {
          rollErr = 'Already Roll No registered in this department';
        }
      }

      if (!emailErr && m.email.trim()) {
        const isDuplicateEmail = updated.some((other, oIdx) => oIdx < i && other.email.trim().toLowerCase() === m.email.trim().toLowerCase());
        if (isDuplicateEmail) emailErr = 'Same Email as Member 1 — enter a different Email';
      }

      if (!phoneErr && m.phone.trim()) {
        const isDuplicatePhone = updated.some((other, oIdx) => oIdx < i && other.phone.replace(/\D/g, '') === m.phone.replace(/\D/g, ''));
        if (isDuplicatePhone) phoneErr = 'Same Phone as Member 1 — enter a different Phone';
      }

      updatedErrors[i] = {
        name: m.name ? nameErr : '',
        rollNo: m.rollNo ? rollErr : '',
        email: m.email ? emailErr : '',
        phone: m.phone ? phoneErr : '',
      };
    }
    setMemberErrors(updatedErrors);
  };

  // ── Step validation ──
  const validateStep1 = () => {
    if (!college.trim()) return 'Please enter your College / Academy name.';
    if (!department.trim()) return 'Please select your Department.';
    return '';
  };

  const validateStep2 = () => {
    const updatedErrors = [...memberErrors];
    let hasErr = false;
    let alreadyRegisteredRollMsg = '';
    for (let i = 0; i < 2; i++) {
      const m = members[i];
      let nameErr = validators.name(m.name);
      let rollErr = validators.rollNo(m.rollNo);
      let emailErr = validators.email(m.email);
      let phoneErr = validators.phone(m.phone);

      if (!rollErr && m.rollNo.trim()) {
        const isDuplicateRoll = members.some((other, oIdx) => oIdx < i && other.rollNo.trim().toLowerCase() === m.rollNo.trim().toLowerCase());
        if (isDuplicateRoll) {
          rollErr = 'Same Roll No as Member 1 — enter a different Roll No';
        } else if (isRollRegisteredInDepartment(m.rollNo, department)) {
          rollErr = 'Already Roll No registered in this department';
          alreadyRegisteredRollMsg = `Already Roll No registered (${m.rollNo.trim().toUpperCase()}) in ${department}.`;
        }
      }

      if (!emailErr && m.email.trim()) {
        const isDuplicateEmail = members.some((other, oIdx) => oIdx < i && other.email.trim().toLowerCase() === m.email.trim().toLowerCase());
        if (isDuplicateEmail) emailErr = 'Same Email as Member 1 — enter a different Email';
      }

      if (!phoneErr && m.phone.trim()) {
        const isDuplicatePhone = members.some((other, oIdx) => oIdx < i && other.phone.replace(/\D/g, '') === m.phone.replace(/\D/g, ''));
        if (isDuplicatePhone) phoneErr = 'Same Phone as Member 1 — enter a different Phone';
      }

      updatedErrors[i] = {
        name: nameErr,
        rollNo: rollErr,
        email: emailErr,
        phone: phoneErr,
      };

      if (nameErr || rollErr || emailErr || phoneErr) {
        hasErr = true;
      }
    }
    setMemberErrors(updatedErrors);

    if (alreadyRegisteredRollMsg) {
      return alreadyRegisteredRollMsg;
    }

    if (hasErr) {
      return 'Please ensure each participant has their own unique Roll No, Email, and Phone number.';
    }

    return '';
  };

  const handleNextStep = () => {
    setErrorMsg('');
    if (step === 1) {
      const err = validateStep1();
      if (err) { setErrorMsg(err); return; }
      const refreshedErrors = members.map((m, i) => {
        const base = memberErrors[i];
        if (!m.rollNo.trim()) return base;
        let rollErr = validators.rollNo(m.rollNo);
        if (!rollErr) {
          const isDupTeam = members.some((other, oIdx) => oIdx < i && other.rollNo.trim().toLowerCase() === m.rollNo.trim().toLowerCase());
          if (isDupTeam) rollErr = 'Same Roll No as Member 1 — enter a different Roll No';
          else if (isRollRegisteredInDepartment(m.rollNo, department)) rollErr = 'Already Roll No registered in this department';
        }
        return { ...base, rollNo: rollErr };
      });
      setMemberErrors(refreshedErrors);
    }
    if (step === 2) {
      const err = validateStep2();
      if (err) { setErrorMsg(err); return; }
    }
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!config.registrationOpen) {
      setErrorMsg('Registrations are currently closed by the event administrators.');
      return;
    }

    const memberErr = validateStep2();
    if (memberErr) {
      setErrorMsg(memberErr);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!agreeTerms) {
      setErrorMsg('Please accept the Codathon Code of Conduct before completing enrolment.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      // Post to our secure server-side endpoint with server-side validation
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          college: college.trim(),
          department: department.trim(),
          members,
          leaderIndex: leaderIdx,
          preferredPassword: preferredPassword.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server validation failed during registration.');
      }

      const newRegistration = data.team;
      if (typeof window !== 'undefined') {
        localStorage.setItem('codathon_saved_reg_id', newRegistration.id);
        // Also update local store immediately so admin and status pages have it instantly
        try {
          const currentLocal = JSON.parse(localStorage.getItem('hogwarts_registrations') || '[]');
          const updated = [newRegistration, ...currentLocal.filter((r: any) => r.id !== newRegistration.id)];
          localStorage.setItem('hogwarts_registrations', JSON.stringify(updated));
          window.dispatchEvent(new Event('hogwarts-store-change'));
        } catch { /* ignore */ }
      }

      setRegisteredTeam(newRegistration);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setErrorMsg(err.message || 'An arcane disruption occurred during enrolment.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  // Avoid hydration mismatch between server-side initial default and client-side store/localStorage
  if (!mounted) {
    return (
      <div style={{ maxWidth: '820px', margin: '40px auto', padding: '0 20px', minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: '#ffd700', fontFamily: 'Cinzel, serif', fontSize: '15px' }}>
          ✨ Preparing Enrolment Form...
        </div>
      </div>
    );
  }

  // ── Success Screen ──────────────────────────────────────────────────────────
  if (registeredTeam) {
    const leaderTeamId = registeredTeam.loginId || registeredTeam.id;
    const leaderPassword =
      registeredTeam.loginPassword ||
      registeredTeam.leaderRollNo ||
      registeredTeam.notes?.match(/Leader Roll:\s*([^\s|]+)/)?.[1] ||
      '';

    return (
      <div className="register-container" style={{ maxWidth: '820px', margin: '40px auto', padding: '0 20px' }}>
        <div id="registration-pass-card" className="parchment-scroll ticket-container" style={{ padding: '36px 32px', marginBottom: '30px' }}>
          <div className="ticket-header-row" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #8c6d3b', paddingBottom: '20px', marginBottom: '24px', gap: '14px' }}>
            <div>
              <div className="font-cinzel" style={{ fontSize: '12px', fontWeight: 700, color: '#8c6d3b', letterSpacing: '2px' }}>
                DEPT. OF COMPUTER APPLICATIONS • ANJAC
              </div>
              <h2 className="font-cinzel" style={{ fontSize: '24px', fontWeight: 900, color: '#2b1f14', marginTop: '4px' }}>
                CODATHON 2K26 REGISTRATION PASS
              </h2>
              <div style={{ fontSize: '13px', color: '#5c4826' }}>Ayya Nadar Janaki Ammal College • Codathon 2K26</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700, letterSpacing: '1px' }}>TEAM ID</div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                  <span className="font-cinzel" style={{ fontSize: '19px', fontWeight: 900, color: '#8b0000', letterSpacing: '1px' }}>
                    {leaderTeamId}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyPassId(leaderTeamId)}
                    title="Copy Team ID"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: copiedPassId ? '#dcfce7' : 'rgba(140, 109, 59, 0.15)',
                      border: `1px solid ${copiedPassId ? '#16a34a' : '#8c6d3b'}`,
                      color: copiedPassId ? '#166534' : '#2b1f14',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <CopyIcon size={13} />
                    <span>{copiedPassId ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '20px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700 }}>TEAM LEADER</div>
              <div className="font-cinzel" style={{ fontSize: '17px', fontWeight: 800, color: '#2b1f14' }}>
                {registeredTeam.leaderName}
              </div>
              {leaderPassword && (
                <div style={{ fontSize: '12px', color: '#5c4826', fontWeight: 700, marginTop: '2px', fontFamily: 'monospace' }}>
                  Roll No: {leaderPassword}
                </div>
              )}
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700 }}>COLLEGE / DEPT</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#2b1f14' }}>{registeredTeam.college}</div>
            </div>
          </div>

          <div style={{ background: 'rgba(140, 109, 59, 0.12)', border: '1.5px solid #8c6d3b', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px' }}>
            <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 800, letterSpacing: '1px', marginBottom: '8px' }}>
              TEAM LEADER CREDENTIALS
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '12px', color: '#5c4826', fontWeight: 700 }}>Leader Team ID: </span>
                <code style={{ fontSize: '15px', fontWeight: 900, color: '#8b0000', fontFamily: 'monospace' }}>{leaderTeamId}</code>
              </div>
              <div>
                <span style={{ fontSize: '12px', color: '#5c4826', fontWeight: 700 }}>Password: </span>
                <code style={{ fontSize: '15px', fontWeight: 900, color: '#2b1f14', fontFamily: 'monospace' }}>{leaderPassword}</code>
              </div>
            </div>
          </div>

          {registeredTeam.members.length > 0 && (
            <div style={{ borderTop: '1px dashed #8c6d3b', paddingTop: '14px', marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700, marginBottom: '6px' }}>TEAM MEMBERS:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {registeredTeam.members.map((m, idx) => {
                  const memberRoll = m.rollNo || m.college?.match(/\(([^)]+)\)\s*$/)?.[1] || '';
                  return (
                    <span key={idx} style={{ background: 'rgba(140,109,59,0.15)', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', color: '#2b1f14', fontWeight: 600 }}>
                      ✦ {m.name}{memberRoll ? ` (Roll No: ${memberRoll})` : ''}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ borderTop: '2px solid #8c6d3b', paddingTop: '20px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
            <div>
              {registeredTeam.paymentStatus === 'verified' ? (
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#dcfce7', border: '1.5px solid #16a34a', padding: '8px 16px', borderRadius: '8px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '16px' }}>⚡</span>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#15803d' }}>
                      REGISTRATION CONFIRMED!
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#15803d', fontWeight: 600 }}>
                    Your official pass is confirmed. Show your Team ID at the desk on event day.
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fef3c7', border: '1px solid #d97706', padding: '6px 14px', borderRadius: '6px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#92400e', letterSpacing: '0.5px' }}>
                      ⏳ REGISTRATION PENDING ADMIN APPROVAL
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
          <button
            onClick={() => {
              if (confirm('Do you want to start a new enrolment form?')) {
                if (typeof window !== 'undefined') localStorage.removeItem('codathon_saved_reg_id');
                setRegisteredTeam(null);
                setStep(1);
              }
            }}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#94a3b8',
              borderRadius: '8px',
              padding: '12px 18px',
              fontSize: '13px',
              cursor: 'pointer',
              fontFamily: 'Cinzel, serif',
            }}
          >
            New Registration
          </button>
        </div>
      </div>
    );
  }

  // ── Closed Registration Screen ──────────────────────────────────────────────
  if (!config.registrationOpen) {
    return (
      <div style={{ maxWidth: '640px', margin: '60px auto', padding: '0 20px', textAlign: 'center' }}>
        <div className="magic-card" style={{ padding: '48px 32px', border: '1.5px solid rgba(239, 68, 68, 0.4)' }}>
          <div style={{ fontSize: '56px', marginBottom: '16px' }}>🔒</div>
          <h1 className="font-cinzel" style={{ fontSize: '28px', fontWeight: 900, color: '#f87171', marginBottom: '12px' }}>
            Registrations Are Closed
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '15px', lineHeight: 1.7, marginBottom: '28px' }}>
            Online registrations for Codathon 2K26 are currently closed. For inquiries or further assistance, please contact the event coordinators.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <Link href="/ticket" className="btn-hogwarts-primary" style={{ padding: '12px 24px', fontSize: '13px' }}>
              Check Registration Status
            </Link>
            <Link href="/" className="btn-hogwarts-secondary" style={{ padding: '12px 24px', fontSize: '13px' }}>
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Form Steps ──────────────────────────────────────────────────────────────
  return (
    <div className="register-container" style={{ maxWidth: '820px', margin: '40px auto', padding: '0 20px' }}>
      {/* Full-Screen Responsive Loading Page Overlay while Submitting */}
      {submitting && (
        <div className="register-loading-overlay" role="status" aria-live="polite" aria-busy="true">
          <div className="register-loading-card">
            <div className="register-spinner-wrap">
              <div className="register-spinner-ring" />
              <div className="register-spinner-ring-inner" />
              <span className="register-spinner-icon">🪄</span>
            </div>
            <h2
              className="font-cinzel gold-gradient-text"
              style={{ fontSize: 'clamp(20px, 4.5vw, 25px)', fontWeight: 900, marginBottom: '10px' }}
            >
              Processing Registration...
            </h2>
            <p style={{ color: '#e2d3b3', fontSize: 'clamp(13px, 3.2vw, 14.5px)', lineHeight: 1.6, marginBottom: '18px' }}>
              Please wait while we verify your roll numbers, seal your enrolment, and generate your Team ID.
            </p>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: 'rgba(212, 175, 55, 0.12)',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                borderRadius: '9999px',
                padding: '8px 16px',
                color: '#ffd700',
                fontSize: '12px',
                fontWeight: 700,
                fontFamily: 'Cinzel, serif',
                maxWidth: '100%',
              }}
            >
              <span>⏳</span>
              <span>Wait — Registration in Progress</span>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '42px', marginBottom: '8px' }}>📜</div>
        <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: 'clamp(24px, 5vw, 32px)', fontWeight: 900 }}>
          Enrol In The Goblet of Code
        </h1>
      </div>

      {/* Step Indicator */}
      <StepIndicator current={step} />

      {/* Error message */}
      {errorMsg && (
        <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid #ef4444', borderRadius: '12px', padding: '14px 18px', color: '#fca5a5', fontSize: '14px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>⚠</span><span>{errorMsg}</span>
        </div>
      )}

      <div className="magic-card" style={{ padding: '36px 30px' }}>

        {/* ══════════════════════════════════════════════
            PHASE 1 — College & Team Details
            ══════════════════════════════════════════════ */}
        {step === 1 && (
          <div>
            <h2 className="font-cinzel" style={{ fontSize: '20px', fontWeight: 800, color: '#ffd700', marginBottom: '24px' }}>
              🏫 Phase 1 — College Details
            </h2>

            {/* College */}
            <div style={{ marginBottom: '18px' }}>
              <label style={labelStyle}>College / Academy / University *</label>
              <input
                type="text"
                placeholder={DEFAULT_COLLEGE_NAME}
                value={college}
                onChange={e => setCollege(e.target.value)}
                style={inputStyle}
              />
            </div>

            {/* Department */}
            <div style={{ marginBottom: '28px' }}>
              <label style={labelStyle}>Department *</label>
              <select
                value={department}
                onChange={e => setDepartment(e.target.value)}
                style={{
                  ...inputStyle,
                  cursor: 'pointer',
                  color: department ? '#fff' : '#94a3b8',
                  backgroundColor: '#0a0d18',
                }}
              >
                <option value="" style={{ backgroundColor: '#0a0d18', color: '#94a3b8' }}>
                  -- Select Your Department --
                </option>
                {ANJAC_DEPARTMENT_GROUPS.map(group => (
                  <optgroup
                    key={group.label}
                    label={group.label}
                    style={{ backgroundColor: '#0f1424', color: '#ffd700', fontWeight: 700 }}
                  >
                    {group.departments.map(dept => (
                      <option
                        key={dept}
                        value={dept}
                        style={{ backgroundColor: '#0a0d18', color: '#fff', fontWeight: 400 }}
                      >
                        {dept}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <button type="button" onClick={handleNextStep} className="btn-hogwarts-primary"
              style={{ width: '100%', padding: '13px 20px', fontSize: '15px' }}>
              <ArrowRightIcon size={18} />
              <span>Continue to Team Members →</span>
            </button>
          </div>
        )}

        {/* ══════════════════════════════════════════════
            PHASE 2 — Participants Details & Submit
            ══════════════════════════════════════════════ */}
        {step === 2 && (
          <form onSubmit={handleSubmit} autoComplete="off">
            <h2 className="font-cinzel" style={{ fontSize: '20px', fontWeight: 800, color: '#ffd700', marginBottom: '8px' }}>
              🧙 Phase 2 — Team Participants
            </h2>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(212,175,55,0.12)', border: '1px solid #d4af37', borderRadius: '8px', padding: '8px 16px', marginBottom: '24px' }}>
              <UsersIcon size={16} style={{ color: '#ffd700' }} />
              <span style={{ fontSize: '13px', color: '#ffd700', fontWeight: 700, fontFamily: 'Cinzel, serif' }}>
                STRICTLY TEAM OF 2 · Mark one as Team Leader
              </span>
            </div>

            {[0, 1].map((idx) => (
              <div
                key={idx}
                style={{
                  background: leaderIdx === idx ? 'rgba(212,175,55,0.08)' : 'rgba(0,0,0,0.25)',
                  border: leaderIdx === idx ? '2px solid #ffd700' : '1px dashed rgba(212,175,55,0.3)',
                  borderRadius: '14px',
                  padding: '20px',
                  marginBottom: '16px',
                }}
              >
                {/* Member header row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div className="font-cinzel" style={{ fontSize: '14px', fontWeight: 800, color: leaderIdx === idx ? '#ffd700' : '#cbd5e1' }}>
                    {leaderIdx === idx ? '👑 ' : ''}Member {idx + 1}
                  </div>
                  <button
                    type="button"
                    onClick={() => setLeaderIdx(idx)}
                    style={{
                      background: leaderIdx === idx ? 'linear-gradient(135deg, #d4af37, #ffd700)' : 'rgba(212,175,55,0.1)',
                      border: leaderIdx === idx ? 'none' : '1px solid rgba(212,175,55,0.4)',
                      borderRadius: '20px',
                      padding: '4px 14px',
                      color: leaderIdx === idx ? '#000' : '#ffd700',
                      fontWeight: 700,
                      fontSize: '12px',
                      cursor: 'pointer',
                      fontFamily: 'Cinzel, serif',
                    }}
                  >
                    {leaderIdx === idx ? '★ Team Leader' : 'Set as Leader'}
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))', gap: '14px' }}>
                  <div>
                    <label style={labelStyle}>Full Name *</label>
                    <input
                      type="text"
                      name={`member_${idx}_name`}
                      autoComplete="off"
                      placeholder="e.g. Harry Potter"
                      value={members[idx].name}
                      onChange={e => updateMember(idx, 'name', e.target.value)}
                      style={getInputStyle(memberErrors[idx].name ? 'error' : members[idx].name.trim().length >= 3 ? 'valid' : 'idle')}
                    />
                    {memberErrors[idx].name && (
                      <div style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>
                        ⚠ {memberErrors[idx].name}
                      </div>
                    )}
                  </div>
                  <div>
                    <label style={labelStyle}>Roll No / Student ID *</label>
                    <input
                      type="text"
                      name={`member_${idx}_roll`}
                      autoComplete="off"
                      placeholder="e.g. 22CS101"
                      value={members[idx].rollNo}
                      onChange={e => updateMember(idx, 'rollNo', e.target.value)}
                      style={getInputStyle(memberErrors[idx].rollNo ? 'error' : members[idx].rollNo.trim().length >= 3 && !memberErrors[idx].rollNo ? 'valid' : 'idle')}
                    />
                    {memberErrors[idx].rollNo && (
                      <div style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>
                        ⚠ {memberErrors[idx].rollNo}
                      </div>
                    )}
                  </div>
                  <div>
                    <label style={labelStyle}>Email *</label>
                    <input
                      type="email"
                      name={`member_${idx}_email`}
                      autoComplete="off"
                      placeholder="e.g. harry@hogwarts.edu"
                      value={members[idx].email}
                      onChange={e => updateMember(idx, 'email', e.target.value)}
                      style={getInputStyle(memberErrors[idx].email ? 'error' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(members[idx].email.trim()) && !memberErrors[idx].email ? 'valid' : 'idle')}
                    />
                    {memberErrors[idx].email && (
                      <div style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>
                        ⚠ {memberErrors[idx].email}
                      </div>
                    )}
                  </div>
                  <div>
                    <label style={labelStyle}>Phone / WhatsApp (10 digits) *</label>
                    <input
                      type="tel"
                      name={`member_${idx}_phone`}
                      autoComplete="off"
                      placeholder="e.g. 9876543210"
                      value={members[idx].phone}
                      onChange={e => updateMember(idx, 'phone', e.target.value)}
                      maxLength={10}
                      style={getInputStyle(memberErrors[idx].phone ? 'error' : members[idx].phone.replace(/\D/g, '').length === 10 && !memberErrors[idx].phone ? 'valid' : 'idle')}
                    />
                    {memberErrors[idx].phone && (
                      <div style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>
                        ⚠ {memberErrors[idx].phone}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Privacy Note */}
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '12px', color: '#94a3b8', lineHeight: 1.6 }}>
              🛡️ <strong style={{ color: '#cbd5e1' }}>Privacy Notice:</strong> We collect only necessary details (student names, department, college, email, and phone) exclusively for event accreditation, score tracking, and certificate issuance by the Department of Computer Application, ANJAC. We never share or sell participant data.
            </div>

            {/* Terms / Code of Conduct Checkbox */}
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', marginBottom: '22px', userSelect: 'none' }}>
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={e => {
                  setAgreeTerms(e.target.checked);
                  if (e.target.checked && errorMsg.includes('Code of Conduct')) {
                    setErrorMsg('');
                  }
                }}
                style={{ marginTop: '3px', width: '16px', height: '16px', accentColor: '#ffd700', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5 }}>
                I agree to the Codathon 2K26 Code of Conduct and confirm that all details provided are accurate.
              </span>
            </label>

            <div className="form-actions-row" style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button type="button" onClick={() => { setStep(1); setErrorMsg(''); }}
                style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', color: '#cbd5e1', cursor: 'pointer', fontSize: '14px', fontFamily: 'Cinzel, serif' }}>
                ← Back
              </button>
              <button type="submit" disabled={submitting} className="btn-hogwarts-primary"
                style={{ flex: 2, padding: '13px 20px', fontSize: '15px', opacity: submitting ? 0.7 : 1 }}>
                <WandIcon size={20} />
                <span>{submitting ? 'Sealing Enrolment Charm…' : 'Cast Spell & Complete Enrolment ✨'}</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div
      className="register-page-wrap"
      style={{
        minHeight: '100vh',
        backgroundImage: `radial-gradient(ellipse at center top, rgba(5,7,18,0.68) 0%, rgba(4,5,14,0.82) 60%, rgba(3,4,10,0.93) 100%), url('/hp-assets/enrol-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'scroll',
        padding: '50px 20px 100px',
      }}
    >
      <Suspense
        fallback={
          <div style={{ textAlign: 'center', padding: '80px 20px', color: '#ffd700' }} className="font-cinzel">
            ⚡ Summoning Enrolment Scroll...
          </div>
        }
      >
        <RegisterForm />
      </Suspense>
    </div>
  );
}

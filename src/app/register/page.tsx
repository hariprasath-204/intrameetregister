'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  WandIcon,
  CheckCircleIcon,
  DownloadIcon,
  ArrowRightIcon,
  UsersIcon,
  CopyIcon,
} from '../../components/Icons';
import { getEventConfig, createRegistration, getRegistrations, subscribeToStore } from '../../lib/store';
import { EventConfig, House, TeamMember, Registration } from '../../types';
import { downloadPassPdf } from '../../lib/pdf-download';

// ─── Cloudinary upload helper ──────────────────────────────────────────────────
async function uploadToCloudinary(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Proof upload failed');
  }

  const data = await res.json();
  return data.secure_url as string;
}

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

// ─── Step Indicator ────────────────────────────────────────────────────────────
function StepIndicator({ current }: { current: number }) {
  const steps = [
    { num: 1, label: 'College & Team' },
    { num: 2, label: 'Team Members' },
    { num: 3, label: 'Payment' },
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

  // Phase 1: College & House
  const [house] = useState<House>('Gryffindor'); // Assigned by admin after registration
  const [teamName, setTeamName] = useState('');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');

  // Phase 2: Members (leader = member[0])
  // Each member: name, rollNo, email, phone, isLeader
  type MemberField = { name: string; rollNo: string; email: string; phone: string };
  type MemberErrors = { name: string; rollNo: string; email: string; phone: string };
  const emptyMember = (): MemberField => ({ name: '', rollNo: '', email: '', phone: '' });
  const emptyErrors = (): MemberErrors => ({ name: '', rollNo: '', email: '', phone: '' });
  const [members, setMembers] = useState<MemberField[]>([emptyMember(), emptyMember(), emptyMember()]);
  const [memberErrors, setMemberErrors] = useState<MemberErrors[]>([emptyErrors(), emptyErrors(), emptyErrors()]);
  const [leaderIdx, setLeaderIdx] = useState(0);

  // Phase 3: Payment & Passcode
  const [transactionId, setTransactionId] = useState('');
  const [preferredPassword, setPreferredPassword] = useState('');
  const [paymentFile, setPaymentFile] = useState<File | null>(null);
  const [paymentProofUrl, setPaymentProofUrl] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedPassId, setCopiedPassId] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const handleCopyPassId = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedPassId(true);
      setTimeout(() => setCopiedPassId(false), 2000);
    }
  };

  const handleDownloadPdf = async (regId: string) => {
    setDownloadingPdf(true);
    try {
      await downloadPassPdf('registration-pass-card', `Codathon-Pass-${regId}`);
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Status & Existing Registration Check
  const [submitting, setSubmitting] = useState(false);
  const [registeredTeam, setRegisteredTeam] = useState<Registration | null>(null);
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
      // Keep registeredTeam status up-to-date in real-time if admin verifies it
      setRegisteredTeam(prev => {
        if (!prev) return null;
        const all = getRegistrations();
        const updated = all.find(r => r.id === prev.id);
        return updated || prev;
      });
    };
    load();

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

  const updateMember = (idx: number, field: keyof MemberField, val: string) => {
    // Phone: only allow digits
    let sanitized = val;
    if (field === 'phone') sanitized = val.replace(/\D/g, '').slice(0, 10);

    const updated = [...members];
    updated[idx] = { ...updated[idx], [field]: sanitized };
    setMembers(updated);

    // Recompute errors for all members in real-time to detect duplicate Roll No, Email, and Phone immediately
    const updatedErrors = [...memberErrors];
    for (let i = 0; i < 3; i++) {
      const m = updated[i];
      let nameErr = validators.name(m.name);
      let rollErr = validators.rollNo(m.rollNo);
      let emailErr = validators.email(m.email);
      let phoneErr = validators.phone(m.phone);

      // Check duplicates with other members
      if (!rollErr && m.rollNo.trim()) {
        const isDuplicateRoll = updated.some((other, oIdx) => oIdx !== i && other.rollNo.trim().toLowerCase() === m.rollNo.trim().toLowerCase());
        if (isDuplicateRoll) rollErr = 'Roll No must be unique per student';
      }

      if (!emailErr && m.email.trim()) {
        const isDuplicateEmail = updated.some((other, oIdx) => oIdx !== i && other.email.trim().toLowerCase() === m.email.trim().toLowerCase());
        if (isDuplicateEmail) emailErr = 'Email already used by another member';
      }

      if (!phoneErr && m.phone.trim()) {
        const isDuplicatePhone = updated.some((other, oIdx) => oIdx !== i && other.phone.replace(/\D/g, '') === m.phone.replace(/\D/g, ''));
        if (isDuplicatePhone) phoneErr = 'Phone already used by another member';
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
    if (!department.trim()) return 'Please enter your Department name.';
    return '';
  };

  const validateStep2 = () => {
    const updatedErrors = [...memberErrors];
    let hasErr = false;
    for (let i = 0; i < 3; i++) {
      const m = members[i];
      let nameErr = validators.name(m.name);
      let rollErr = validators.rollNo(m.rollNo);
      let emailErr = validators.email(m.email);
      let phoneErr = validators.phone(m.phone);

      if (!rollErr && m.rollNo.trim()) {
        const isDuplicateRoll = members.some((other, oIdx) => oIdx !== i && other.rollNo.trim().toLowerCase() === m.rollNo.trim().toLowerCase());
        if (isDuplicateRoll) rollErr = 'Roll No must be unique per student';
      }

      if (!emailErr && m.email.trim()) {
        const isDuplicateEmail = members.some((other, oIdx) => oIdx !== i && other.email.trim().toLowerCase() === m.email.trim().toLowerCase());
        if (isDuplicateEmail) emailErr = 'Email already used by another member';
      }

      if (!phoneErr && m.phone.trim()) {
        const isDuplicatePhone = members.some((other, oIdx) => oIdx !== i && other.phone.replace(/\D/g, '') === m.phone.replace(/\D/g, ''));
        if (isDuplicatePhone) phoneErr = 'Phone already used by another member';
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
    }
    if (step === 2) {
      const err = validateStep2();
      if (err) { setErrorMsg(err); return; }
    }
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPaymentFile(file);
    setUploadingImg(true);
    setErrorMsg('');
    try {
      const url = await uploadToCloudinary(file);
      setPaymentProofUrl(url);
    } catch {
      // Fallback: store as base64 locally if Cloudinary fails
      const reader = new FileReader();
      reader.onload = (ev) => setPaymentProofUrl(ev.target?.result as string);
      reader.readAsDataURL(file);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!config.registrationOpen) {
      setErrorMsg('Registrations are currently closed by the event administrators.');
      return;
    }
    if (!transactionId.trim()) {
      setErrorMsg('Please provide your UPI Transaction ID / UTR reference.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Please accept the Codathon Code of Conduct before completing enrolment.');
      return;
    }

    setSubmitting(true);
    try {
      const resolvedTeamName = teamName.trim() || `${members[leaderIdx]?.name?.trim() || 'Team'}'s Team`;
      // Post to our secure server-side endpoint with server-side validation & 200 cap enforcement
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamName: resolvedTeamName,
          college: college.trim(),
          department: department.trim(),
          members,
          leaderIndex: leaderIdx,
          transactionId: transactionId.trim(),
          paymentProofUrl: paymentProofUrl || undefined,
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
    } catch (err: any) {
      setErrorMsg(err.message || 'An arcane disruption occurred during enrolment.');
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
    return (
      <div style={{ maxWidth: '820px', margin: '40px auto', padding: '0 20px' }}>
        {/* Notice to download PDF */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(212,175,55,0.18), rgba(255,215,0,0.08))',
            border: '1.5px solid #ffd700',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
            boxShadow: '0 0 20px rgba(255, 215, 0, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '28px' }}>📥</span>
            <div>
              <div className="font-cinzel" style={{ color: '#ffd700', fontWeight: 800, fontSize: '15px' }}>
                Download &amp; Save Your Registration PDF Pass
              </div>
              <div style={{ color: '#cbd5e1', fontSize: '12.5px', marginTop: '2px' }}>
                Please download your official pass now or check anytime under the <strong>Registration Status</strong> menu.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleDownloadPdf(registeredTeam.id)}
            disabled={downloadingPdf}
            className="btn-ww-primary"
            style={{
              padding: '10px 22px',
              fontSize: '13px',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              opacity: downloadingPdf ? 0.7 : 1,
            }}
          >
            <DownloadIcon size={16} />
            <span>{downloadingPdf ? 'Generating PDF...' : 'Download PDF Pass'}</span>
          </button>
        </div>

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
                <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700, letterSpacing: '1px' }}>REGISTRATION ID</div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                  <span className="font-cinzel" style={{ fontSize: '19px', fontWeight: 900, color: '#8b0000', letterSpacing: '1px' }}>
                    {registeredTeam.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyPassId(registeredTeam.id)}
                    title="Copy Registration ID"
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700 }}>TEAM NAME</div>
              <div className="font-cinzel" style={{ fontSize: '18px', fontWeight: 800, color: '#2b1f14' }}>{registeredTeam.teamName}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700 }}>COLLEGE / DEPT</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#2b1f14' }}>{registeredTeam.college}</div>
            </div>
          </div>

          {registeredTeam.members.length > 0 && (
            <div style={{ borderTop: '1px dashed #8c6d3b', paddingTop: '14px', marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700, marginBottom: '6px' }}>COMPANION WIZARDS:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {registeredTeam.members.map((m, idx) => (
                  <span key={idx} style={{ background: 'rgba(140,109,59,0.15)', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', color: '#2b1f14', fontWeight: 600 }}>
                    ✦ {m.name}
                  </span>
                ))}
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
                      REGISTRATION & PAYMENT APPROVED BY ADMIN!
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#15803d', fontWeight: 600 }}>
                    Your official pass is confirmed. Show your Registration ID at the desk on event day.
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fef3c7', border: '1px solid #d97706', padding: '6px 14px', borderRadius: '6px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#92400e', letterSpacing: '0.5px' }}>
                      ⏳ PAYMENT: PENDING ADMIN APPROVAL (₹{registeredTeam.paymentAmount})
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#78350f', marginTop: '6px' }}>
                    UTR / Ref: <code style={{ fontWeight: 'bold' }}>{registeredTeam.transactionId}</code>
                  </div>
                </div>
              )}
            </div>
            <div style={{ textAlign: 'center' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=HOGWARTS-VERIFY-${registeredTeam.id}`}
                alt="Ticket QR Code" width={80} height={80}
                style={{ border: '2px solid #8c6d3b', borderRadius: '4px' }}
              />
              <div style={{ fontSize: '9px', color: '#8c6d3b', marginTop: '2px', fontWeight: 600 }}>SCAN AT ENTRANCE</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
          <button
            onClick={() => handleDownloadPdf(registeredTeam.id)}
            disabled={downloadingPdf}
            className="btn-hogwarts-primary"
            style={{ fontSize: '14px', padding: '12px 28px', display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', opacity: downloadingPdf ? 0.7 : 1 }}
          >
            <DownloadIcon size={16} /> {downloadingPdf ? 'Saving PDF...' : 'Download PDF Pass'}
          </button>
          <button
            onClick={() => window.print()}
            className="btn-hogwarts-secondary"
            style={{ fontSize: '14px', padding: '12px 20px', cursor: 'pointer' }}
          >
            Print
          </button>
          <Link href={`/ticket?id=${registeredTeam.id}`} className="btn-hogwarts-secondary" style={{ fontSize: '14px', padding: '12px 24px' }}>
            Check Registration Status
          </Link>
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
    <div style={{ maxWidth: '820px', margin: '40px auto', padding: '0 20px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '42px', marginBottom: '8px' }}>📜</div>
        <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '32px', fontWeight: 900 }}>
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
              <input type="text" placeholder="e.g. ANJAC - Ayya Nadar Janaki Ammal College" value={college}
                onChange={e => setCollege(e.target.value)} style={inputStyle} />
            </div>

            {/* Department */}
            <div style={{ marginBottom: '28px' }}>
              <label style={labelStyle}>Department *</label>
              <input type="text" placeholder="e.g. B.Sc Computer Science, MCA, B.Tech IT" value={department}
                onChange={e => setDepartment(e.target.value)} style={inputStyle} />
            </div>

            <button type="button" onClick={handleNextStep} className="btn-hogwarts-primary"
              style={{ width: '100%', padding: '13px 20px', fontSize: '15px' }}>
              <ArrowRightIcon size={18} />
              <span>Continue to Team Members →</span>
            </button>
          </div>
        )}

        {/* ══════════════════════════════════════════════
            PHASE 2 — Participants Details
            ══════════════════════════════════════════════ */}
        {step === 2 && (
          <div>
            <h2 className="font-cinzel" style={{ fontSize: '20px', fontWeight: 800, color: '#ffd700', marginBottom: '8px' }}>
              🧙 Phase 2 — Team Participants
            </h2>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(212,175,55,0.12)', border: '1px solid #d4af37', borderRadius: '8px', padding: '8px 16px', marginBottom: '24px' }}>
              <UsersIcon size={16} style={{ color: '#ffd700' }} />
              <span style={{ fontSize: '13px', color: '#ffd700', fontWeight: 700, fontFamily: 'Cinzel, serif' }}>
                STRICTLY TEAM OF 3 · Mark one as Team Leader
              </span>
            </div>

            {[0, 1, 2].map((idx) => (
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

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={labelStyle}>Full Name *</label>
                    <input
                      type="text"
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

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button type="button" onClick={() => { setStep(1); setErrorMsg(''); }}
                style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', color: '#cbd5e1', cursor: 'pointer', fontSize: '14px', fontFamily: 'Cinzel, serif' }}>
                ← Back
              </button>
              <button type="button" onClick={handleNextStep} className="btn-hogwarts-primary" style={{ flex: 2, padding: '12px', fontSize: '15px' }}>
                <ArrowRightIcon size={18} /><span>Continue to Payment →</span>
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════
            PHASE 3 — Payment
            ══════════════════════════════════════════════ */}
        {step === 3 && (
          <form onSubmit={handleSubmit}>
            <h2 className="font-cinzel" style={{ fontSize: '20px', fontWeight: 800, color: '#ffd700', marginBottom: '8px' }}>
              💳 Phase 3 — Entry Fee Payment
            </h2>
            <div style={{ marginBottom: '24px' }}>
              <span style={{ background: 'rgba(212,175,55,0.15)', border: '1px solid #d4af37', color: '#ffd700', padding: '4px 14px', borderRadius: '9999px', fontSize: '13px', fontWeight: 800 }} suppressHydrationWarning>
                Entry Fee: ₹{config.entryFee}
              </span>
            </div>

            {/* QR + UPI Details */}
            <div className="payment-qr-wrap" style={{ background: 'rgba(0,0,0,0.45)', border: '1.5px solid rgba(212,175,55,0.4)', borderRadius: '16px', padding: '24px', display: 'flex', flexWrap: 'wrap', gap: '28px', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
              <div style={{ textAlign: 'center', flexShrink: 0, width: '100%', maxWidth: '280px' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={config.qrCodeUrl || "/hp-assets/navi-upi-qr.jpg"}
                  alt="Navi UPI Payment QR"
                  className="upi-qr-image"
                  style={{
                    width: '100%',
                    maxWidth: '260px',
                    height: 'auto',
                    borderRadius: '12px',
                    border: '3px solid #ffd700',
                    background: '#fff',
                    padding: '8px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                  }}
                />
                <div style={{ fontSize: '12px', color: '#ffd700', marginTop: '10px', fontWeight: 700, letterSpacing: '0.5px' }}>
                  SCAN WITH ANY UPI APP (GPay / PhonePe / Paytm / Navi)
                </div>
              </div>
              <div style={{ flex: '1 1 260px', minWidth: '0', width: '100%' }}>
                <div style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '10px' }}>
                  <strong style={{ color: '#ffd700' }}>Payee Name:</strong> {config.upiPayeeName || "MAGESHWARAN B"}
                </div>
                <div style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '12px', wordBreak: 'break-all' }}>
                  <strong style={{ color: '#ffd700' }}>Official UPI ID:</strong>{' '}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                    <code style={{ color: '#ffd700', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(212,175,55,0.4)', padding: '6px 12px', borderRadius: '6px', fontSize: '14px', fontWeight: 'bold' }}>
                      {config.upiId || "8508730390-1@nyes"}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        const upiToCopy = config.upiId || "8508730390-1@nyes";
                        navigator.clipboard?.writeText(upiToCopy);
                        setCopiedUpi(true);
                        setTimeout(() => setCopiedUpi(false), 2500);
                      }}
                      style={{
                        background: copiedUpi ? '#15803d' : 'rgba(212,175,55,0.15)',
                        border: '1px solid #ffd700',
                        color: copiedUpi ? '#fff' : '#ffd700',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      {copiedUpi ? '✓ Copied!' : '📋 Copy UPI ID'}
                    </button>
                  </div>
                </div>

                {/* Direct One-Click Google Pay / UPI App Button */}
                <div style={{ margin: '16px 0 12px' }}>
                  <a
                    href={`upi://pay?pa=${encodeURIComponent(config.upiId || "8508730390-1@nyes")}&pn=${encodeURIComponent(config.upiPayeeName || "MAGESHWARAN B")}&am=${config.entryFee || 150}&cu=INR&tn=${encodeURIComponent(`Codathon 2K26 - ${teamName.trim() || 'Team'}`)}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '10px',
                      width: '100%',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      border: '1.5px solid #34d399',
                      borderRadius: '10px',
                      padding: '12px 18px',
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: 800,
                      textDecoration: 'none',
                      boxShadow: '0 4px 18px rgba(16, 185, 129, 0.35)',
                      fontFamily: 'Cinzel, serif',
                      letterSpacing: '0.5px',
                    }}
                  >
                    <span>⚡ Pay ₹{config.entryFee || 150} via Google Pay / UPI App</span>
                  </a>
                  <div style={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center', marginTop: '6px' }}>
                    Tap above on mobile to open Google Pay, PhonePe, Paytm, or BHIM directly
                  </div>
                </div>

                <div style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.25)', borderRadius: '8px', padding: '12px 14px', marginTop: '8px' }}>
                  <p style={{ fontSize: '12.5px', color: '#e2e8f0', lineHeight: 1.6, margin: 0 }} suppressHydrationWarning>
                    1. Tap the green button on your phone or scan the QR code.<br />
                    2. Complete the payment in your UPI app.<br />
                    3. Copy the <strong>12-digit UPI Reference / UTR Number</strong> from your payment receipt and paste it below.
                  </p>
                </div>
              </div>
            </div>

            {/* Transaction ID & Custom Team Passcode */}
            <div style={{ marginBottom: '20px' }}>
              <div>
                <label style={labelStyle}>UPI Transaction ID / UTR Number *</label>
                <input type="text" required placeholder="e.g. 429810293847" value={transactionId}
                  onChange={e => setTransactionId(e.target.value)}
                  style={{ ...inputStyle, fontFamily: 'monospace' }} />
              </div>
            </div>

            {/* Payment Screenshot → Cloudinary */}
            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyle}>Payment Screenshot *</label>
              <div style={{ background: 'rgba(0,0,0,0.4)', border: '2px dashed rgba(212,175,55,0.4)', borderRadius: '12px', padding: '24px', textAlign: 'center', position: 'relative' }}>
                <input
                  type="file" accept="image/*" onChange={handleFileSelect}
                  style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }}
                />
                {uploadingImg ? (
                  <div style={{ color: '#ffd700', fontSize: '14px' }}>☁️ Uploading to cloud…</div>
                ) : paymentProofUrl ? (
                  <div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={paymentProofUrl} alt="Payment proof" style={{ maxHeight: '140px', borderRadius: '8px', border: '2px solid #4ade80', marginBottom: '8px' }} />
                    <div style={{ color: '#4ade80', fontSize: '13px', fontWeight: 700 }}>✓ Screenshot uploaded successfully</div>
                    {paymentProofUrl.startsWith('https://res.cloudinary') && (
                      <div style={{ color: '#64748b', fontSize: '11px', marginTop: '4px' }}>Stored securely on Cloudinary</div>
                    )}
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>📸</div>
                    <div style={{ color: '#94a3b8', fontSize: '14px' }}>Click or drag to upload payment screenshot</div>
                    <div style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>JPG, PNG, WEBP — max 10MB</div>
                  </div>
                )}
              </div>
            </div>

            {/* Privacy Note */}
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '12px', color: '#94a3b8', lineHeight: 1.6 }}>
              🛡️ <strong style={{ color: '#cbd5e1' }}>Privacy Notice:</strong> We collect only necessary details (student names, department, college, email, phone, and payment transaction reference) exclusively for event accreditation, score tracking, and certificate issuance by the Department of Computer Application, ANJAC. We never share or sell participant data.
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
                I agree to the Codathon 2K26 Code of Conduct and confirm that all details provided are accurate and the UPI transaction reference is genuine.
              </span>
            </label>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" onClick={() => { setStep(2); setErrorMsg(''); }}
                style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', color: '#cbd5e1', cursor: 'pointer', fontSize: '14px', fontFamily: 'Cinzel, serif' }}>
                ← Back
              </button>
              <button type="submit" disabled={submitting || uploadingImg} className="btn-hogwarts-primary"
                style={{ flex: 2, padding: '13px 20px', fontSize: '15px', opacity: submitting || uploadingImg ? 0.7 : 1 }}>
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

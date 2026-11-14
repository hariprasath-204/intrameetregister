'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  DownloadIcon,
  SearchIcon,
  ShieldIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  CopyIcon
} from '../../components/Icons';
import { getRegistrationById, getRegistrations, subscribeToStore } from '../../lib/store';
import { Registration } from '../../types';
import { downloadPassPdf } from '../../lib/pdf-download';
import { db } from '../../lib/firebase';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';

function TicketContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [lookupInput, setLookupInput] = useState(initialId);
  const [ticket, setTicket] = useState<Registration | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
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
      await downloadPassPdf('ticket-pass-card', `Codathon-Pass-${regId}`);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const fetchTicket = async (queryTerm: string) => {
    const term = queryTerm.trim();
    if (!term) return;
    setLoading(true);
    setSearched(true);

    // 1. Try local cache first
    const localFound = getRegistrationById(term);
    if (localFound) {
      setTicket(localFound);
      setLoading(false);
      return;
    }

    // 2. Fetch directly from Firestore
    try {
      if (db) {
        // Try by Doc ID directly
        const cleanId = term.toUpperCase();
        const docSnap = await getDoc(doc(db, 'registrations', cleanId));
        if (docSnap.exists()) {
          setTicket(docSnap.data() as Registration);
          setLoading(false);
          return;
        }

        // Try by email lookup
        const qEmail = query(collection(db, 'registrations'), where('leaderEmail', '==', term.toLowerCase()));
        const emailSnap = await getDocs(qEmail);
        if (!emailSnap.empty) {
          setTicket(emailSnap.docs[0].data() as Registration);
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn('Firestore ticket lookup note:', err);
    }

    setTicket(null);
    setLoading(false);
  };

  useEffect(() => {
    if (initialId) {
      fetchTicket(initialId);
    }
  }, [initialId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    fetchTicket(lookupInput);
  };

  return (
    <div style={{ maxWidth: '880px', margin: '40px auto', padding: '0 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '42px', marginBottom: '8px' }}>🎟</div>
        <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '34px', fontWeight: 900 }}>
          Registration Status &amp; PDF Pass
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '6px' }}>
          Search with your Registration ID (e.g. HOG-2026-XXXX) or Member Email to view team details and download your official PDF pass.
        </p>
      </div>

      {/* Lookup Bar */}
      <form onSubmit={handleSearch} className="magic-card" style={{ padding: '20px 24px', marginBottom: '32px', display: 'flex', gap: '12px' }}>
        <input
          type="text"
          placeholder="Enter Registration ID or Email address..."
          value={lookupInput}
          onChange={(e) => setLookupInput(e.target.value)}
          style={{
            flex: 1,
            background: 'rgba(0, 0, 0, 0.4)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderRadius: '8px',
            padding: '10px 14px',
            color: '#fff',
            fontSize: '14px',
          }}
        />
        <button type="submit" className="btn-hogwarts-primary" style={{ padding: '10px 24px', fontSize: '13px' }}>
          <SearchIcon size={16} />
          <span>Find Pass</span>
        </button>
      </form>

      {/* Ticket Result */}
      {ticket && (
        <div>
          <div id="ticket-pass-card" className="parchment-scroll" style={{ padding: '36px 32px', marginBottom: '24px' }}>
            {/* Header */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #8c6d3b', paddingBottom: '20px', marginBottom: '24px', gap: '14px' }}>
              <div>
                <div className="font-cinzel" style={{ fontSize: '11px', fontWeight: 700, color: '#8c6d3b', letterSpacing: '2px' }}>
                  DEPT. OF COMPUTER APPLICATIONS • ANJAC
                </div>
                <h2 className="font-cinzel" style={{ fontSize: '24px', fontWeight: 900, color: '#2b1f14', marginTop: '4px' }}>
                  CODATHON 2K26 REGISTRATION PASS
                </h2>
                <div style={{ fontSize: '13px', color: '#5c4826' }}>
                  Ayya Nadar Janaki Ammal College • Codathon 2K26
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700, letterSpacing: '1px' }}>REGISTRATION ID</div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                    <span className="font-cinzel" style={{ fontSize: '19px', fontWeight: 900, color: '#8b0000', letterSpacing: '1px' }}>
                      {ticket.id}
                    </span>
                    {ticket.lotNumber && (
                      <span
                        style={{
                          background: 'rgba(139, 0, 0, 0.1)',
                          border: '1.5px solid #8b0000',
                          color: '#8b0000',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontFamily: 'monospace',
                          fontWeight: 900,
                          fontSize: '15px',
                        }}
                      >
                        LOT #{ticket.lotNumber}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopyPassId(ticket.id)}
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

            {/* Team Details Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700 }}>TEAM NAME</div>
                <div className="font-cinzel" style={{ fontSize: '18px', fontWeight: 800, color: '#2b1f14' }}>
                  {ticket.teamName}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700 }}>TEAM LEADER</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#2b1f14' }}>
                  {ticket.leaderName}
                </div>
                <div style={{ fontSize: '12px', color: '#5c4826' }}>{ticket.leaderEmail}</div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700 }}>COLLEGE / ACADEMY</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#2b1f14' }}>
                  {ticket.college}
                </div>
              </div>
            </div>

            {/* Members List */}
            {ticket.members && ticket.members.length > 0 && (
              <div style={{ borderTop: '1px dashed #8c6d3b', paddingTop: '14px', marginBottom: '20px' }}>
                <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700, marginBottom: '8px' }}>
                  REGISTERED TEAM PARTICIPANTS ({ticket.members.length}):
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                  {ticket.members.map((m, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: 'rgba(140, 109, 59, 0.12)',
                        border: '1px solid rgba(140, 109, 59, 0.25)',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        fontSize: '12.5px',
                        color: '#2b1f14',
                      }}
                    >
                      <div style={{ fontWeight: 800 }}>✦ {m.name}</div>
                      {m.rollNo && <div style={{ fontSize: '11px', color: '#5c4826' }}>Roll No: {m.rollNo}</div>}
                      {m.phone && <div style={{ fontSize: '11px', color: '#5c4826' }}>Phone: {m.phone}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer with status & QR */}
            <div
              style={{
                borderTop: '2px solid #8c6d3b',
                paddingTop: '20px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
              }}
            >
              <div>
                {ticket.paymentStatus === 'verified' ? (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#dcfce7', border: '1px solid #16a34a', padding: '6px 14px', borderRadius: '6px' }}>
                    <CheckCircleIcon size={16} style={{ color: '#16a34a' }} />
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#166534' }}>
                      REGISTRATION &amp; PAYMENT VERIFIED (₹{ticket.paymentAmount})
                    </span>
                  </div>
                ) : ticket.paymentStatus === 'rejected' ? (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fee2e2', border: '1px solid #dc2626', padding: '6px 14px', borderRadius: '6px' }}>
                    <XCircleIcon size={16} style={{ color: '#dc2626' }} />
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#991b1b' }}>
                      PAYMENT REJECTED: {ticket.notes || 'Please contact Admin'}
                    </span>
                  </div>
                ) : (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fef3c7', border: '1px solid #d97706', padding: '6px 14px', borderRadius: '6px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#92400e', letterSpacing: '0.5px' }}>
                      ⏳ PAYMENT PENDING APPROVAL (₹{ticket.paymentAmount})
                    </span>
                  </div>
                )}

                <div style={{ fontSize: '11px', color: '#78350f', marginTop: '6px' }}>
                  Transaction UTR: <code style={{ fontWeight: 'bold' }}>{ticket.transactionId}</code>
                </div>
              </div>

              {/* QR verification code */}
              <div style={{ textAlign: 'center' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=HOGWARTS-VERIFY-${ticket.id}`}
                  alt="Ticket QR Code"
                  width={80}
                  height={80}
                  style={{ border: '2px solid #8c6d3b', borderRadius: '4px' }}
                />
                <div style={{ fontSize: '9px', color: '#8c6d3b', marginTop: '2px', fontWeight: 600 }}>
                  SCAN AT ENTRANCE
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
            <button
              onClick={() => handleDownloadPdf(ticket.id)}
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
            <Link href="/rounds" className="btn-hogwarts-secondary" style={{ fontSize: '14px', padding: '12px 24px' }}>
              View Event Rounds
            </Link>
          </div>
        </div>
      )}

      {searched && !ticket && (
        <div className="magic-card" style={{ padding: '36px', textAlign: 'center' }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔍</div>
          <h3 className="font-cinzel" style={{ color: '#f87171', fontSize: '18px', fontWeight: 700 }}>
            No Hogwarts Pass Found
          </h3>
          <p style={{ color: '#9ca3af', fontSize: '13px', marginTop: '6px' }}>
            We could not find any team registered with the ID or email &ldquo;{lookupInput}&rdquo;. Please verify your spelling or enrol your team now!
          </p>
          <Link href="/register" className="btn-hogwarts-primary" style={{ marginTop: '16px', display: 'inline-flex' }}>
            Enrol Team Now
          </Link>
        </div>
      )}
    </div>
  );
}

export default function TicketPage() {
  return (
    <Suspense
      fallback={
        <div style={{ textAlign: 'center', padding: '80px 20px', color: '#ffd700' }} className="font-cinzel">
          ⚡ Summoning Hogwarts Pass...
        </div>
      }
    >
      <TicketContent />
    </Suspense>
  );
}


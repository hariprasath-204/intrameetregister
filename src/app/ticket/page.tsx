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
  ClockIcon
} from '../../components/Icons';
import { HogwartsCrest, HouseCrestBadge } from '../../components/HPCrests';
import { getRegistrationById, getRegistrations, subscribeToStore } from '../../lib/store';
import { Registration } from '../../types';

function TicketContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [lookupInput, setLookupInput] = useState(initialId);
  const [ticket, setTicket] = useState<Registration | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (initialId) {
      const found = getRegistrationById(initialId);
      if (found) setTicket(found);
      setSearched(true);
    }
  }, [initialId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    const found = getRegistrationById(lookupInput.trim());
    setTicket(found || null);
    setSearched(true);
  };

  return (
    <div style={{ maxWidth: '820px', margin: '40px auto', padding: '0 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '42px', marginBottom: '8px' }}>🎟</div>
        <h1 className="font-cinzel gold-gradient-text" style={{ fontSize: '34px', fontWeight: 900 }}>
          Hogwarts Express Pass Retrieval
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '6px' }}>
          Enter your Registration ID (e.g. HOG-2026-7A1B) or Leader Email to view and print your official pass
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
          <div className="parchment-scroll" style={{ padding: '36px 32px', marginBottom: '24px' }}>
            {/* Header */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #8c6d3b', paddingBottom: '20px', marginBottom: '24px' }}>
              <div>
                <div className="font-cinzel" style={{ fontSize: '11px', fontWeight: 700, color: '#8c6d3b', letterSpacing: '2px' }}>
                  MINISTRY OF MAGIC • DEPARTMENT OF COMPILATION
                </div>
                <h2 className="font-cinzel" style={{ fontSize: '24px', fontWeight: 900, color: '#2b1f14', marginTop: '4px' }}>
                  HOGWARTS EXPRESS PASS
                </h2>
                <div style={{ fontSize: '13px', color: '#5c4826' }}>
                  Platform 9¾ • Triwizard Codathon 2026
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '10px' }}>
                <HogwartsCrest size={48} />
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 600 }}>REGISTRATION ID</div>
                  <div className="font-cinzel" style={{ fontSize: '18px', fontWeight: 900, color: '#8b0000' }}>
                    {ticket.id}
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
                <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700, marginBottom: '4px' }}>ASSIGNED HOUSE</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <HouseCrestBadge house={ticket.house} size={28} />
                  <span className="font-cinzel" style={{ fontSize: '16px', fontWeight: 800, color: '#8b0000' }}>
                    House {ticket.house}
                  </span>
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
                <div style={{ fontSize: '11px', color: '#8c6d3b', fontWeight: 700, marginBottom: '6px' }}>
                  COMPANION WIZARDS ({ticket.members.length}):
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {ticket.members.map((m, idx) => (
                    <span
                      key={idx}
                      style={{
                        background: 'rgba(140, 109, 59, 0.15)',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        color: '#2b1f14',
                        fontWeight: 600,
                      }}
                    >
                      ✦ {m.name} ({m.college || ticket.college})
                    </span>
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
                      OFFICIALLY VERIFIED BY DUMBLEDORE (₹{ticket.paymentAmount})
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
                    <ClockIcon size={16} style={{ color: '#d97706' }} />
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#92400e' }}>
                      PAYMENT PENDING APPROVAL (₹{ticket.paymentAmount})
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

          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
            <button
              onClick={() => window.print()}
              className="btn-hogwarts-primary"
              style={{ fontSize: '14px', padding: '12px 28px' }}
            >
              <DownloadIcon size={16} /> Print Official Pass
            </button>
            <Link href="/rounds" className="btn-hogwarts-secondary" style={{ fontSize: '14px', padding: '12px 24px' }}>
              Go to Trials Portal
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


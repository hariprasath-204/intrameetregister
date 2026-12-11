import { NextResponse } from 'next/server';
import { restGetCollection, restSetDoc, restGetDoc } from '../../../lib/firestore-rest';
import { sendRegistrationReceivedEmail } from '../../../lib/email';
import { INITIAL_EVENT_CONFIG } from '../../../lib/initialData';

// In-memory rate limiting map for basic abuse prevention
const rateLimitMap = new Map<string, { count: number; firstRequest: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record) {
    rateLimitMap.set(ip, { count: 1, firstRequest: now });
    return false;
  }
  if (now - record.firstRequest > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, firstRequest: now });
    return false;
  }
  record.count += 1;
  return record.count > MAX_REQUESTS_PER_WINDOW;
}

// Basic string sanitizer to prevent injection
function sanitize(str: unknown): string {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/[<>]/g, '');
}

function extractDepartment(doc: Record<string, unknown>): string {
  if (typeof doc.department === 'string' && doc.department.trim()) {
    return doc.department.trim();
  }
  const collegeStr = typeof doc.college === 'string' ? doc.college : '';
  const parts = collegeStr.split(/\s+—\s+/);
  return parts.length >= 2 ? parts.slice(1).join(' — ').trim() : '';
}

function extractTeamRolls(doc: Record<string, unknown>): Set<string> {
  const rolls = new Set<string>();
  const notesStr = typeof doc.notes === 'string' ? doc.notes : '';
  const leaderRoll =
    (typeof doc.leaderRollNo === 'string' && doc.leaderRollNo) ||
    (typeof doc.loginPassword === 'string' && doc.loginPassword) ||
    notesStr.match(/Leader Roll:\s*([^\s|]+)/i)?.[1] ||
    '';
  if (leaderRoll.trim()) {
    rolls.add(leaderRoll.trim().toUpperCase());
  }
  if (Array.isArray(doc.members)) {
    for (const comp of doc.members as any[]) {
      const compRoll =
        (typeof comp?.rollNo === 'string' && comp.rollNo) ||
        (typeof comp?.college === 'string' ? comp.college.match(/\(([^)]+)\)\s*$/)?.[1] : '') ||
        '';
      if (compRoll.trim()) {
        rolls.add(compRoll.trim().toUpperCase());
      }
    }
  }
  return rolls;
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown-client';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many registration requests. Please wait a moment before trying again.' },
        { status: 429 }
      );
    }

    // ─── 0. Verify if Registrations are Open ──────────────────────────
    try {
      const configDoc = await restGetDoc('events', 'config');
      const isRegistrationOpen = configDoc ? (configDoc.registrationOpen ?? true) : INITIAL_EVENT_CONFIG.registrationOpen;
      if (!isRegistrationOpen) {
        return NextResponse.json(
          { error: 'Registrations are currently CLOSED by the admin. New enrolments cannot be submitted.' },
          { status: 403 }
        );
      }
    } catch (cfgErr) {
      console.warn('Note checking remote registrationOpen:', cfgErr);
    }

    const body = await req.json();
    const {
      teamName,
      college,
      department,
      members,
      leaderIndex,
      transactionId,
      paymentProofUrl,
      preferredPassword,
    } = body;

    // ─── 1. Basic Server-Side Validations ─────────────────────────────
    const cleanTeamName = sanitize(teamName);
    const cleanCollege = sanitize(college);
    const cleanDepartment = sanitize(department);
    const cleanTransactionId = sanitize(transactionId);

    if (!cleanCollege || cleanCollege.length < 3) {
      return NextResponse.json({ error: 'Please enter a valid College name.' }, { status: 400 });
    }
    if (!cleanDepartment) {
      return NextResponse.json({ error: 'Department name is required.' }, { status: 400 });
    }

    // ─── 2. Strictly Exactly 2 Members Validation ─────────────────────
    if (!Array.isArray(members) || members.length !== 2) {
      return NextResponse.json(
        { error: 'A team must consist of strictly 2 members (no more, no less).' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{10}$/;

    const sanitizedMembers: Array<{
      name: string;
      rollNo: string;
      email: string;
      phone: string;
      year?: string;
    }> = [];

    const seenEmails = new Set<string>();
    const seenPhones = new Set<string>();
    const seenRollNos = new Set<string>();

    for (let i = 0; i < 2; i++) {
      const m = members[i];
      const name = sanitize(m?.name);
      const rollNo = sanitize(m?.rollNo).toUpperCase();
      const email = sanitize(m?.email).toLowerCase();
      const rawPhone = typeof m?.phone === 'string' ? m.phone.replace(/\D/g, '') : '';
      const year = sanitize(m?.year || 'UG / PG');

      if (!name || name.length < 3) {
        return NextResponse.json({ error: `Member ${i + 1} name must be at least 3 characters long.` }, { status: 400 });
      }
      if (!rollNo || rollNo.length < 2) {
        return NextResponse.json({ error: `Member ${i + 1} Roll No / Student ID is required.` }, { status: 400 });
      }
      if (!emailRegex.test(email)) {
        return NextResponse.json({ error: `Member ${i + 1} has an invalid email address.` }, { status: 400 });
      }
      if (!phoneRegex.test(rawPhone)) {
        return NextResponse.json({ error: `Member ${i + 1} phone number must be exactly 10 digits.` }, { status: 400 });
      }

      // Check intra-team duplicates
      if (seenEmails.has(email)) {
        return NextResponse.json({ error: `Duplicate email (${email}) detected within your team.` }, { status: 400 });
      }
      if (seenPhones.has(rawPhone)) {
        return NextResponse.json({ error: `Duplicate phone number (${rawPhone}) detected within your team.` }, { status: 400 });
      }
      if (seenRollNos.has(rollNo)) {
        return NextResponse.json({ error: `Duplicate Roll No (${rollNo}) detected within your team.` }, { status: 400 });
      }

      seenEmails.add(email);
      seenPhones.add(rawPhone);
      seenRollNos.add(rollNo);

      sanitizedMembers.push({ name, rollNo, email, phone: rawPhone, year });
    }

    const leaderIdx = typeof leaderIndex === 'number' && leaderIndex >= 0 && leaderIndex < 2 ? leaderIndex : 0;
    const leader = sanitizedMembers[leaderIdx];
    const companionMembers = sanitizedMembers
      .filter((_, idx) => idx !== leaderIdx)
      .map(m => ({
        name: m.name,
        rollNo: m.rollNo,
        email: m.email,
        phone: m.phone,
        college: `${cleanCollege} — ${cleanDepartment} (${m.rollNo})`,
      }));

    // ─── 3. Query Existing Registrations for Duplicate Check (No Cap Limit) ─
    let currentCount = 0;
    let maxSeq = 0;
    let duplicateError: string | null = null;

    try {
      const existing = await restGetCollection('registrations');
      currentCount = existing.length;

      // Check duplicate roll numbers (same department), emails, and phones across existing teams
      const cleanDeptLower = cleanDepartment.toLowerCase();
      for (const d of existing) {
        const match = typeof d.id === 'string' ? /^COD26-T(\d+)$/i.exec(d.id.trim()) : null;
        if (match) {
          const n = parseInt(match[1], 10);
          if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
        }

        const isInactive = d.isBlocked === true || d.paymentStatus === 'blocked' || d.paymentStatus === 'rejected';
        if (!isInactive) {
          const existingDept = extractDepartment(d).toLowerCase();
          if (existingDept && existingDept === cleanDeptLower) {
            const existingRolls = extractTeamRolls(d);
            for (const roll of seenRollNos) {
              if (existingRolls.has(roll)) {
                duplicateError = `Already Roll No registered: ${roll} is already registered in ${cleanDepartment}.`;
                break;
              }
            }
          }
        }

        if (seenEmails.has((d.leaderEmail as string)?.toLowerCase())) {
          duplicateError = `The email ${d.leaderEmail} is already registered with another team.`;
        }
        if (seenPhones.has(d.leaderPhone as string)) {
          duplicateError = `The phone number ${d.leaderPhone} is already registered with another team.`;
        }
        if (Array.isArray(d.members)) {
          (d.members as any[]).forEach((comp) => {
            if (seenEmails.has(comp?.email?.toLowerCase())) {
              duplicateError = `Member email ${comp.email} is already registered with another team.`;
            }
            if (seenPhones.has(comp?.phone)) {
              duplicateError = `Member phone ${comp.phone} is already registered with another team.`;
            }
          });
        }
      }
    } catch (dbErr) {
      console.warn('Firestore capacity/duplicate lookup failed, proceeding:', dbErr);
    }

    if (duplicateError) {
      return NextResponse.json({ error: duplicateError }, { status: 409 });
    }

    // ─── 4. Generate Official Unique Team ID (COD26-T01 format) ────────
    const nextSeq = Math.max(currentCount, maxSeq) + 1;
    const teamId = `COD26-T${nextSeq.toString().padStart(2, '0')}`;

    const newRegistrationData = {
      id: teamId,
      teamName: cleanTeamName || teamId,
      leaderName: leader.name,
      leaderEmail: leader.email,
      leaderPhone: leader.phone,
      leaderRollNo: leader.rollNo,
      department: cleanDepartment,
      college: `${cleanCollege} — ${cleanDepartment}`,
      teamSize: 2,
      members: companionMembers,
      paymentStatus: 'verified',
      paymentAmount: 0,
      transactionId: cleanTransactionId || 'FREE-ENTRY',
      paymentProofUrl: paymentProofUrl ? sanitize(paymentProofUrl) : '',
      loginId: teamId,
      loginPassword: leader.rollNo,
      preferredPassword: preferredPassword ? sanitize(preferredPassword) : '',
      registeredAt: new Date().toISOString(),
      qualifiedRound: 1,
      totalPoints: 0,
      isCheckedIn: false,
      notes: `Leader Roll: ${leader.rollNo}`,
    };

    // Save to Firestore using REST API (zero credentials required, uses public API key)
    try {
      const firestoreData = Object.fromEntries(
        Object.entries(newRegistrationData).filter(([_, v]) => v !== undefined)
      );
      await restSetDoc('registrations', teamId, firestoreData);
      console.log('Firestore registration saved successfully via REST:', teamId);
    } catch (err: any) {
      console.error('Firestore registration save error:', err);
      return NextResponse.json(
        { error: 'Registration data could not be saved to Firestore. Please try again.' },
        { status: 500 }
      );
    }

    // Send registration email directly via nodemailer
    try {
      await sendRegistrationReceivedEmail({
        registrationId: teamId,
        college: cleanCollege,
        department: cleanDepartment,
        members: sanitizedMembers,
        leaderName: leader.name,
        leaderRollNo: leader.rollNo,
        transactionId: cleanTransactionId || 'FREE-ENTRY',
        amount: 0,
      });
    } catch (emailErr) {
      console.warn('Direct email dispatch note:', emailErr);
    }

    return NextResponse.json({
      success: true,
      team: newRegistrationData,
      message: 'Registration sealed successfully!',
    });
  } catch (error: any) {
    console.error('Registration API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error processing registration.' },
      { status: 500 }
    );
  }
}


import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../lib/firebase-admin';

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

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown-client';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many registration requests. Please wait a moment before trying again.' },
        { status: 429 }
      );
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
    let cleanTeamName = sanitize(teamName);
    const cleanCollege = sanitize(college);
    const cleanDepartment = sanitize(department);
    const cleanTransactionId = sanitize(transactionId);

    if (!cleanTeamName) {
      cleanTeamName = 'Participant Team';
    }
    if (!cleanCollege || cleanCollege.length < 3) {
      return NextResponse.json({ error: 'Please enter a valid College name.' }, { status: 400 });
    }
    if (!cleanDepartment) {
      return NextResponse.json({ error: 'Department name is required.' }, { status: 400 });
    }
    if (!cleanTransactionId) {
      return NextResponse.json({ error: 'UPI Transaction / UTR reference ID is required.' }, { status: 400 });
    }

    // ─── 2. Strictly Exactly 3 Members Validation ─────────────────────
    if (!Array.isArray(members) || members.length !== 3) {
      return NextResponse.json(
        { error: 'A team must consist of strictly 3 members (no more, no less).' },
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

    for (let i = 0; i < 3; i++) {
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

    const leaderIdx = typeof leaderIndex === 'number' && leaderIndex >= 0 && leaderIndex < 3 ? leaderIndex : 0;
    const leader = sanitizedMembers[leaderIdx];
    const companionMembers = sanitizedMembers
      .filter((_, idx) => idx !== leaderIdx)
      .map(m => ({
        name: m.name,
        email: m.email,
        phone: m.phone,
        college: `${cleanCollege} — ${cleanDepartment} (${m.rollNo})`,
      }));

    // ─── 3. Query Existing Registrations for 200 Cap & Duplicate Check ─
    let currentCount = 0;
    let duplicateError: string | null = null;

    try {
      const adminDb = getAdminDb();
      const regsRef = adminDb.collection('registrations');
      const querySnap = await regsRef.get();
      currentCount = querySnap.size;

      // Check if 200 capacity reached
      const MAX_TEAMS = 200;
      if (currentCount >= MAX_TEAMS) {
        return NextResponse.json(
          {
            error: 'REGISTRATIONS_FULL',
            message: 'Registrations are now full (maximum 200 teams reached). You may submit details to join the waitlist.',
            isWaitlistEligible: true,
          },
          { status: 423 }
        );
      }

      // Check duplicate team name, emails, phones across existing teams
      const cleanLowerTeamName = cleanTeamName.toLowerCase();
      querySnap.forEach(docSnap => {
        const d = docSnap.data();
        if (d.teamName && d.teamName.trim().toLowerCase() === cleanLowerTeamName) {
          duplicateError = `A team named "${cleanTeamName}" is already registered. Please choose a different team name.`;
        }
        // Check leader email/phone
        if (seenEmails.has(d.leaderEmail?.toLowerCase())) {
          duplicateError = `The email ${d.leaderEmail} is already registered with another team.`;
        }
        if (seenPhones.has(d.leaderPhone)) {
          duplicateError = `The phone number ${d.leaderPhone} is already registered with another team.`;
        }
        // Check companion members
        if (Array.isArray(d.members)) {
          d.members.forEach((comp: any) => {
            if (seenEmails.has(comp?.email?.toLowerCase())) {
              duplicateError = `Member email ${comp.email} is already registered with another team.`;
            }
            if (seenPhones.has(comp?.phone)) {
              duplicateError = `Member phone ${comp.phone} is already registered with another team.`;
            }
          });
        }
      });
    } catch (dbErr) {
      console.warn('Firestore capacity/duplicate lookup failed, proceeding:', dbErr);
    }

    if (duplicateError) {
      return NextResponse.json({ error: duplicateError }, { status: 409 });
    }

    // ─── 4. Generate Official Unique Registration ID ──────────────────
    // Format: CDT-001 to CDT-200 or HOG-2026-XXXX
    const nextNum = (currentCount + 1).toString().padStart(3, '0');
    const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase();
    const teamId = `CDT-${nextNum}-${randomChars}`;

    const newRegistrationData = {
      id: teamId,
      teamName: cleanTeamName,
      leaderName: leader.name,
      leaderEmail: leader.email,
      leaderPhone: leader.phone,
      college: `${cleanCollege} — ${cleanDepartment}`,
      teamSize: 3,
      members: companionMembers,
      paymentStatus: 'pending',
      paymentAmount: 600,
      transactionId: cleanTransactionId,
      paymentProofUrl: paymentProofUrl ? sanitize(paymentProofUrl) : '',
      preferredPassword: preferredPassword ? sanitize(preferredPassword) : '',
      registeredAt: new Date().toISOString(),
      qualifiedRound: 1,
      totalPoints: 0,
      isCheckedIn: false,
      notes: `Leader Roll: ${leader.rollNo} | Preferred Password: ${preferredPassword ? sanitize(preferredPassword) : 'auto'}`,
    };

    // Save to Firestore using Admin SDK (reliable server-side writes)
    try {
      const adminDb = getAdminDb();
      const firestoreData = Object.fromEntries(
        Object.entries(newRegistrationData).filter(([_, v]) => v !== undefined)
      );
      await adminDb.collection('registrations').doc(teamId).set(firestoreData);
      console.log('Firestore registration saved successfully:', teamId);
    } catch (err: any) {
      console.error('Firestore registration save error:', err);
      // Return error so user knows registration failed instead of silent failure
      return NextResponse.json(
        { error: 'Registration data could not be saved. Please try again.' },
        { status: 500 }
      );
    }

    // Trigger Harry Potter acceptance email to all 3 registered members asynchronously
    try {
      const emailEndpoint = new URL('/api/send-registration-email', req.url).toString();
      fetch(emailEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationId: teamId,
          college: cleanCollege,
          department: cleanDepartment,
          members: sanitizedMembers,
          transactionId: cleanTransactionId,
          amount: 600,
          paymentStatus: 'pending',
        }),
      }).catch((emailErr) => console.warn('Background email trigger note:', emailErr));
    } catch {
      // Best-effort non-blocking email trigger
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


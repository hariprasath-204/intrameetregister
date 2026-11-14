import { NextResponse } from 'next/server';
import { restGetDoc, restSetDoc, restGetCollection } from '../../../../lib/firestore-rest';

// Helper: Generate an unbiased random 3-digit number (100 to 999) that is not in usedLots
function generateUniqueRandomLot(usedLots: Set<string>): string {
  // Candidate pool: all numbers 100 to 999 (900 possible 3-digit lots)
  const available: string[] = [];
  for (let i = 100; i <= 999; i++) {
    const lotStr = String(i);
    if (!usedLots.has(lotStr)) {
      available.push(lotStr);
    }
  }

  if (available.length === 0) {
    // Fallback: 001 - 099 if 100-999 is exhausted
    for (let i = 1; i <= 99; i++) {
      const lotStr = String(i).padStart(3, '0');
      if (!usedLots.has(lotStr)) {
        available.push(lotStr);
      }
    }
  }

  if (available.length === 0) {
    throw new Error('All 3-digit lot numbers have been exhausted!');
  }

  const randomIndex = Math.floor(Math.random() * available.length);
  return available[randomIndex];
}

export async function POST(req: Request) {
  try {
    const { teamId, action, officerId, officerName, method } = await req.json();

    if (!teamId || !action || !officerId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const cleanOfficerId = officerId.trim().toUpperCase();

    // 1. Verify officer status (unless master admin override)
    let officer: any = null;
    if (cleanOfficerId === 'ADMIN') {
      officer = { id: 'ADMIN', name: officerName || 'Admin' };
    } else {
      const doc: any = await restGetDoc('config', 'desk_officers');
      const currentOfficers: any[] = (doc && Array.isArray(doc.officers)) ? doc.officers : [];
      officer = currentOfficers.find((o) => o.id === cleanOfficerId);

      if (!officer || !officer.active) {
        return NextResponse.json({ error: 'Unauthorized or deactivated desk officer' }, { status: 403 });
      }
    }

    // Security rule: Only Admin is permitted to perform NOT_ARRIVED (undo)
    if (action === 'NOT_ARRIVED' && cleanOfficerId !== 'ADMIN') {
      return NextResponse.json(
        { error: 'SECURITY RESTRICTION: Desk volunteers cannot mark a team as NOT ARRIVED. Please request the Headmaster / Admin to undo this arrival.' },
        { status: 403 }
      );
    }

    // 2. Fetch team
    const team: any = await restGetDoc('registrations', teamId.trim());
    if (!team) {
      return NextResponse.json({ error: `Team ${teamId} not found` }, { status: 404 });
    }

    // Security check: Only verified teams can be checked in
    if (team.paymentStatus !== 'verified') {
      return NextResponse.json(
        { error: `CANNOT CHECK IN: Payment for ${team.teamName} is ${String(team.paymentStatus || 'PENDING').toUpperCase()} (Not Approved).` },
        { status: 400 }
      );
    }

    const isArrived = action === 'ARRIVED';
    const timestamp = new Date().toISOString();

    // 3. Automated Random Unique 3-Digit Lot Number Assignment on Arrival
    let assignedLot = team.lotNumber;

    if (isArrived && !assignedLot) {
      // Fetch all existing registrations to guarantee uniqueness (no duplicate lot numbers)
      const allRegs: any[] = await restGetCollection('registrations');
      const usedLots = new Set<string>();
      allRegs.forEach((r) => {
        if (r.lotNumber && typeof r.lotNumber === 'string') {
          usedLots.add(r.lotNumber.trim());
        }
      });

      // Pick a random unique 3-digit number
      assignedLot = generateUniqueRandomLot(usedLots);
    }

    // 4. Update team registration record in 'registrations'
    const updatedTeam = {
      ...team,
      isCheckedIn: isArrived,
      lotNumber: assignedLot || team.lotNumber || null,
      arrivedAt: isArrived ? timestamp : null,
      arrivedByOfficerId: isArrived ? officer.id : null,
      arrivedByOfficerName: isArrived ? officer.name : null,
    };

    await restSetDoc('registrations', String(team.id), updatedTeam);

    // 5. Record Immutable Audit Log under 'config/desk_audit_logs'
    const logId = `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const logEntry = {
      id: logId,
      teamId: team.id,
      teamName: team.teamName,
      action: isArrived ? 'ARRIVED' : 'NOT_ARRIVED',
      officerId: officer.id,
      officerName: officer.name || officerName || 'Desk Volunteer',
      timestamp,
      method: method || 'EMAIL_LOOKUP',
      lotAssigned: assignedLot || null,
    };

    const logsDoc: any = await restGetDoc('config', 'desk_audit_logs');
    const existingLogs: any[] = (logsDoc && Array.isArray(logsDoc.logs)) ? logsDoc.logs : [];
    const updatedLogs = [logEntry, ...existingLogs].slice(0, 500); // retain last 500 actions

    await restSetDoc('config', 'desk_audit_logs', { logs: updatedLogs });

    return NextResponse.json({
      success: true,
      team: updatedTeam,
      lotNumber: assignedLot,
      log: logEntry,
    });
  } catch (err: any) {
    console.error('Desk verification error:', err);
    return NextResponse.json({ error: err.message || 'Verification update failed' }, { status: 500 });
  }
}

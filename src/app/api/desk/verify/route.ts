import { NextResponse } from 'next/server';
import { restGetDoc, restSetDoc } from '../../../../lib/firestore-rest';

export async function POST(req: Request) {
  try {
    const { teamId, action, officerId, officerName, method } = await req.json();

    if (!teamId || !action || !officerId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    // 1. Verify officer status
    const officer = await restGetDoc('desk_officers', officerId.trim().toUpperCase());
    if (!officer || !officer.active) {
      return NextResponse.json({ error: 'Unauthorized or deactivated desk officer' }, { status: 403 });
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

    // 3. Update team registration record
    const updatedTeam = {
      ...team,
      isCheckedIn: isArrived,
      arrivedAt: isArrived ? timestamp : null,
      arrivedByOfficerId: isArrived ? officer.id : null,
      arrivedByOfficerName: isArrived ? officer.name : null,
    };

    await restSetDoc('registrations', String(team.id), updatedTeam);

    // 4. Record Immutable Audit Log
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
    };

    await restSetDoc('desk_audit_logs', logId, logEntry);

    return NextResponse.json({
      success: true,
      team: updatedTeam,
      log: logEntry,
    });
  } catch (err: any) {
    console.error('Desk verification error:', err);
    return NextResponse.json({ error: err.message || 'Verification update failed' }, { status: 500 });
  }
}

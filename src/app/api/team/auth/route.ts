import { NextResponse } from 'next/server';
import { restGetCollection } from '../../../../lib/firestore-rest';

export async function POST(req: Request) {
  try {
    const { loginId, password } = await req.json();

    if (!loginId || !password) {
      return NextResponse.json({ error: 'Team ID and password are required.' }, { status: 400 });
    }

    const trimmedId = (loginId as string).trim().toLowerCase();
    const trimmedPw = (password as string).trim();

    // Fetch all registrations from Firestore
    const registrations: any[] = await restGetCollection('registrations');

    const team = registrations.find((r: any) => {
      // Match by loginId, leader email, or team document ID
      const matchId =
        (r.loginId && r.loginId.toLowerCase() === trimmedId) ||
        (r.leaderEmail && r.leaderEmail.toLowerCase() === trimmedId) ||
        (r.id && r.id.toLowerCase() === trimmedId);

      // Must have a password set (admin-approved) and match it
      const matchPw =
        r.loginPassword && r.loginPassword === trimmedPw;

      // Blocked / rejected teams cannot log in
      const isAllowed = !r.isBlocked && r.paymentStatus !== 'blocked';

      return matchId && matchPw && isAllowed;
    });

    if (!team) {
      return NextResponse.json(
        { error: 'Invalid credentials or your payment has not been approved yet. Contact the event coordinator.' },
        { status: 401 }
      );
    }

    // Return safe team data (strip sensitive fields)
    const safeTeam = {
      id: team.id,
      loginId: team.loginId,
      teamName: team.teamName,
      leaderName: team.leaderName,
      leaderEmail: team.leaderEmail,
      leaderPhone: team.leaderPhone,
      college: team.college,
      department: team.department,
      teamSize: team.teamSize,
      members: team.members || [],
      paymentStatus: team.paymentStatus,
      totalPoints: team.totalPoints || 0,
      qualifiedRound: team.qualifiedRound || 1,
    };

    return NextResponse.json({ success: true, team: safeTeam });
  } catch (err: any) {
    console.error('Team auth error:', err);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}

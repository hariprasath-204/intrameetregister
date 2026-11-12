import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '../../../../lib/firebase';
import { doc, updateDoc, deleteDoc, setDoc, getDocs, collection } from 'firebase/firestore';

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'codathon-2k27-hogwarts-secret-key-salt-9988';

function verifyAdminToken(authHeader: string | null): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  try {
    const raw = Buffer.from(authHeader.replace('Bearer ', ''), 'base64').toString('utf8');
    const { email, expiresAt, signature } = JSON.parse(raw);
    if (Date.now() > expiresAt) return false;
    const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(`${email}:${expiresAt}`).digest('hex');
    return signature === expectedSig;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!verifyAdminToken(authHeader)) {
      return NextResponse.json({ error: 'Unauthorized: Grand Council Access Required' }, { status: 401 });
    }

    const body = await req.json();
    const { action, teamId, payload } = body;

    if (!db) {
      return NextResponse.json({ error: 'Database uninitialized' }, { status: 500 });
    }

    // Record an audit log for all admin operations
    const logId = `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const auditRecord = {
      id: logId,
      action,
      teamId: teamId || 'ALL',
      details: payload || {},
      timestamp: new Date().toISOString(),
      performedBy: 'Headmaster Adjudicator',
    };

    if (action === 'UPDATE_STATUS') {
      const { status, notes } = payload;
      const ref = doc(db, 'registrations', teamId);
      await updateDoc(ref, {
        paymentStatus: status,
        isBlocked: status === 'blocked',
        notes: notes || undefined,
      });
      await setDoc(doc(db, 'admin_audit_logs', logId), auditRecord);
      return NextResponse.json({ success: true, message: `Team status set to ${status}` });
    }

    if (action === 'TOGGLE_CHECKIN') {
      const { isCheckedIn } = payload;
      const ref = doc(db, 'registrations', teamId);
      await updateDoc(ref, { isCheckedIn: Boolean(isCheckedIn) });
      await setDoc(doc(db, 'admin_audit_logs', logId), auditRecord);
      return NextResponse.json({ success: true, isCheckedIn: Boolean(isCheckedIn) });
    }

    if (action === 'DELETE_TEAM') {
      await deleteDoc(doc(db, 'registrations', teamId));
      await setDoc(doc(db, 'admin_audit_logs', logId), auditRecord);
      return NextResponse.json({ success: true, message: 'Team registration removed from database' });
    }

    if (action === 'SORT_ALL_HOUSES') {
      // Balanced automatic house sorting algorithm
      const houses = ['Gryffindor', 'Ravenclaw', 'Hufflepuff', 'Slytherin'] as const;
      const snap = await getDocs(collection(db, 'registrations'));
      let counter = 0;
      for (const d of snap.docs) {
        const assignedHouse = houses[counter % 4];
        await updateDoc(d.ref, { house: assignedHouse });
        counter++;
      }
      await setDoc(doc(db, 'admin_audit_logs', logId), {
        ...auditRecord,
        details: { totalTeamsSorted: counter },
      });
      return NextResponse.json({ success: true, count: counter, message: `Successfully sorted ${counter} teams into houses!` });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err: any) {
    console.error('Admin API error:', err);
    return NextResponse.json({ error: err.message || 'Operation failed' }, { status: 500 });
  }
}


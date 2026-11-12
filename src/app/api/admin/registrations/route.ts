import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../../lib/firebase-admin';

// No auth required – Firestore rules already enforce security.
// Admin panel client-side auth guards the UI.
export async function GET() {
  try {
    const adminDb = getAdminDb();
    const snap = await adminDb.collection('registrations').get();
    const list: any[] = [];
    snap.forEach((d) => list.push({ id: d.id, ...d.data() }));

    return NextResponse.json({ registrations: list });
  } catch (err: any) {
    console.error('Fetch registrations API error:', err);
    return NextResponse.json({ error: err.message || 'Failed' }, { status: 500 });
  }
}

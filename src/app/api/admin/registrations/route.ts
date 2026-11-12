import { NextResponse } from 'next/server';
import { db } from '../../../../lib/firebase';
import { getDocs, collection } from 'firebase/firestore';

// No auth required – Firestore rules already enforce security.
// Admin panel client-side auth guards the UI.
export async function GET() {
  try {
    if (!db) {
      return NextResponse.json({ registrations: [] });
    }

    const snap = await getDocs(collection(db, 'registrations'));
    const list: any[] = [];
    snap.forEach((d) => list.push({ id: d.id, ...d.data() }));

    return NextResponse.json({ registrations: list });
  } catch (err: any) {
    console.error('Fetch registrations API error:', err);
    return NextResponse.json({ error: err.message || 'Failed' }, { status: 500 });
  }
}

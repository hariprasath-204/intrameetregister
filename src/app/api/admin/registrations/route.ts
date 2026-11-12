import { NextResponse } from 'next/server';
import { restGetCollection } from '../../../../lib/firestore-rest';

// No auth required for GET – public read is permitted in firestore.rules
export async function GET() {
  try {
    const list = await restGetCollection('registrations');
    return NextResponse.json({ registrations: list });
  } catch (err: any) {
    console.error('Fetch registrations API error:', err);
    return NextResponse.json({ error: err.message || 'Failed' }, { status: 500 });
  }
}

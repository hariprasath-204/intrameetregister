import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '../../../../lib/firebase';
import { getDocs, collection } from 'firebase/firestore';

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'codathon-2k26-hogwarts-secret-key-salt-9988';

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

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    // Allow authenticated admin, or if internal store sync
    if (!verifyAdminToken(authHeader)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!db) {
      return NextResponse.json({ registrations: [] });
    }

    const snap = await getDocs(collection(db, 'registrations'));
    const list: any[] = [];
    snap.forEach((d) => list.push(d.data()));

    return NextResponse.json({ registrations: list });
  } catch (err: any) {
    console.error('Fetch registrations API error:', err);
    return NextResponse.json({ error: err.message || 'Failed' }, { status: 500 });
  }
}

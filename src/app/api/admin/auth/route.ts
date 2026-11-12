import { NextResponse } from 'next/server';
import crypto from 'crypto';

// The admin password is read from environment variable or falls back to server-only default
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'softtech.admin.st@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Password123hi!';
const JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'codathon-2k26-hogwarts-secret-key-salt-9988';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (cleanEmail === ADMIN_EMAIL.toLowerCase() && cleanPassword === ADMIN_PASSWORD) {
      // Create a time-limited signature token (valid for 8 hours)
      const expiresAt = Date.now() + 8 * 3600 * 1000;
      const payload = `${cleanEmail}:${expiresAt}`;
      const signature = crypto.createHmac('sha256', JWT_SECRET).update(payload).digest('hex');
      const token = Buffer.from(JSON.stringify({ email: cleanEmail, expiresAt, signature })).toString('base64');

      return NextResponse.json({
        success: true,
        token,
        message: 'Admin access granted by the Grand Council.',
      });
    }

    return NextResponse.json(
      { error: 'Invalid Grand Adjudicator credentials.' },
      { status: 401 }
    );
  } catch (err: any) {
    return NextResponse.json({ error: 'Server authentication failure' }, { status: 500 });
  }
}


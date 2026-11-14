import { NextResponse } from 'next/server';
import { restGetDoc } from '../../../../lib/firestore-rest';

export async function POST(req: Request) {
  try {
    const { officerId, password } = await req.json();

    if (!officerId || !password) {
      return NextResponse.json({ error: 'Officer ID and password are required' }, { status: 400 });
    }

    const cleanId = officerId.trim().toUpperCase();
    const cleanPw = password.trim();

    const doc: any = await restGetDoc('config', 'desk_officers');
    const officers: any[] = (doc && Array.isArray(doc.officers)) ? doc.officers : [];

    const officer = officers.find((o) => o.id === cleanId);

    if (!officer) {
      return NextResponse.json({ error: 'Invalid Desk Officer credentials' }, { status: 401 });
    }

    if (!officer.active) {
      return NextResponse.json({ error: 'This officer account has been deactivated by Admin.' }, { status: 403 });
    }

    if (officer.password !== cleanPw) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      officer: {
        id: officer.id,
        name: officer.name,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Authentication failed' }, { status: 500 });
  }
}

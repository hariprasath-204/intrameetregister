import { NextResponse } from 'next/server';
import { restGetDoc, restSetDoc } from '../../../lib/firestore-rest';
import { INITIAL_EVENT_CONFIG } from '../../../lib/initialData';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const doc = await restGetDoc('events', 'config');
    if (doc) {
      return NextResponse.json({ config: { ...INITIAL_EVENT_CONFIG, ...doc } });
    }
    return NextResponse.json({ config: INITIAL_EVENT_CONFIG });
  } catch (err: any) {
    return NextResponse.json({ config: INITIAL_EVENT_CONFIG, error: err.message });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid config payload' }, { status: 400 });
    }
    await restSetDoc('events', 'config', body);
    return NextResponse.json({ success: true, config: body });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update event config' }, { status: 500 });
  }
}


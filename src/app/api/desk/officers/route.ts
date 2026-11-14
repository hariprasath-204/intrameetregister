import { NextResponse } from 'next/server';
import { restGetCollection, restSetDoc } from '../../../../lib/firestore-rest';

export async function GET() {
  try {
    const officers = await restGetCollection('desk_officers');
    return NextResponse.json({ officers });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch officers' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, name, password, active } = body;

    if (!id || !name || !password) {
      return NextResponse.json({ error: 'Officer ID, name and password are required' }, { status: 400 });
    }

    const officerData = {
      id: id.trim().toUpperCase(),
      name: name.trim(),
      password: password.trim(),
      active: active !== undefined ? Boolean(active) : true,
      createdAt: new Date().toISOString(),
    };

    await restSetDoc('desk_officers', officerData.id, officerData);
    return NextResponse.json({ success: true, officer: officerData });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to save officer' }, { status: 500 });
  }
}

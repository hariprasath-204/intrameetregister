import { NextResponse } from 'next/server';
import { restGetDoc, restSetDoc } from '../../../../lib/firestore-rest';

// We store all desk officers under config/desk_officers: { officers: DeskOfficer[] }
export async function GET() {
  try {
    const doc: any = await restGetDoc('config', 'desk_officers');
    const officers = (doc && Array.isArray(doc.officers)) ? doc.officers : [];
    return NextResponse.json({ officers });
  } catch (err: any) {
    console.error('Fetch officers error:', err);
    return NextResponse.json({ officers: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, name, password, active } = body;

    if (!id || !name || !password) {
      return NextResponse.json({ error: 'Officer ID, name and password are required' }, { status: 400 });
    }

    const doc: any = await restGetDoc('config', 'desk_officers');
    const currentList: any[] = (doc && Array.isArray(doc.officers)) ? doc.officers : [];

    const cleanId = id.trim().toUpperCase();
    const existingIndex = currentList.findIndex((o) => o.id === cleanId);

    const officerData = {
      id: cleanId,
      name: name.trim(),
      password: password.trim(),
      active: active !== undefined ? Boolean(active) : true,
      createdAt: existingIndex >= 0 ? currentList[existingIndex].createdAt : new Date().toISOString(),
    };

    let updatedList: any[];
    if (existingIndex >= 0) {
      updatedList = [...currentList];
      updatedList[existingIndex] = officerData;
    } else {
      updatedList = [...currentList, officerData];
    }

    await restSetDoc('config', 'desk_officers', { officers: updatedList });
    return NextResponse.json({ success: true, officer: officerData });
  } catch (err: any) {
    console.error('Save officer error:', err);
    return NextResponse.json({ error: err.message || 'Failed to save officer' }, { status: 500 });
  }
}

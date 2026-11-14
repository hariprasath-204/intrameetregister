import { NextResponse } from 'next/server';
import { restGetDoc } from '../../../../lib/firestore-rest';

export async function GET() {
  try {
    const doc: any = await restGetDoc('config', 'desk_audit_logs');
    const logs = (doc && Array.isArray(doc.logs)) ? doc.logs : [];
    // Sort reverse chronological
    const sorted = logs.sort((a: any, b: any) => {
      const timeA = new Date(a.timestamp || 0).getTime();
      const timeB = new Date(b.timestamp || 0).getTime();
      return timeB - timeA;
    });

    return NextResponse.json({ logs: sorted });
  } catch (err: any) {
    console.error('Fetch logs error:', err);
    return NextResponse.json({ logs: [] });
  }
}

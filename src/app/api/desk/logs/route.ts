import { NextResponse } from 'next/server';
import { restGetCollection } from '../../../../lib/firestore-rest';

export async function GET() {
  try {
    const logs = await restGetCollection('desk_audit_logs');
    // Sort reverse chronological
    const sorted = logs.sort((a: any, b: any) => {
      const timeA = new Date(a.timestamp || 0).getTime();
      const timeB = new Date(b.timestamp || 0).getTime();
      return timeB - timeA;
    });

    return NextResponse.json({ logs: sorted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch audit logs' }, { status: 500 });
  }
}

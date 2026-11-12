'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RoundDetailPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the main official rounds showcase page
    router.replace('/rounds');
  }, [router]);

  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#ffd700',
        fontFamily: 'Cinzel, serif',
        fontSize: '16px',
      }}
    >
      <span>⚡ Transporting to the Great Hall Trials…</span>
    </div>
  );
}

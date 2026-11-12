'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SortingHatPage() {
  const router = useRouter();

  useEffect(() => {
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
      }}
    >
      <span>Redirecting to Tournament Rounds...</span>
    </div>
  );
}

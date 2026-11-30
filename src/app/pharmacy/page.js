'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PharmacyRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/pharmacy/dashboard');
  }, [router]);
  return null;
}

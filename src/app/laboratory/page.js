'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LaboratoryRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/laboratory/dashboard');
  }, [router]);
  return null;
}

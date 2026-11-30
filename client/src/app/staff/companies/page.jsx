'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function StaffCompaniesPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/staff/jobs');
  }, [router]);

  return null;
}

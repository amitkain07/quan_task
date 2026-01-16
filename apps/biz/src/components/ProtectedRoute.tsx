'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isProtectedRoute, setIsProtectedRoute] = useState(false);
  
  useEffect(() => {
    const cookieStore = Cookies.get("__session") || Cookies.get("clerk_session") || Cookies.get("__org_session");
    const sessionCookie = localStorage.getItem('accessToken') || cookieStore;

    if (!sessionCookie) {
      router.push('/signup');
    } else {
      setIsProtectedRoute(true);
    }
  }, [router]);

  return (
    isProtectedRoute && children
  );
}
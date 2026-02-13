'use client';

import confetti from 'canvas-confetti';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import { useApp } from '@/app/_context/AppProvider';

import { useIsMounted } from '../hooks/useMounted';

export function HeaderButton() {
  const { isAuthenticated } = useApp();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isMounted = useIsMounted();

  // Use a Ref for the previous state.
  // This avoids the "cascading renders" error.
  const prevAuthRef = useRef<boolean | null>(null);

  useEffect(() => {
    // Identify the specific EVENT: user just logged out
    const justLoggedOut = prevAuthRef.current === true && isAuthenticated === false;

    if (justLoggedOut && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;

      void confetti({
        particleCount: 85,
        spread: 105,
        origin: { x, y },
        zIndex: 9999,
        startVelocity: 15,
        gravity: 1.2,
        scalar: 0.8,
        colors: ['#10b981', '#ffffff', '#3b82f6'],
      });
    }

    // Sync the Ref at the end of the effect
    prevAuthRef.current = isAuthenticated;
  }, [isAuthenticated]);

  // --- Hydration Guard ---
  if (!isMounted || isAuthenticated === null) {
    return <div className="h-9 w-32 animate-pulse rounded-full bg-white/10" />;
  }

  return (
    <>
      {isAuthenticated ? (
        <Link
          href="/logout"
          className="rounded-full bg-white px-6 py-2 text-sm font-bold text-black transition-all hover:bg-zinc-200 active:scale-95"
        >
          Logout
        </Link>
      ) : (
        <a
          href="/auth/login/google"
          className="rounded-full bg-white px-6 py-2 text-sm font-bold text-black transition-all hover:bg-zinc-200 active:scale-95"
        >
          Sign in with Google
        </a>
      )}
    </>
  );
}

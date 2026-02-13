'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import { notifyAuthChange, useApp } from '@/app/_context/AppProvider';

import { useApi } from '../_components/hooks/useApi';

function LogoutContent() {
  const router = useRouter();
  const { isAuthenticated } = useApp();
  const [callApi] = useApi('/auth/logout');
  const [hasProcessed, setHasProcessed] = useState(false);

  useEffect(() => {
    // If there is no user in context, they shouldn't be here
    if (!isAuthenticated && !hasProcessed) {
      router.replace('/');
      return;
    }

    const performLogout = async () => {
      await callApi({ method: 'GET' });
      notifyAuthChange();
      setHasProcessed(true);
    };

    if (isAuthenticated) {
      void performLogout();
    }
  }, [isAuthenticated, router, callApi, hasProcessed]);

  // Don't show the UI until we've confirmed the user was there and is now logged out
  if (!hasProcessed && isAuthenticated) return null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-white">
      <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
        <svg
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="h-10 w-10"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
          />
        </svg>
      </div>

      <h1 className="mb-2 text-3xl font-bold tracking-tight">You've logged out</h1>
      <p className="mb-10 max-w-sm text-zinc-500">
        Your session has been safely terminated. What would you like to do next?
      </p>

      <div className="flex flex-col gap-4 w-full max-w-[280px]">
        <Link
          href="/login"
          className="flex h-12 items-center justify-center rounded-full bg-white px-8 text-sm font-bold text-black transition-all hover:bg-zinc-200 active:scale-95"
        >
          Login
        </Link>
        <Link
          href="/"
          className="flex h-12 items-center justify-center rounded-full border border-zinc-800 text-sm font-medium text-zinc-300 transition-all hover:bg-zinc-900 active:scale-95"
        >
          Go back
        </Link>
      </div>

      <div className="pointer-events-none absolute h-[300px] w-[300px] bg-emerald-600/10 blur-[120px]" />
    </div>
  );
}

export default function LogoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <LogoutContent />
    </Suspense>
  );
}

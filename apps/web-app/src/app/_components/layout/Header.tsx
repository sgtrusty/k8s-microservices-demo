'use client';

import Link from 'next/link';
import { Suspense } from 'react';

import { useApp } from '../../_context/AppProvider';
import { HeaderButton } from './HeaderButton';

export function Header() {
  const { isStabilizing } = useApp();

  return (
    <>
      {isStabilizing && (
        <div className="fixed top-0 z-[60] flex h-8 w-full items-center justify-center bg-orange-300 text-[10px] font-bold uppercase tracking-[0.2em] text-black">
          <span className="animate-pulse">System is stabilizing... hanging tight</span>
        </div>
      )}
      <nav
        className={`fixed left-0 right-0 z-50 w-full border-b border-white/10 bg-black/80 px-6 py-5 backdrop-blur-md transition-all duration-300 ${isStabilizing ? 'top-8' : 'top-0'}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-8 w-8 rounded bg-gradient-to-br from-blue-500 to-purple-600" />
            <span className="text-xl font-bold tracking-tighter italic uppercase">
              sgtrusty Challenge
            </span>
          </Link>

          <div className="flex items-center gap-8">
            <Link href="/profile" className="text-sm font-medium text-zinc-400 hover:text-white">
              Profile
            </Link>
            <Suspense fallback={<div className="h-10 w-24 rounded-lg bg-zinc-900 animate-pulse" />}>
              <HeaderButton />
            </Suspense>
          </div>
        </div>
      </nav>
    </>
  );
}

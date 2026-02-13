'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

const PROBLEM_MAP: Record<string, { type: 'danger' | 'info' | 'default'; message: string }> = {
  access_denied: { type: 'danger', message: 'Authentication was cancelled early, try again.' },
  session_expired: { type: 'info', message: 'Your session has timed out. Please sign in again.' },
  logged_out: { type: 'info', message: 'You have been successfully logged out.' },
  default: { type: 'default', message: 'Sign in to access your profile and technical challenges.' },
};

const STATE_VISUALS = {
  danger: {
    title: 'Login Failed',
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    glow: 'bg-red-600/5',
    icon: (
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
          d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
        />
      </svg>
    ),
  },
  info: {
    title: 'Session Status',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    glow: 'bg-amber-600/5',
    icon: (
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
          d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
        />
      </svg>
    ),
  },
  default: {
    title: 'Welcome Back',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    glow: 'bg-blue-600/5',
    icon: (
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
          d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
        />
      </svg>
    ),
  },
};

function LoginContent() {
  const searchParams = useSearchParams();
  const problemCode = searchParams.get('problem') || 'default';

  const data = PROBLEM_MAP[problemCode] || PROBLEM_MAP.default;
  const visual = STATE_VISUALS[data.type];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-white">
      {/* Icon Container */}
      <div
        className={`mb-8 flex h-20 w-20 items-center justify-center rounded-full ${visual.bg} ${visual.color}`}
      >
        {visual.icon}
      </div>

      <h1 className="mb-2 text-3xl font-bold tracking-tight">{visual.title}</h1>
      <p className="mb-10 max-w-sm text-zinc-500">{data.message}</p>

      <div className="flex flex-col gap-4">
        <a
          href="/auth/login/google"
          className="flex h-12 items-center justify-center rounded-full bg-white px-8 text-sm font-bold text-black transition-all hover:bg-zinc-200 active:scale-95"
        >
          {data.type === 'default' ? 'Sign in with Google' : 'Retry with Google'}
        </a>
        <Link href="/" className="text-sm font-medium text-zinc-500 hover:text-zinc-300">
          Back to home
        </Link>
      </div>

      {/* Background Glow Effect */}
      <div
        className={`pointer-events-none absolute h-[300px] w-[300px] blur-[120px] ${visual.glow}`}
      />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <LoginContent />
    </Suspense>
  );
}

'use client';

import { useApp } from '@/app/_context/AppProvider';

export default function Home() {
  const { isAuthenticated } = useApp();

  return (
    <main className="relative flex flex-col items-center pt-32 pb-24">
      {/* Background Glow */}
      <div className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[1000px] bg-[radial-gradient(circle_at_top_center,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent" />

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-6 text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/50 px-4 py-1.5 text-xs font-medium tracking-wider text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
          TECHNICAL CHALLENGE v1.0
        </div>

        <h1 className="mx-auto mb-8 max-w-4xl text-5xl font-extrabold leading-tight tracking-tight sm:text-7xl">
          User Profile <br />
          <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Management System.
          </span>
        </h1>

        <p className="mx-auto mb-12 max-w-2xl text-lg text-zinc-400 lg:text-xl">
          Secure full-stack application featuring Google OAuth, JWT-protected endpoints, and a
          profile modification interface.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          {isAuthenticated === null ? (
            // Skeleton state for the primary CTA
            <div className="h-14 w-full animate-pulse rounded-xl bg-blue-600/20 sm:w-64" />
          ) : (
            <a
              href={isAuthenticated ? '/profile' : 'http://localhost:8080/auth/login/google'}
              className="flex h-14 w-full items-center justify-center rounded-xl bg-blue-600 px-10 text-base font-bold text-white transition-all hover:bg-blue-500 active:scale-95 sm:w-auto"
            >
              {isAuthenticated ? 'Go to Profile' : 'Authenticate via Google'}
            </a>
          )}
          <a
            href="#requirements"
            className="flex h-14 w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-10 text-base font-bold text-white backdrop-blur-sm transition-all hover:bg-white/10 sm:w-auto"
          >
            Review Objectives
          </a>
        </div>
      </section>

      {/* Requirements Grid */}
      <section id="requirements" className="mx-auto mt-32 w-full max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/5 bg-zinc-900/40 p-8">
            <div className="mb-4 text-blue-500">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"
                />
              </svg>
            </div>
            <h3 className="mb-2 font-bold">Secure Auth</h3>
            <p className="text-sm text-zinc-500 line-clamp-3">
              Implement Google OAuth with JWT for private endpoint protection.
            </p>
          </div>

          <div className="rounded-2xl border border-white/5 bg-zinc-900/40 p-8">
            <div className="mb-4 text-purple-500">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
                />
              </svg>
            </div>
            <h3 className="mb-2 font-bold">Persistence</h3>
            <p className="text-sm text-zinc-500">
              Use NestJS with TypeORM to manage user data in SQLite or Postgres.
            </p>
          </div>

          <div className="rounded-2xl border border-white/5 bg-zinc-900/40 p-8">
            <div className="mb-4 text-pink-500">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                />
              </svg>
            </div>
            <h3 className="mb-2 font-bold">Microservices</h3>
            <p className="text-sm text-zinc-500">
              Bonus: Decouple services using a message broker like Redis or RabbitMQ.
            </p>
          </div>

          <div className="rounded-2xl border border-white/5 bg-zinc-900/40 p-8">
            <div className="mb-4 text-orange-500">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="mb-2 font-bold">TypeScript</h3>
            <p className="text-sm text-zinc-500">
              Strict typing across both the Next.js frontend and NestJS backend.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

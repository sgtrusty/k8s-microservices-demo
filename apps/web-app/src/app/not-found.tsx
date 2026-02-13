import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white dark:bg-black text-center px-4">
      <h2 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
        404 - Page Not Found
      </h2>
      <p className="text-zinc-600 dark:text-zinc-400 mb-8 max-w-md">
        The page you are looking for might have been moved, deleted, or your Gateway proxy is
        misconfigured.
      </p>
      <Link
        href="/"
        className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
      >
        Return to Home
      </Link>
    </div>
  );
}

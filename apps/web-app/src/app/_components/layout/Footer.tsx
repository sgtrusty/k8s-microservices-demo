import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-black px-6 py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
        <p className="text-xs text-zinc-600">Node 20+ | NestJS | NextJS | TypeORM</p>
        <div className="text-xs text-zinc-500">
          Made by{' '}
          <Link href="https://sgtrusty.cc/">
            <code className="text-zinc-300">sgtrusty</code>
          </Link>
        </div>
      </div>
    </footer>
  );
}

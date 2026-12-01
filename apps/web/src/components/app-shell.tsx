'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HardDrive } from 'lucide-react';
import { Brand } from './brand';
import { cn } from '@/lib/utils';

const navigation = [
  { href: '/workspace', label: 'Projects' },
  { href: '/workspace/activity', label: 'Activity' },
];

export function AppShell({
  children,
  demo = false,
}: {
  children: React.ReactNode;
  demo?: boolean;
}) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-3"
      >
        Skip to content
      </a>
      <header className="border-b bg-card">
        <div className="mx-auto flex min-h-18 max-w-[1480px] flex-wrap items-center gap-x-10 gap-y-3 px-5 py-4 sm:px-9">
          <Brand />
          <nav
            aria-label="Main navigation"
            className="order-3 flex w-full gap-6 sm:order-none sm:w-auto"
          >
            {(demo
              ? [
                  { href: '/demo', label: 'Demo projects' },
                  { href: '/#get-started', label: 'Run locally' },
                ]
              : navigation
            ).map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className={cn(
                  'text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
                  pathname === href &&
                    'text-foreground underline decoration-primary decoration-2 underline-offset-8',
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <span className="ml-auto flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <HardDrive size={14} aria-hidden="true" />
            {demo ? 'READ-ONLY DEMO' : 'LOCAL WORKSPACE'}
          </span>
        </div>
      </header>
      <main
        id="main-content"
        className="mx-auto max-w-[1480px] px-5 py-8 sm:px-9 sm:py-10"
      >
        {children}
      </main>
    </div>
  );
}

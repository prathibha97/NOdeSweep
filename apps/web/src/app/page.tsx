import Link from 'next/link';
import {
  Check,
  FolderSearch,
  Github,
  HardDrive,
  ScanLine,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { ProductPreview } from '@/components/product-preview';

const source = 'https://github.com/prathibha97/NOdeSweep';
const workflow = [
  {
    title: 'Find the projects you forgot.',
    label: 'Discover',
    icon: FolderSearch,
    detail:
      'Choose a folder with your system’s native picker. NodeSweep discovers package.json files, including projects nested inside workspaces.',
  },
  {
    title: 'Put a size to the clutter.',
    label: 'Inspect',
    icon: ScanLine,
    detail:
      'Compare dependency storage across projects. Open a project to inspect package sizes and review potentially unused dependencies.',
  },
  {
    title: 'Keep the final say.',
    label: 'Review',
    icon: ShieldCheck,
    detail:
      'Preview the exact node_modules folders and their sizes. A separate confirmation is required before deletion. Source files and lockfiles stay put.',
  },
];

export default function HomePage() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-3"
      >
        Skip to content
      </a>
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8">
          <Brand />
          <nav
            aria-label="Main navigation"
            className="flex flex-wrap items-center gap-5 text-sm"
          >
            <Link
              href="#how-it-works"
              className="hidden text-muted-foreground hover:text-foreground sm:block"
            >
              How it works
            </Link>
            <Link
              href={source}
              className="hidden items-center gap-2 text-muted-foreground hover:text-foreground sm:flex"
            >
              <Github size={15} />
              Source
            </Link>
            <Button asChild size="sm" variant="outline">
              <Link href="/workspace">Open workspace</Link>
            </Button>
          </nav>
        </div>
      </header>
      <main id="main-content">
        <section className="mx-auto max-w-6xl px-5 pt-16 pb-14 sm:px-8 sm:pt-24 lg:pt-28">
          <p className="mb-7 flex items-center gap-2.5 font-mono text-xs tracking-[.09em] text-primary">
            <span className="h-px w-8 bg-primary" />A LOCAL TOOL FOR NODE.JS
            DEVELOPERS
          </p>
          <div className="grid items-end gap-7 lg:grid-cols-[1.7fr_1fr]">
            <h1 className="max-w-3xl text-[2.5rem] leading-[1.08] font-semibold tracking-[-.055em] sm:text-6xl lg:text-7xl">
              Projects move on.
              <br />
              <span className="text-primary">Dependencies stay.</span>
            </h1>
            <div className="pb-2 lg:pl-8">
              <p className="max-w-md text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Find the Node.js projects scattered across your machine. See
                what their dependencies cost, then decide what deserves the
                space.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/demo">Explore the demo</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="#get-started">Run locally</Link>
                </Button>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                No account. No cloud scan. Preview before deletion.
              </p>
            </div>
          </div>
          <div className="mt-12 sm:mt-16">
            <ProductPreview />
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted-foreground">
            <span>YOUR FILES. YOUR MACHINE. YOUR CALL.</span>
            <span>Built with Next.js + NestJS</span>
          </div>
        </section>
        <section id="how-it-works" className="scroll-mt-8 border-y bg-card/60">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-4 font-mono text-xs text-primary">
                  LESS GUESSWORK
                </p>
                <h2 className="max-w-lg text-3xl leading-tight font-medium tracking-tight sm:text-4xl">
                  A familiar problem.
                  <br />A considered cleanup.
                </h2>
              </div>
              <p className="max-w-xs text-sm leading-6 text-muted-foreground">
                An old prototype here, an abandoned side project there. The code
                is small. The dependencies add up.
              </p>
            </div>
            <div className="grid gap-9 md:grid-cols-3">
              {workflow.map(({ title, label, icon: Icon, detail }) => (
                <article
                  key={label}
                  className="border-t border-primary/30 pt-5"
                >
                  <p className="mb-5 flex items-center gap-2 font-mono text-xs text-primary">
                    <Icon size={16} strokeWidth={1.5} />
                    {label.toUpperCase()}
                  </p>
                  <h3 className="mb-3 text-lg font-medium tracking-tight">
                    {title}
                  </h3>
                  <p className="text-sm leading-7 text-muted-foreground">
                    {detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2">
          <div>
            <p className="mb-4 font-mono text-xs text-primary">
              UNDER THE HOOD
            </p>
            <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">
              A small tool.
              <br />A complete path through the stack.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">
              A TypeScript monorepo connects an accessible web interface to a
              local filesystem API. SQLite keeps scan history and cleanup
              results on your machine.
            </p>
            <Link
              href={source}
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary"
            >
              <Github size={16} />
              Read the source
            </Link>
          </div>
          <div className="divide-y border-y">
            <div className="flex justify-between gap-6 py-5">
              <span className="font-mono text-xs text-muted-foreground">
                INTERFACE
              </span>
              <p className="text-right text-sm">
                Next.js · React · Tailwind · shadcn/ui
              </p>
            </div>
            <div className="flex justify-between gap-6 py-5">
              <span className="font-mono text-xs text-muted-foreground">
                LOCAL API
              </span>
              <p className="text-right text-sm">NestJS · TypeORM · SQLite</p>
            </div>
            <div className="flex justify-between gap-6 py-5">
              <span className="font-mono text-xs text-muted-foreground">
                WORKSPACE
              </span>
              <p className="text-right text-sm">
                Turborepo · pnpm · TypeScript
              </p>
            </div>
            <div className="flex justify-between gap-6 py-5">
              <span className="font-mono text-xs text-muted-foreground">
                VERIFICATION
              </span>
              <p className="text-right text-sm">
                Jest · Vitest · Playwright · GitHub Actions
              </p>
            </div>
          </div>
        </section>
        <section
          id="get-started"
          className="scroll-mt-8 bg-foreground text-background"
        >
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2">
            <div>
              <p className="mb-4 flex items-center gap-2 font-mono text-xs text-background/60">
                <Terminal size={15} />
                RUN IT WHERE YOUR FILES ARE
              </p>
              <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">
                Meet your own workspace.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-background/70">
                Use Node.js 22 and pnpm. From the repository folder, install
                dependencies and start the web app and API together.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-background/80">
                <li className="flex items-center gap-2">
                  <Check size={15} />
                  Local SQLite storage
                </li>
                <li className="flex items-center gap-2">
                  <Check size={15} />
                  No API keys required
                </li>
                <li className="flex items-center gap-2">
                  <Check size={15} />
                  Native folder selection
                </li>
              </ul>
            </div>
            <div>
              <div className="rounded-lg border border-background/20 bg-background/5 p-6">
                <p className="mb-5 font-mono text-xs text-background/50">
                  TERMINAL / REPOSITORY ROOT
                </p>
                <pre className="overflow-x-auto font-mono text-sm leading-9">
                  <code>
                    <span className="text-background/40">$ </span>corepack
                    enable{'\n'}
                    <span className="text-background/40">$ </span>pnpm install
                    {'\n'}
                    <span className="text-background/40">$ </span>pnpm dev
                  </code>
                </pre>
              </div>
              <p className="mt-4 text-sm leading-6 text-background/60">
                Then open{' '}
                <code className="text-background/90">
                  localhost:3000/workspace
                </code>
                . The demo runs without the API; real scans need the local
                backend.
              </p>
              <a
                href={source}
                className="mt-4 inline-flex items-center gap-2 text-sm text-background"
              >
                <Github size={16} />
                Get the repository
              </a>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <div className="flex items-start gap-3">
            <HardDrive
              size={20}
              strokeWidth={1.5}
              className="mt-0.5 shrink-0 text-primary"
            />
            <div>
              <h2 className="text-base font-medium">
                Useful measurements. Honest limits.
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
                NodeSweep measures logical file sizes and skips symlinks. Shared
                package stores and filesystem allocation can differ. Dependency
                usage analysis is a suggestion to review, not proof a package is
                unused. Cleanup permanently removes the folders you confirm;
                reinstall dependencies with your package manager when needed.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-7 sm:px-8">
          <Brand />
          <p className="text-xs text-muted-foreground">
            A personal project for a lighter developer workspace.
          </p>
          <Link
            href={source}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            GitHub
          </Link>
        </div>
      </footer>
    </>
  );
}

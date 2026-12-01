import Link from 'next/link';
import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';
export default function NotFound() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Brand />
      <p className="mt-24 font-mono text-xs text-primary">
        404 / PATH NOT FOUND
      </p>
      <h1 className="mt-5 text-4xl font-semibold tracking-tight">
        There’s nothing in this folder.
      </h1>
      <p className="mt-4 text-muted-foreground">
        The page may have moved. Your projects are still in the workspace.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/">Back home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/workspace">Open workspace</Link>
        </Button>
      </div>
    </main>
  );
}

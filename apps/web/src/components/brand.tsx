import Link from 'next/link';
export function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5"
      aria-label="NodeSweep home"
    >
      <span
        aria-hidden="true"
        className="grid size-8 place-items-center rounded-md bg-foreground font-mono text-sm font-medium text-card"
      >
        n/
      </span>
      <span className="text-lg font-semibold tracking-tight">nodesweep</span>
    </Link>
  );
}

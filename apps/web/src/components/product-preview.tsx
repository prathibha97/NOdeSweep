import Link from 'next/link';
import { Folder, HardDrive } from 'lucide-react';
import { bytes } from '@/lib/format';
import { demoProjects } from '@/lib/demo-data';

export function ProductPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-foreground/15 bg-card shadow-[0_20px_70px_-30px_rgba(41,46,41,0.22)]">
      <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
        <span className="flex items-center gap-2 font-mono text-xs">
          <HardDrive size={14} /> ~/Developer
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          SAMPLE WORKSPACE
        </span>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0">
          <div className="flex justify-between border-b px-6 py-3 text-xs text-muted-foreground">
            <span>Project</span>
            <span>node_modules</span>
          </div>
          {demoProjects.slice(0, 4).map((project, index) => (
            <Link
              href="/demo"
              key={project.id}
              className={`flex min-w-0 items-center justify-between gap-4 border-b px-5 py-5 transition-colors hover:bg-accent/70 sm:px-6 ${index === 0 ? 'bg-accent/70' : ''}`}
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <Folder
                  size={19}
                  strokeWidth={1.4}
                  className="mt-0.5 shrink-0 text-primary"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{project.name}</p>
                  <p className="mt-1 truncate font-mono text-xs text-muted-foreground">
                    {project.path}
                  </p>
                  <div
                    aria-hidden="true"
                    className="mt-3 h-1 w-full max-w-60 rounded-xs bg-border/60"
                  >
                    <div
                      className="h-full rounded-xs bg-primary/65"
                      style={{
                        width: `${(project.nodeModulesSize / demoProjects[0].nodeModulesSize) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
              <span className="shrink-0 font-mono text-sm">
                {bytes(project.nodeModulesSize)}
              </span>
            </Link>
          ))}
          <div className="px-6 py-4 text-xs text-muted-foreground">
            Inspect a project. See what’s taking up space.
          </div>
        </div>
        <div className="hidden border-l bg-background/50 p-6 lg:block">
          <p className="font-mono text-xs text-muted-foreground">
            SELECTED PROJECT
          </p>
          <p className="mt-4 text-base font-medium">atlas-dashboard</p>
          <p className="mt-5 font-mono text-4xl tracking-tight">4.8 GB</p>
          <p className="mt-2 text-sm text-muted-foreground">in node_modules</p>
          <dl className="mt-6 space-y-3 border-t pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Direct packages</dt>
              <dd>86</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Source files</dt>
              <dd>Kept</dd>
            </div>
          </dl>
          <Link
            href="/demo"
            className="mt-8 flex min-h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-white"
          >
            Preview cleanup
          </Link>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Review before anything goes.
          </p>
        </div>
      </div>
    </div>
  );
}

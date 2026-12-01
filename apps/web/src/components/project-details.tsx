'use client';

import useSWR from 'swr';
import {
  Boxes,
  Folder,
  LoaderCircle,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { bytes, date, dateOnly } from '@/lib/format';
import type { Dependency, Project, ScanResult } from '@/lib/types';

export function ProjectDetails({
  project,
  demo = false,
  demoPackages,
  scanning,
  onScan,
  onAnalyze,
  onCleanup,
}: {
  project: Project | null;
  demo?: boolean;
  demoPackages?: Dependency[];
  scanning: string | null;
  onScan: (project: Project) => Promise<void>;
  onAnalyze: () => void;
  onCleanup: () => void;
}) {
  const {
    data: results,
    error,
    isLoading,
    mutate,
  } = useSWR<ScanResult[]>(
    !demo && project?.lastScanId
      ? `/scanner/results?jobId=${encodeURIComponent(project.lastScanId)}`
      : null,
    api,
  );
  const packages = (
    demo ? [{ id: 'demo', dependencies: demoPackages || [] }] : results || []
  )
    .flatMap((result) =>
      (result.dependencies || []).map((dependency) => ({
        ...dependency,
        key: `${result.id}:${dependency.id}`,
      })),
    )
    .sort((a, b) => Number(b.size) - Number(a.size))
    .slice(0, 5);
  const percent =
    project && Number(project.totalSize) > 0
      ? Math.min(
          100,
          (Number(project.nodeModulesSize) / Number(project.totalSize)) * 100,
        )
      : 0;

  return (
    <aside
      aria-label="Project details"
      className="min-w-0 border-t bg-background/50 lg:border-t-0 lg:border-l"
    >
      {!project ? (
        <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center lg:min-h-[440px]">
          <Folder
            size={26}
            strokeWidth={1.3}
            className="mb-4 text-muted-foreground"
          />
          <p className="text-sm font-medium">Project details</p>
          <p className="mt-2 max-w-52 text-sm text-muted-foreground">
            Select a project to inspect its dependency storage.
          </p>
        </div>
      ) : (
        <div className="p-5 sm:p-6">
          <p className="font-mono text-xs text-muted-foreground">
            SELECTED PROJECT
          </p>
          <h2 className="mt-4 break-words text-lg font-semibold tracking-tight">
            {project.name}
          </h2>
          <p className="mt-2 break-all font-mono text-xs leading-relaxed text-muted-foreground">
            {project.path}
          </p>
          <div className="mt-7">
            <p className="font-mono text-4xl tracking-tight tabular-nums">
              {project.lastScanId ? bytes(project.nodeModulesSize) : '—'}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {project.lastScanId
                ? 'in node_modules'
                : 'Scan this project to measure storage'}
            </p>
          </div>
          {project.lastScanId && Number(project.totalSize) > 0 && (
            <div className="mt-5">
              <div
                aria-hidden="true"
                className="h-1.5 overflow-hidden rounded-xs bg-border"
              >
                <div
                  className="h-full bg-primary/70"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {percent.toFixed(1)}% of {bytes(project.totalSize)} project size
              </p>
            </div>
          )}
          <dl className="mt-6 space-y-3 border-t pt-5 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted-foreground">Last scan</dt>
              <dd>
                {demo
                  ? dateOnly(project.lastScanDate)
                  : date(project.lastScanDate)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Direct dependencies</dt>
              <dd className="font-mono">
                {project.lastScanId ? project.dependencyCount : '—'}
              </dd>
            </div>
          </dl>
          <div className="mt-5 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              disabled={demo || !!scanning}
              onClick={() => void onScan(project)}
            >
              {scanning === project.id ? (
                <LoaderCircle size={14} className="animate-spin" />
              ) : (
                <ScanLine size={14} />
              )}
              {scanning === project.id ? 'Scanning…' : 'Scan project'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-1"
              aria-label={`Analyze ${project.name}`}
              disabled={demo || !project.lastScanId || !!scanning}
              onClick={onAnalyze}
            >
              <Boxes size={14} />
              Analyze
            </Button>
          </div>
          <section className="mt-6 border-t pt-5">
            <h3 className="text-sm font-medium">Largest direct packages</h3>
            {isLoading ? (
              <p className="mt-4 text-xs text-muted-foreground">
                Loading package measurements…
              </p>
            ) : error ? (
              <div className="mt-4 text-sm">
                <p className="text-destructive">
                  Package measurements unavailable.
                </p>
                <Button variant="link" size="sm" onClick={() => void mutate()}>
                  Try again
                </Button>
              </div>
            ) : packages.length > 0 ? (
              <ul className="mt-2 divide-y">
                {packages.map((dependency) => (
                  <li
                    key={dependency.key}
                    className="flex min-w-0 items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p
                        title={dependency.name}
                        className="truncate font-mono text-xs"
                      >
                        {dependency.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {dependency.version}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">
                      {bytes(dependency.size)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {project.lastScanId
                  ? 'No direct package measurements in this scan.'
                  : 'Package sizes will appear after the first scan.'}
              </p>
            )}
          </section>
          <div className="mt-6 border-t pt-5">
            <Button
              className="w-full"
              disabled={
                !project.lastScanId ||
                Number(project.nodeModulesSize) === 0 ||
                !!scanning
              }
              onClick={onCleanup}
            >
              <ShieldCheck size={15} />
              Review cleanup
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              {demo
                ? 'Sample preview only. No files are accessed.'
                : 'Preview exact folders before deleting.'}
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}

'use client';

import { useState } from 'react';
import {
  ChevronDown,
  Folder,
  FolderSearch,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { bytes, date, dateOnly } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Dependency, PageInfo, Project, ProjectQuery } from '@/lib/types';
import { AnalysisDialog } from './analysis-dialog';
import { CleanupDialog } from './cleanup-dialog';
import { Pagination } from './pagination';
import { DemoCleanupDialog } from './demo-cleanup-dialog';
import { ProjectDetails } from './project-details';

export function ProjectExplorer({
  projects,
  query,
  onQueryChange,
  pagination,
  largestSize,
  loading = false,
  demo = false,
  demoPackages,
  scanning,
  onScan,
  onRefresh,
}: {
  projects: Project[];
  query: ProjectQuery;
  onQueryChange: (change: Partial<ProjectQuery>) => void;
  pagination: PageInfo;
  largestSize: number;
  loading?: boolean;
  demo?: boolean;
  demoPackages?: Record<string, Dependency[]>;
  scanning: string | null;
  onScan: (project: Project) => Promise<void>;
  onRefresh: () => Promise<void>;
}) {
  const { search, sort } = query;
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Project[]>([]);
  const [analysis, setAnalysis] = useState<Project | null>(null);
  const [cleanup, setCleanup] = useState<Project[] | null>(null);

  const filtered = projects;
  const inspected =
    filtered.find((project) => project.id === inspectedId) ||
    filtered[0] ||
    null;
  const eligible = filtered.filter(
    (project) => project.lastScanId && Number(project.nodeModulesSize) > 0,
  );
  const chosen = selected;
  const allChecked =
    eligible.length > 0 &&
    eligible.every((project) =>
      selected.some((item) => item.id === project.id),
    );

  return (
    <>
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-label="Project list" className="min-w-0">
            <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={16}
                  aria-hidden="true"
                  className="absolute top-2.5 left-3 text-muted-foreground"
                />
                <Input
                  aria-label="Search projects"
                  placeholder="Find a project or path…"
                  value={search}
                  onChange={(event) =>
                    onQueryChange({ search: event.target.value })
                  }
                  className="border-transparent bg-muted/60 pl-9 shadow-none"
                />
              </div>
              <div className="relative">
                <select
                  aria-label="Sort projects"
                  value={sort}
                  onChange={(event) =>
                    onQueryChange({
                      sort: event.target.value as ProjectQuery['sort'],
                    })
                  }
                  className="h-9 w-full appearance-none rounded-md border border-transparent bg-transparent pr-8 pl-2 text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring sm:w-auto"
                >
                  <option value="size">Largest first</option>
                  <option value="name">Name A–Z</option>
                  <option value="recent">Recently scanned</option>
                </select>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-2 text-muted-foreground"
                />
              </div>
            </div>
            {filtered.length === 0 ? (
              <div className="flex min-h-[380px] flex-col items-center justify-center px-6 py-14 text-center">
                <FolderSearch
                  size={32}
                  strokeWidth={1.2}
                  className="mb-5 text-primary"
                />
                <h2 className="font-medium">
                  {search
                    ? 'No matching projects'
                    : 'No projects discovered yet'}
                </h2>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  {search
                    ? 'Try another project name or folder path.'
                    : 'Choose Discover projects and enter a folder to get started.'}
                </p>
              </div>
            ) : (
              <>
                <table className="w-full table-fixed text-left text-sm">
                  <thead className="border-b bg-background/50 text-xs text-muted-foreground">
                    <tr>
                      <th className="w-11 py-3 pl-4 sm:w-13 sm:pl-5">
                        <Checkbox
                          aria-label="Select scanned projects on this page"
                          checked={
                            allChecked
                              ? true
                              : eligible.some((project) =>
                                    selected.some(
                                      (item) => item.id === project.id,
                                    ),
                                  )
                                ? 'indeterminate'
                                : false
                          }
                          disabled={eligible.length === 0 || !!scanning}
                          onCheckedChange={(value) =>
                            setSelected((current) =>
                              value
                                ? [
                                    ...current.filter(
                                      (item) =>
                                        !eligible.some(
                                          (project) => project.id === item.id,
                                        ),
                                    ),
                                    ...eligible,
                                  ]
                                : current.filter(
                                    (item) =>
                                      !eligible.some(
                                        (project) => project.id === item.id,
                                      ),
                                  ),
                            )
                          }
                        />
                      </th>
                      <th className="py-3 pr-2 font-normal">Project</th>
                      <th className="w-23 py-3 pr-4 text-right font-normal sm:w-28 sm:pr-5">
                        Storage
                      </th>
                      <th className="hidden w-32 py-3 pr-5 text-right font-normal xl:table-cell">
                        Last scan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filtered.map((project) => (
                      <tr
                        key={project.id}
                        data-selected={inspected?.id === project.id}
                        className={cn(
                          'group transition-colors hover:bg-muted/60',
                          inspected?.id === project.id && 'bg-accent/80',
                        )}
                      >
                        <td className="border-l-2 border-l-transparent py-4 pl-3.5 group-data-[selected=true]:border-l-primary sm:pl-4.5">
                          <Checkbox
                            aria-label={`Select ${project.name}`}
                            checked={chosen.some(
                              (item) => item.id === project.id,
                            )}
                            disabled={
                              !project.lastScanId ||
                              Number(project.nodeModulesSize) === 0 ||
                              !!scanning
                            }
                            onCheckedChange={(value) =>
                              setSelected((current) =>
                                value
                                  ? [
                                      ...current.filter(
                                        (item) => item.id !== project.id,
                                      ),
                                      project,
                                    ]
                                  : current.filter(
                                      (item) => item.id !== project.id,
                                    ),
                              )
                            }
                          />
                        </td>
                        <td className="py-1 pr-2">
                          <button
                            aria-label={`Inspect ${project.name}`}
                            aria-pressed={inspected?.id === project.id}
                            onClick={() => setInspectedId(project.id)}
                            className="flex w-full min-w-0 items-start gap-2 rounded-sm py-3 text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring sm:gap-3"
                          >
                            <Folder
                              size={19}
                              strokeWidth={1.4}
                              aria-hidden="true"
                              className="mt-0.5 hidden shrink-0 text-primary sm:block"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">
                                {project.name}
                              </span>
                              <span
                                title={project.path}
                                className="mt-1 block truncate font-mono text-xs text-muted-foreground"
                              >
                                {project.path}
                              </span>
                              {project.lastScanId && (
                                <span
                                  aria-hidden="true"
                                  className="mt-3 block h-1 max-w-64 overflow-hidden rounded-xs bg-border/60"
                                >
                                  <span
                                    className="block h-full rounded-xs bg-primary/65"
                                    style={{
                                      width: `${(Number(project.nodeModulesSize) / largestSize) * 100}%`,
                                    }}
                                  />
                                </span>
                              )}
                            </span>
                          </button>
                        </td>
                        <td className="py-4 pr-4 text-right sm:pr-5">
                          <span className="block font-mono text-sm tabular-nums">
                            {project.lastScanId
                              ? bytes(project.nodeModulesSize)
                              : '—'}
                          </span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {project.lastScanId
                              ? `${project.dependencyCount} ${project.dependencyCount === 1 ? 'package' : 'packages'}`
                              : 'Not scanned'}
                          </span>
                        </td>
                        <td className="hidden py-4 pr-5 text-right text-xs text-muted-foreground xl:table-cell">
                          {demo
                            ? dateOnly(project.lastScanDate)
                            : date(project.lastScanDate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex min-h-18 flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
                  {chosen.length > 0 ? (
                    <>
                      <span className="text-sm">
                        {chosen.length} selected
                        <span className="px-2 text-muted-foreground">/</span>
                        <span className="font-mono text-xs">
                          {bytes(
                            chosen.reduce(
                              (sum, project) =>
                                sum + Number(project.nodeModulesSize),
                              0,
                            ),
                          )}
                        </span>
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!!scanning}
                        onClick={() => setCleanup(chosen)}
                      >
                        <ShieldCheck size={14} />
                        Review cleanup ({chosen.length})
                      </Button>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Bars compare storage with the largest project. Select
                      folders to review cleanup.
                    </p>
                  )}
                </div>
              </>
            )}
            <Pagination
              {...pagination}
              label="Projects"
              disabled={loading || !!scanning}
              onPageChange={(page) => onQueryChange({ page })}
              onPageSizeChange={(pageSize) => onQueryChange({ pageSize })}
            />
          </section>
          <ProjectDetails
            demo={demo}
            demoPackages={inspected ? demoPackages?.[inspected.id] : undefined}
            project={inspected}
            scanning={scanning}
            onScan={onScan}
            onAnalyze={() => {
              if (inspected) setAnalysis(inspected);
            }}
            onCleanup={() => {
              if (inspected) setCleanup([inspected]);
            }}
          />
        </div>
      </div>
      <AnalysisDialog project={analysis} onClose={() => setAnalysis(null)} />
      {cleanup && demo && (
        <DemoCleanupDialog
          projects={cleanup}
          onClose={() => {
            setCleanup(null);
            setSelected([]);
          }}
        />
      )}
      {cleanup && !demo && (
        <CleanupDialog
          projects={cleanup}
          onClose={() => {
            setCleanup(null);
            setSelected([]);
          }}
          onComplete={onRefresh}
        />
      )}
    </>
  );
}

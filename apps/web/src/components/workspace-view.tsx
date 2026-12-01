'use client';

import { useState } from 'react';
import { CircleAlert, HardDrive, LoaderCircle, ScanLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useWorkspace } from '@/lib/use-workspace';
import { bytes } from '@/lib/format';
import { api } from '@/lib/api';
import { useProjectQuery } from '@/lib/use-project-query';
import type { Project } from '@/lib/types';
import { DiscoverDialog } from './discover-dialog';
import { ProjectExplorer } from './project-explorer';

export function WorkspaceView() {
  const { query, update } = useProjectQuery();
  const workspace = useWorkspace(query);
  const [scanning, setScanning] = useState<string | null>(null);
  const [scanError, setScanError] = useState('');
  const [scanProgress, setScanProgress] = useState('');
  const projects = workspace.projects || [];
  const dashboard = workspace.dashboard;

  async function scan(targets: Project[] | 'workspace', id: string) {
    if (scanning) return;
    setScanning(id);
    setScanError('');
    try {
      const list =
        targets === 'workspace' ? await api<Project[]>('/projects') : targets;
      for (const [index, project] of list.entries()) {
        setScanProgress(`${index + 1} of ${list.length}: ${project.name}`);
        await api(`/projects/${project.id}/scan`, {});
      }
    } catch (error) {
      setScanError(error instanceof Error ? error.message : 'Scan failed');
    } finally {
      await workspace.refresh();
      setScanning(null);
      setScanProgress('');
    }
  }

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="mb-3 font-mono text-xs text-muted-foreground">
            WORKSPACE / STORAGE EXPLORER
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-[2rem]">
            Your projects, by size.
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {workspace.projects ? (
              <>
                <span className="text-foreground">
                  {dashboard?.totalProjects ?? 0} projects
                </span>
                <span className="px-2.5" aria-hidden="true">
                  /
                </span>
                <span className="text-foreground">
                  {dashboard ? bytes(dashboard.totalNodeModulesSize) : '—'}
                </span>{' '}
                in dependencies
                <span className="px-2.5" aria-hidden="true">
                  /
                </span>
                {workspace.page?.summary.unscanned ?? 0} not scanned in this
                view
              </>
            ) : (
              'Find your projects. See what they use.'
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={!dashboard?.totalProjects || !!scanning}
            onClick={() => void scan('workspace', 'all')}
          >
            {scanning === 'all' ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <ScanLine size={16} />
            )}
            {scanning === 'all' ? 'Scanning…' : 'Scan workspace'}
          </Button>
          <DiscoverDialog onComplete={workspace.refresh} />
        </div>
      </div>
      {(scanError || workspace.error) && (
        <div
          role="alert"
          className="mb-5 flex flex-col justify-between gap-3 rounded-md border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive sm:flex-row sm:items-center"
        >
          <span className="flex items-center gap-2">
            <CircleAlert size={18} className="shrink-0" />
            {scanError || workspace.error.message}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void workspace.refresh()}
          >
            Refresh
          </Button>
        </div>
      )}
      {scanning && (
        <p
          role="status"
          className="mb-5 flex items-center gap-2 text-sm text-muted-foreground"
        >
          <LoaderCircle size={15} className="animate-spin" />
          Scanning {scanProgress}. Large folders may take a moment.
        </p>
      )}
      {workspace.isLoading && !workspace.projects ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-96 rounded-md" />
          <Skeleton className="hidden h-96 rounded-md lg:block" />
        </div>
      ) : (
        <ProjectExplorer
          projects={projects}
          query={query}
          onQueryChange={update}
          pagination={
            workspace.page || {
              total: 0,
              page: 1,
              pageSize: query.pageSize,
              totalPages: 1,
            }
          }
          largestSize={workspace.page?.summary.largest || 1}
          loading={workspace.isLoading}
          scanning={scanning}
          onScan={(project) => scan([project], project.id)}
          onRefresh={workspace.refresh}
        />
      )}
      <footer className="mt-5 flex flex-col justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
        <span className="flex items-center gap-2">
          <HardDrive size={14} />
          {dashboard?.diskInfo.freeSize != null
            ? `${bytes(dashboard.diskInfo.freeSize)} free of ${bytes(dashboard.diskInfo.totalSize)}`
            : 'Disk measurements unavailable'}
        </span>
        <span>
          {dashboard
            ? `${bytes(dashboard.spaceReclaimed)} recovered`
            : '— recovered'}
          <span className="px-2.5" aria-hidden="true">
            /
          </span>
          File sizes exclude symlinks and shared stores.
        </span>
      </footer>
    </div>
  );
}

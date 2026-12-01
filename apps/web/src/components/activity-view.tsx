'use client';
import { useState } from 'react';
import useSWR from 'swr';
import { Activity, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { bytes, date, isRunning } from '@/lib/format';
import type { ActivityJob, CleanupJob, Page } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Pagination } from './pagination';
import { StatusBadge } from '@/components/status-badge';

export function ActivityView() {
  const [query, setQuery] = useState({
    page: 1,
    pageSize: 10,
    kind: 'all',
    status: 'all',
  });
  const change = (update: Partial<typeof query>) =>
    setQuery((current) => ({ ...current, page: 1, ...update }));
  const parameters = new URLSearchParams(
    Object.entries(query).map(([key, value]) => [key, String(value)]),
  );
  const activity = useSWR<Page<ActivityJob>>(
    `/api/activity?${parameters}`,
    api,
    { refreshInterval: 3000, keepPreviousData: true },
  );
  const [selected, setSelected] = useState<string | null>(null);
  const detail = useSWR<CleanupJob>(
    selected ? `/cleanup/jobs/${selected}` : null,
    api,
    { refreshInterval: (data) => (data && isRunning(data.status) ? 1000 : 0) },
  );
  const error = activity.error;
  const jobs = (activity.data?.items || []).map((job) => ({
    ...job,
    label:
      job.kind === 'scan'
        ? 'Project scan'
        : job.dryRun
          ? 'Cleanup preview'
          : 'Dependency cleanup',
    amount:
      job.kind === 'scan'
        ? `${job.totalNodeModulesFound || 0} folders found`
        : `${bytes(job.spaceReclaimed)} ${job.dryRun ? 'potential' : 'recovered'}`,
  }));
  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[.14em] text-primary">
            WORKSPACE / JOB HISTORY
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Activity</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Scan and cleanup jobs, with individual folder results.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void activity.mutate();
          }}
        >
          <RefreshCw size={15} />
          Refresh
        </Button>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-destructive"
        >
          {error.message}
        </p>
      )}
      <section className="overflow-hidden rounded-lg border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <h2 className="font-semibold">Job history</h2>
          <div className="flex flex-wrap gap-3">
            <select
              aria-label="Activity type"
              value={query.kind}
              onChange={(event) => change({ kind: event.target.value })}
              className="h-9 rounded-md border bg-card px-2 text-sm"
            >
              <option value="all">All jobs</option>
              <option value="scan">Scans</option>
              <option value="cleanup">Cleanups & previews</option>
            </select>
            <select
              aria-label="Activity status"
              value={query.status}
              onChange={(event) => change({ status: event.target.value })}
              className="h-9 rounded-md border bg-card px-2 text-sm"
            >
              {['all', 'pending', 'active', 'completed', 'failed'].map(
                (status) => (
                  <option key={status} value={status}>
                    {status === 'all'
                      ? 'All statuses'
                      : status[0].toUpperCase() + status.slice(1)}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>
        {!activity.data && !error ? (
          <p role="status" className="p-8 text-sm text-muted-foreground">
            Loading activity…
          </p>
        ) : jobs.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <Activity
              size={30}
              strokeWidth={1.5}
              className="mb-4 text-muted-foreground"
            />
            <h2 className="font-medium">No jobs yet.</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Scan a project to start recording activity.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {jobs.map((job) => (
              <article
                key={job.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <h2 className="text-sm font-medium">{job.label}</h2>
                    <StatusBadge status={job.status} />
                  </div>
                  <p
                    className="mt-2 truncate font-mono text-xs text-muted-foreground"
                    title={job.paths.join(', ')}
                  >
                    {job.paths.join(', ')}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {date(job.createdAt)} · {job.amount}
                  </p>
                  {job.error && (
                    <p className="mt-2 text-sm text-destructive">{job.error}</p>
                  )}
                </div>
                {job.kind === 'cleanup' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelected(job.id)}
                  >
                    View results
                  </Button>
                )}
              </article>
            ))}
          </div>
        )}
        <Pagination
          {...(activity.data || {
            page: 1,
            pageSize: query.pageSize,
            total: 0,
            totalPages: 1,
          })}
          label="Jobs"
          disabled={activity.isLoading}
          onPageChange={(page) => change({ page })}
          onPageSizeChange={(pageSize) => change({ pageSize })}
        />
      </section>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Cleanup results</DialogTitle>
            <DialogDescription>
              Individual folder outcomes for this job.
            </DialogDescription>
          </DialogHeader>
          {detail.error && (
            <p role="alert" className="text-sm text-destructive">
              {detail.error.message}
            </p>
          )}
          {detail.isLoading && <p role="status">Loading results…</p>}
          {detail.data && (
            <div className="space-y-4">
              <StatusBadge status={detail.data.status} />
              {detail.data.error && (
                <p className="text-sm text-destructive">{detail.data.error}</p>
              )}
              {detail.data.results?.map((result) => (
                <div key={result.path} className="rounded-lg border p-3">
                  <p className="break-all font-mono text-xs">{result.path}</p>
                  <p className="mt-2 text-sm">
                    {result.success
                      ? `${bytes(result.sizeReclaimed)} ${detail.data?.dryRun ? 'potential' : 'recovered'}`
                      : result.error}
                  </p>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

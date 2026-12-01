'use client';

import { useEffect, useRef, useState } from 'react';
import useSWR from 'swr';
import { CheckCircle2, LoaderCircle, ShieldCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { api } from '@/lib/api';
import { bytes, isRunning } from '@/lib/format';
import type { CleanupJob, Project, ScanResult } from '@/lib/types';
import { StatusBadge } from './status-badge';

export function CleanupDialog({
  projects,
  onClose,
  onComplete,
}: {
  projects: Project[];
  onClose: () => void;
  onComplete: () => Promise<void>;
}) {
  const [jobId, setJobId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState('');
  const { data: job, error: pollingError } = useSWR<CleanupJob>(
    jobId ? `/cleanup/jobs/${jobId}` : null,
    api,
    {
      refreshInterval: (data) => (data && !isRunning(data.status) ? 0 : 1000),
      revalidateOnFocus: true,
    },
  );
  const running = pending || !!(job && isRunning(job.status));
  const completed = job?.status === 'completed';
  const canDelete = completed && job.dryRun && (job.results?.length ?? 0) > 0;

  const notifiedJob = useRef<string | null>(null);
  useEffect(() => {
    if (job && !isRunning(job.status) && notifiedJob.current !== job.id) {
      notifiedJob.current = job.id;
      void onComplete();
    }
  }, [job, onComplete]);

  async function preview() {
    setPending(true);
    setError('');
    try {
      const scans = await Promise.all(
        projects.map((project) =>
          api<ScanResult[]>(
            `/scanner/results?jobId=${encodeURIComponent(project.lastScanId!)}`,
          ),
        ),
      );
      const targetPaths = [
        ...new Set(scans.flat().map((result) => result.path)),
      ];
      if (targetPaths.length === 0)
        throw new Error(
          'No node_modules folders in these scans. Scan the projects again first.',
        );
      const created = await api<CleanupJob>('/cleanup/jobs', {
        strategy: 'specific',
        targetPaths,
        dryRun: true,
      });
      setJobId(created.id);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Preview failed');
    } finally {
      setPending(false);
    }
  }
  async function remove() {
    if (!canDelete || !acknowledged) return;
    setPending(true);
    setError('');
    try {
      const created = await api<CleanupJob>('/cleanup/jobs', {
        strategy: 'specific',
        targetPaths: job.targetPaths,
        dryRun: false,
      });
      setJobId(created.id);
      setAcknowledged(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Cleanup failed');
    } finally {
      setPending(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !running) onClose();
      }}
    >
      <DialogContent
        className="max-h-[85dvh] overflow-y-auto sm:max-w-xl"
        onInteractOutside={(event) => {
          if (running) event.preventDefault();
        }}
      >
        <DialogHeader>
          <div className="mb-2 flex size-9 items-center justify-center rounded-md bg-accent text-primary">
            <ShieldCheck size={22} />
          </div>
          <DialogTitle>Review dependency cleanup</DialogTitle>
          <DialogDescription>
            Review dependency folders for {projects.length} selected project
            {projects.length === 1 ? '' : 's'}. Your source files and lockfiles
            stay in place.
          </DialogDescription>
        </DialogHeader>
        {!jobId && (
          <>
            <div className="space-y-2 rounded-lg border p-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="flex justify-between gap-4 text-sm"
                >
                  <span className="truncate">{project.name}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {bytes(project.nodeModulesSize)}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Start with a preview to measure the exact folders. No files are
              deleted during preview.
            </p>
          </>
        )}
        {jobId && !job && !pollingError && (
          <p role="status" className="flex items-center gap-2 text-sm">
            <LoaderCircle size={16} className="animate-spin" /> Loading job…
          </p>
        )}
        {job && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-muted p-4">
              <div>
                <p className="text-xs text-muted-foreground">
                  {job.dryRun
                    ? 'Potential space to recover'
                    : 'Space recovered'}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">
                  {bytes(job.spaceReclaimed)}
                </p>
              </div>
              <StatusBadge status={job.status} />
            </div>
            {isRunning(job.status) && (
              <p
                role="status"
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <LoaderCircle size={16} className="animate-spin" />
                {job.dryRun
                  ? 'Measuring folders…'
                  : 'Removing dependency folders…'}
              </p>
            )}
            <div className="max-h-52 space-y-3 overflow-y-auto">
              {job.results?.map((result) => (
                <div key={result.path} className="rounded-lg border p-3">
                  <p className="break-all font-mono text-xs">{result.path}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {result.success
                      ? bytes(result.sizeReclaimed)
                      : result.error}
                  </p>
                </div>
              ))}
            </div>
            {job.error && (
              <p role="alert" className="text-sm text-destructive">
                {job.error}
              </p>
            )}
            {canDelete && (
              <>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Deletion is permanent. You can reinstall dependencies with
                  your package manager. Folder contents may change after this
                  preview.
                </p>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm">
                  <Checkbox
                    checked={acknowledged}
                    onCheckedChange={(value) => setAcknowledged(value === true)}
                    className="mt-0.5"
                  />
                  I reviewed these folders and want to permanently delete their
                  dependencies.
                </label>
              </>
            )}
            {completed && !job.dryRun && (
              <p
                role="status"
                className="flex items-center gap-2 text-sm text-primary"
              >
                <CheckCircle2 size={18} /> Cleanup complete. Rescan your
                projects to update storage totals.
              </p>
            )}
          </div>
        )}
        {(error || pollingError) && (
          <p role="alert" className="text-sm text-destructive">
            {error || pollingError.message}{' '}
            {pollingError &&
              'The job may still be running. Check Activity before starting another cleanup.'}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={running}>
            Close
          </Button>
          {!jobId && (
            <Button onClick={preview} disabled={pending}>
              {pending ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <ShieldCheck size={16} />
              )}
              Preview cleanup
            </Button>
          )}
          {canDelete && (
            <Button
              variant="destructive"
              disabled={!acknowledged || pending}
              onClick={remove}
            >
              <Trash2 size={16} />
              Delete {job.targetPaths.length} folder
              {job.targetPaths.length === 1 ? '' : 's'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

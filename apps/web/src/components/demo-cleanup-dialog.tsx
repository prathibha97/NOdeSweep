'use client';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { bytes } from '@/lib/format';
import type { Project } from '@/lib/types';

export function DemoCleanupDialog({
  projects,
  onClose,
}: {
  projects: Project[];
  onClose: () => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sample cleanup preview</DialogTitle>
          <DialogDescription>
            This preview uses fictional projects. No files on your computer are
            accessed or removed.
          </DialogDescription>
        </DialogHeader>
        <p className="font-mono text-3xl">
          {bytes(
            projects.reduce((sum, project) => sum + project.nodeModulesSize, 0),
          )}
          <span className="ml-2 font-sans text-sm text-muted-foreground">
            sample storage
          </span>
        </p>
        <ul className="divide-y">
          {projects.map((project) => (
            <li key={project.id} className="py-3">
              <p className="break-all font-mono text-xs">
                {project.path}/node_modules
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {bytes(project.nodeModulesSize)} · source and lockfiles kept
              </p>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Close preview
          </Button>
          <Button asChild>
            <Link href="/#get-started">Run locally to clean up</Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

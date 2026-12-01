'use client';
import { useState } from 'react';
import { FolderOpen, FolderSearch, LoaderCircle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { api } from '@/lib/api';
import type { Project } from '@/lib/types';

export function DiscoverDialog({
  onComplete,
}: {
  onComplete: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState('');
  const [pending, setPending] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [error, setError] = useState('');
  const [found, setFound] = useState<number | null>(null);
  async function browse() {
    setBrowsing(true);
    setError('');
    setFound(null);
    try {
      const selected = await api<{ path: string | null }>(
        '/projects/pick-folder',
        {},
      );
      if (selected.path) setPath(selected.path);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Could not open folder picker',
      );
    } finally {
      setBrowsing(false);
    }
  }
  async function discover(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    setFound(null);
    try {
      const projects = await api<Project[]>('/projects/detect', {
        basePath: path.trim(),
      });
      setFound(projects.length);
      await onComplete();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Discovery failed');
    } finally {
      setPending(false);
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!pending && !browsing) {
          setOpen(value);
          setError('');
          setFound(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus size={16} /> Discover projects
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
            <FolderSearch size={22} />
          </div>
          <DialogTitle>Find your projects</DialogTitle>
          <DialogDescription>
            Choose a folder on this computer. NodeSweep finds projects inside
            it, including nested workspace projects, up to five levels deep.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={discover} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="discovery-path" className="text-sm font-medium">
              Folder path
            </label>
            <Button
              type="button"
              variant="outline"
              className="w-full justify-start"
              onClick={() => void browse()}
              disabled={pending || browsing}
            >
              {browsing ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <FolderOpen size={16} />
              )}
              {browsing ? 'Choosing folder…' : 'Browse folders'}
            </Button>
            {browsing && (
              <p role="status" className="text-xs text-muted-foreground">
                Choose a folder in the system dialog, or cancel to return here.
              </p>
            )}
            <Input
              id="discovery-path"
              placeholder="/Users/you/Developer"
              value={path}
              onChange={(event) => setPath(event.target.value)}
              required
              disabled={pending || browsing}
            />
            <p className="text-xs text-muted-foreground">
              Folders are read locally. Dependencies and hidden folders are
              skipped.
            </p>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {found !== null && (
            <p role="status" className="rounded-lg bg-accent p-3 text-sm">
              {found === 0
                ? 'No projects found. Try a different folder.'
                : `${found} project${found === 1 ? '' : 's'} found and added to your workspace. Existing projects are kept.`}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending || browsing}
            >
              Done
            </Button>
            <Button disabled={pending || browsing || !path.trim()}>
              {pending ? (
                <LoaderCircle className="animate-spin" size={16} />
              ) : (
                <FolderSearch size={16} />
              )}
              {pending ? 'Finding projects…' : 'Find projects'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

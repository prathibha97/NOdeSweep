'use client';
import useSWR from 'swr';
import { Boxes, LoaderCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { api } from '@/lib/api';
import { bytes } from '@/lib/format';
import type { Analysis, Project } from '@/lib/types';

export function AnalysisDialog({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const { data, error, isLoading } = useSWR<Analysis>(
    project ? `/analysis/projects/${project.id}` : null,
    (path) => api(path, {}),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );
  return (
    <Dialog
      open={!!project}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{project?.name} dependencies</DialogTitle>
          <DialogDescription>
            Direct installed dependencies from the latest scan. Usage checks are
            suggestions to review before changing your project.
          </DialogDescription>
        </DialogHeader>
        {isLoading && (
          <p
            role="status"
            className="flex items-center gap-2 py-8 text-sm text-muted-foreground"
          >
            <LoaderCircle size={18} className="animate-spin" /> Analyzing
            dependencies…
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error.message}
          </p>
        )}
        {data && (
          <div className="space-y-6">
            <section>
              <h3 className="mb-3 text-sm font-semibold">
                Heaviest dependencies
              </h3>
              {data.heaviestDependencies.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No installed dependency measurements found.
                </p>
              ) : (
                <div className="divide-y">
                  {data.heaviestDependencies.map((dep) => (
                    <div
                      key={dep.name}
                      className="flex items-center gap-3 py-3"
                    >
                      <Boxes
                        size={16}
                        className="shrink-0 text-muted-foreground"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {dep.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {dep.version}
                        </p>
                      </div>
                      <span className="text-sm tabular-nums">
                        {bytes(dep.size)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="rounded-lg border bg-muted/50 p-4">
              <h3 className="text-sm font-semibold">
                {data.unusedDependencies.length} potentially unused ·{' '}
                {data.duplicatedDependencies.length} version conflicts
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Import detection can miss build tools, configuration, and
                runtime usage. Nothing is removed by this analysis.
              </p>
              {data.unusedDependencies.length > 0 && (
                <p className="mt-3 break-words font-mono text-xs">
                  {data.unusedDependencies.map((dep) => dep.name).join(', ')}
                </p>
              )}
            </section>
            {data.optimizationSuggestions.map((suggestion) => (
              <section key={suggestion.type}>
                <h3 className="text-sm font-semibold">{suggestion.type}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {suggestion.description}
                </p>
              </section>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

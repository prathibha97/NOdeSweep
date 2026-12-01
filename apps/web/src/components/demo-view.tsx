'use client';
import Link from 'next/link';
import { ProjectExplorer } from './project-explorer';
import { demoPackages, demoProjects } from '@/lib/demo-data';
import { useProjectQuery } from '@/lib/use-project-query';
import { bytes } from '@/lib/format';
import { Button } from './ui/button';

const noAction = async () => {};
export function DemoView() {
  const { query, update } = useProjectQuery();
  const filtered = demoProjects
    .filter((project) =>
      `${project.name} ${project.path}`.includes(query.search.toLowerCase()),
    )
    .sort((a, b) =>
      query.sort === 'name'
        ? a.name.localeCompare(b.name)
        : query.sort === 'recent'
          ? Date.parse(b.lastScanDate!) - Date.parse(a.lastScanDate!)
          : b.nodeModulesSize - a.nodeModulesSize,
    );
  const totalPages = Math.max(1, Math.ceil(filtered.length / query.pageSize));
  const page = Math.min(query.page, totalPages);
  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 font-mono text-xs text-primary">
            SAMPLE WORKSPACE / NO INSTALL REQUIRED
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Try a lighter workspace.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Inspect projects, turn the page, and preview a cleanup. These{' '}
            {demoProjects.length} fictional projects use{' '}
            {bytes(
              demoProjects.reduce(
                (sum, project) => sum + project.nodeModulesSize,
                0,
              ),
            )}{' '}
            of sample storage. Nothing touches your filesystem.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/#get-started">Run on your machine</Link>
        </Button>
      </div>
      <ProjectExplorer
        demo
        demoPackages={demoPackages}
        projects={filtered.slice(
          (page - 1) * query.pageSize,
          page * query.pageSize,
        )}
        pagination={{
          page,
          pageSize: query.pageSize,
          total: filtered.length,
          totalPages,
        }}
        query={query}
        onQueryChange={update}
        largestSize={demoProjects[0].nodeModulesSize}
        scanning={null}
        onScan={noAction}
        onRefresh={noAction}
      />
    </div>
  );
}

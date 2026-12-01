# NodeSweep

A developer utility for understanding and managing `node_modules` storage, with a portfolio landing page and a read-only interactive demo. Discover Node.js projects, measure their dependencies, review analysis, and preview cleanup before deleting anything.

## Stack and structure

- **Turborepo + pnpm workspaces** orchestrate development, builds, type checks, and tests with a single lockfile.
- **apps/api** — NestJS 10, TypeORM, SQLite. Existing backend and regression tests.
- **apps/web** — Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Lucide icons, and SWR.

UI components live with the web app. API access and frontend response types live in `apps/web/src/lib`. No shared package is needed yet; extract one when there is a real second consumer.

## Start locally

Requires Node.js 20.19+ (Node 22 recommended) and pnpm 10.11.0, pinned in `package.json`.

```sh
corepack enable
pnpm install
pnpm dev
```

- Landing page: [127.0.0.1:3000](http://127.0.0.1:3000)
- Interactive demo: [127.0.0.1:3000/demo](http://127.0.0.1:3000/demo)
- Local workspace: [127.0.0.1:3000/workspace](http://127.0.0.1:3000/workspace)
- Job history: [127.0.0.1:3000/workspace/activity](http://127.0.0.1:3000/workspace/activity)
- API: [127.0.0.1:3001](http://127.0.0.1:3001)
- Swagger: [127.0.0.1:3001/api-docs](http://127.0.0.1:3001/api-docs)

The web app proxies `/backend/*` to the API. Both apps bind to loopback. No hosted services or API keys are required.

Optional app configuration:

```sh
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

`apps/api/.env`: `PORT`, `HOST`, and `DATABASE_FILE`. The default database is `nodesweep.db` at the repository root, preserving the previous checkout's database. Relative database paths are resolved from `apps/api`. `apps/web/.env.local`: `API_URL` defaults to `http://127.0.0.1:3001`; restart Next.js after changing it. If you change the API port, update `API_URL` too.

To run just one app: `pnpm --filter @nodesweep/api dev` or `pnpm --filter @nodesweep/web dev`.

## Portfolio presentation

The landing page introduces the problem, shows a sample explorer, explains the workflow and stack, and includes local setup instructions. `/demo` uses 18 fictional projects and exercises search, sorting, pagination, inspection, multi-page selection and a non-destructive cleanup preview. It makes **no backend requests**. Both pages work with the API offline.

The real application lives under `/workspace`. Existing `/projects` and `/activity` links redirect to the corresponding workspace views. Workspace pages are marked `noindex`; the homepage and demo have descriptive metadata, and `/opengraph-image` supplies a generated social preview. Configure `NEXT_PUBLIC_SITE_URL` before a public production build so social metadata uses the real origin.

To present the portfolio frontend, build/run `@nodesweep/web` on your chosen Next.js host. Keep the NestJS API and SQLite database on the local machine. A hosted demo does not gain access to a visitor's filesystem. Do not publish the filesystem API or expose a proxy to a private machine; real discovery and cleanup are local-only operations. These changes are local until committed/pushed and deployed.

## Frontend workflow

1. **Discover projects** — use Browse folders to select a location with the native system picker, or enter an absolute folder path. Existing project records are reused; nested workspace projects are included up to five levels deep.
2. **Scan** — measure a project or run sequential scans of all discovered projects. Search and sort projects by storage, name, or last scan. Project lists use API pagination with 10, 25 or 50 rows per page; changing search, sort or page size returns to page one. Cleanup selection persists across pages.
3. **Analyze** — select a scanned project and use Analyze in its details pane to review installed direct dependencies and potentially unused packages.
4. **Preview cleanup** — select scanned projects with dependency storage, then review the exact folders and measured bytes. No files are deleted during preview.
5. **Confirm deletion** — acknowledge the listed folders before deletion becomes available. Cleanup deletes only real `node_modules` directories. Source files and lockfiles are retained. Reinstall dependencies with your package manager when needed.
6. **Rescan** after cleanup to refresh project totals. Activity shows a paginated combined stream of scans and cleanups, with type/status filters, errors, and individual cleanup results. Preview bytes are excluded from recovered-space totals.

Loading, empty, validation, and API-offline states are included. The graphite and olive Storage explorer puts projects first, with proportional storage bars, a selected-project details pane, direct package measurements, and batch cleanup review. On mobile, details stack below the list and secondary columns are hidden.

## Checks

```sh
pnpm build
pnpm check-types
pnpm test
pnpm --filter @nodesweep/web exec playwright install chrome
pnpm test:e2e
```

The browser tests start the API on port 3101 and Next.js on port 3100. Those ports must be free. Stop `pnpm dev` before running browser tests; Next.js allows one development server per app directory. They use an in-memory SQLite database and temporary fixture folders, never the normal database or user projects. Chrome is used for browser tests. The GitHub Actions workflow runs the same checks.

`pnpm test` runs backend service integration tests and frontend API-boundary tests. `pnpm test:e2e` verifies discovery → scan → analysis → preview → confirmation → deletion → rescan, plus filtering, sorting, project inspection, API-offline handling, mobile overflow, cross-page demo selection, zero-API demo behavior and real project pagination. API tests cover ordering, invalid page parameters, empty/clamped pages, filtered counts and combined job paging. Builds and type checks are available for both apps through Turborepo.

## API

- `GET /projects/page?page=1&pageSize=10&search=&sort=size` returns active projects with `items`, `total`, `page`, `pageSize`, `totalPages` and filtered `summary` (`storage`, `largest`, `unscanned`). Sort accepts `size`, `name`, `recent`; name/path search matches literal text. Paging and sorting happen in SQLite.
- `GET /api/activity?page=1&pageSize=10&kind=all&status=all` returns the combined job stream with the same page metadata. Kind accepts `all`, `scan`, `cleanup`; status accepts `all`, `pending`, `active`, `completed`, `failed`. The union is paginated before job records are loaded.
- Pages are one-based; `pageSize` must be 1–100. Invalid input returns 400. Out-of-range pages clamp to the last page; empty results return page 1 of 1. Ordering has stable ID tie-breakers. The legacy array routes remain compatible, while the frontend uses paginated routes.
- Dashboard counts/sizes are SQL aggregates, and only the latest five jobs of each type are loaded.

Native folder selection uses `POST /projects/pick-folder` and runs on the API host (macOS system chooser, Windows folder dialog, or Zenity/KDialog on Linux). Cancel returns a null path. Picker requests are restricted to local callers and local browser origins.

Routes remain compatible: `/projects`, `/scanner/jobs`, `/scanner/results`, `/analysis/projects/:id`, `/cleanup/jobs`, and `/api/dashboard`. The Postman collection is retained at the repository root; its default API port is 3001. Cleanup defaults to `dryRun: true`. Destructive jobs require `dryRun: false`; `specific` and `all` accept only real `node_modules` targets without symlink ancestors.

## Limits and next steps

NodeSweep is a local tool. Authentication, allowed filesystem roots, durable job recovery/cancellation, trash/restore, and SQLite migrations are not implemented. Do not expose either app to a shared network without further work. Dependency usage and savings are heuristic; the scanner measures logical file bytes and skips symlinks, so pnpm shared stores and filesystem allocation may differ. Preview is a fresh measurement, not an immutable deletion plan; contents can change between preview and deletion.

See `ROADMAP.md` for the remaining backend and product work. The repository currently declares `UNLICENSED`; no MIT license file is present.

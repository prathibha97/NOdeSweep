# NOdeSweep

A personal backend project for inspecting and managing `node_modules` storage across Node.js projects, built with NestJS, TypeScript, TypeORM and SQLite.

## Branch and status

**The backend implementation is on `dev`.** The `main` source currently retains the initial NestJS scaffold. The implemented source modules below have been reviewed; the application has not been built or exercised as part of this documentation update. A React frontend and further revamp work are planned.

## Implemented source modules

- **Scanner:** finds `node_modules` folders, calculates directory sizes, reads filesystem timestamps and records package metadata and dependencies.
- **Projects:** CRUD operations, discovery via `package.json`, project scans and persisted scan summaries.
- **Analysis:** code for dependency-version comparisons, heavy-dependency summaries, import-pattern checks for potentially unused packages, a direct dependency tree and optimisation suggestions.
- **Cleanup:** persisted jobs/results, `all`, `specific`, `unused` and `older-than` strategies, plus a `dryRun` option.
- **Dashboard API:** project/storage totals, recent jobs, heaviest projects and aggregated dependency summaries.
- **API documentation:** Swagger configured at `/api-docs`.

## Local setup

```sh
git clone --branch dev https://github.com/prathibha97/NOdeSweep.git
cd NOdeSweep
npm install
```

Optionally create a development `.env`:

```dotenv
PORT=3000
DATABASE_FILE=nodesweep.local.db
```

`DATABASE_FILE` selects the SQLite file; the code's default is `nodesweep.db`. A separate local file avoids relying on the database committed in the repository. The configuration currently uses TypeORM schema synchronisation.

```sh
npm run dev
```

API: [localhost:3000](http://localhost:3000). Swagger: [localhost:3000/api-docs](http://localhost:3000/api-docs).

## API groups

| Group | Routes |
| --- | --- |
| Scanner | `POST /scanner/jobs`, `GET /scanner/jobs`, `GET /scanner/jobs/:id`, `GET /scanner/results` |
| Projects | `POST /projects`, `GET /projects`, `GET /projects/:id`, `PUT /projects/:id`, `DELETE /projects/:id`, `POST /projects/:id/scan`, `POST /projects/detect` |
| Analysis | `POST /analysis/projects/:id`, `GET /analysis/projects/:id`, `GET /analysis` |
| Cleanup | `POST /cleanup/jobs`, `GET /cleanup/jobs`, `GET /cleanup/jobs/:id` |
| Dashboard | `GET /api/dashboard`, `GET /api/top-heaviest-projects`, `GET /api/common-duplicated-dependencies` |

Creating scan and cleanup jobs starts their execution in the background. Creating a cleanup job can recursively delete directories. `dryRun` is optional and currently defaults to false; explicitly set it to true when evaluating cleanup. The current implementation still needs stronger path restrictions and authentication before it could be exposed as a hosted service.

## Current limitations

- There is no frontend in the inspected branch and no test files or CI workflow in its tree.
- Dependency analysis uses import-pattern heuristics and estimated savings; results are not proof that packages are unused or that particular savings will be realised.
- The current scan-results query does not load dependency relations, which the heavy/duplicate dependency calculations expect. That integration needs correction and tests.
- Total project size is estimated in the project service; disk-information failure uses a dummy fallback response. These values should not be presented as validated measurements.
- No performance, production-readiness or cleanup-safety claim is made from source inspection alone.

## Development

```sh
npm run build
```

Jest tooling and test scripts are configured; coverage still needs to be implemented. This documentation update did not execute scans, dependency analysis or cleanup operations.

## Structure

- `src/scanner/` — traversal, sizes and scan records.
- `src/projects/` — project records, discovery and scans.
- `src/analysis/` — dependency analysis.
- `src/cleanup/` — cleanup jobs and results.
- `src/api/` — dashboard summaries.
- `src/main.ts` — validation, CORS and Swagger bootstrap.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

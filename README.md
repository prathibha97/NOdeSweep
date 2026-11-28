# NOdeSweep

A personal project exploring `node_modules` storage analysis and cleanup for JavaScript/TypeScript projects.

## Current status

The repository currently contains a NestJS/TypeScript application scaffold. Its implemented endpoint is `GET /`, which returns `Hello World!`. The scanning, analysis, cleanup and dashboard functionality below is planned for the revamp.

## Planned functionality

- Find projects and their `node_modules` directories.
- Report disk usage and large dependency folders.
- Explore duplicate-dependency analysis.
- Add explicit confirmation before cleanup operations.
- Build a dashboard for reviewing scan results.

These are project goals, not currently available API endpoints. A database and React frontend are not yet implemented.

## Stack

- NestJS 10 and TypeScript.
- Node.js with the Nest Express platform.
- ESLint, Prettier and Jest configuration from the starter.

## Run locally

```sh
git clone https://github.com/prathibha97/NOdeSweep.git
cd NOdeSweep
npm install
npm run dev
```

The current server listens on [localhost:3000](http://localhost:3000). `src/main.ts` currently fixes the port at 3000.

## Available scripts

- `npm run dev` — start in watch mode.
- `npm run build` — compile the NestJS application.
- `npm run start:prod` — run the compiled application.

Test tooling is configured, but the inspected tree has no test files; automated coverage is still to be added. No application execution was performed during this documentation update.

## Structure

- `src/main.ts` — bootstrap and port.
- `src/app.module.ts` — root module.
- `src/app.controller.ts` and `src/app.service.ts` — starter endpoint.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

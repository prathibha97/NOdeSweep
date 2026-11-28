# NOdeSweep

A personal Node.js dependency-storage management project built with NestJS, TypeScript, TypeORM and SQLite.

## Implementation branch

The backend implementation is on **[dev](https://github.com/prathibha97/NOdeSweep/tree/dev)**. The `main` source currently retains the initial NestJS scaffold.

The development branch contains filesystem scanning and disk-usage measurement, project discovery, dependency-analysis code, cleanup jobs with a dry-run option, persisted job/results records and dashboard API endpoints. A React frontend is planned.

See the **[development README](https://github.com/prathibha97/NOdeSweep/blob/dev/README.md)** for current scope, setup, API routes and limitations.

## Get the implementation

```sh
git clone --branch dev https://github.com/prathibha97/NOdeSweep.git
cd NOdeSweep
npm install
npm run dev
```

Use the development README before exercising filesystem operations. Cleanup endpoints can delete directories; reviewing the code and explicitly setting `dryRun: true` is necessary when evaluating cleanup behavior. No cleanup jobs or application runtime checks were performed for this documentation update.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

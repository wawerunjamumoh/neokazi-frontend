# NeokaziFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.1.6.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Running with Docker

The app is served by its own Node/Express SSR server in the container, which
exposes `GET /health`. The production image builds `API_URL` into the bundle.

```bash
cp .env.example .env   # set API_URL (and HOST_PORT / IMAGE_TAG if needed)
docker compose up -d --build
docker compose ps      # wait for the container to report healthy
curl http://127.0.0.1:4000/health
```

The port is published on `127.0.0.1` so it should sit behind a host reverse proxy
that terminates TLS. Subsequent code changes need `docker compose build` to
produce a new image; `docker compose up` alone reuses the existing one.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

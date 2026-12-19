# CI/CD pipeline

## Jenkins delivery flow

```mermaid
flowchart LR
    Checkout --> Install[npm ci]
    Install --> Test[npm test]
    Test --> Build[npm run build]
    Build --> Skip[Docker stage logs skip]
    Skip --> Package[Create deployment ZIP]
    Package --> Archive[Archive with fingerprint]
    Archive --> Simulation[Deployment simulation]
```

| Stage | Current behavior |
| --- | --- |
| Checkout | Checks out the configured SCM revision |
| Install Dependencies | Restores dependencies from the committed npm lockfile |
| Run Tests | Runs Vitest frontend and backend tests |
| Build React App | Generates production frontend assets with Vite |
| Build Docker Image | Logs that image creation is skipped |
| Package Artifact | Creates and archives `deployment-package.zip` with Jenkins fingerprinting |
| Local Deployment Simulation | Logs a successful packaging simulation |

The ZIP includes production assets, Docker and Nginx configuration, package manifests, frontend source, tests, the API adapter, and build configuration. The Jenkins agent needs a compatible Node installation and the `zip` utility.

Jenkins stops subsequent normal stages when a command fails and reports success or failure in post-build messages. A webhook and Jenkins job must be configured externally to run this pipeline from GitHub pushes.

## GitHub Actions

The private source repository includes a Node Check workflow. Pushes and pull requests targeting `main` run on Ubuntu with Node 24 and npm caching.

1. Check out the repository.
2. Install dependencies with `npm ci`.
3. Run the test suite with `npm test`.
4. Build production assets with `npm run build`.

This workflow validates changes and has no deployment step. Branch protection is a repository configuration choice and is not asserted by this case study.

## Container packaging

The Dockerfile has a Node 24 Alpine build stage and an Nginx Alpine runtime stage. It serves the generated frontend. Jenkins image building requires a Docker-enabled agent and an implemented build step. A registry push and automated release remain future work.

## Validation evidence

The publication snapshot passed 23 local tests and a production build. Tests cover demo and live configuration modes, nested Jenkins paths, running-build normalization, safe upstream errors, dashboard state changes, and connection workflows. Live upstream interactions are mocked in tests.

See [engineering decisions](ENGINEERING.md) for reliability choices and [the gallery](GALLERY.md) for the demonstrated interface.

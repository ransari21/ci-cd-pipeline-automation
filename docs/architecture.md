# Architecture

## Build and release workflow

```text
GitHub push / webhook
  -> Jenkins checkout
  -> npm ci
  -> npm test
  -> npm run build
  -> Docker image step (currently skipped)
  -> Package and archive deployment-package.zip
  -> Local deployment simulation
```

Docker image building needs an agent connected to Docker. Uploading artifacts to Amazon S3 and deploying to Elastic Beanstalk are future integrations.

## Dashboard data flow

```text
React dashboard
  -> GET /api/jenkins/latest-build
  -> Vite proxy (development / preview)
  -> Express API :3001
  -> Jenkins /job/<job>/lastBuild/api/json
```

Express reads Jenkins connection settings and credentials from the backend environment. It supports nested job paths, times out upstream requests after eight seconds, maps active builds to RUNNING, and returns a small JSON response without upstream error details.

By default, missing credentials return an explicitly labeled demo fixture instead of a configuration error. `JENKINS_MODE=live` disables that fallback; `demo` forces the fixture. Once credentials exist, errors from Jenkins remain errors. Demo responses have no live URL or timestamp. The frontend labels sample metrics, provides success/running/failure previews, pauses automatic polling, and offers a connection setup dialog. Preview buttons only change local presentation and do not execute jobs.

The dashboard fetches on mount and supports manual refresh plus optional polling every 30 seconds while visible. It aborts obsolete requests, cancels polling when unmounted, and labels the last successful response when a refresh fails. The workflow cards show configured, planned, or simulated steps; no per-stage execution API is integrated.

The architecture popup uses a native dialog for modal behavior, Escape dismissal, focus containment, and focus restoration. CSS includes mobile layouts, visible keyboard focus, and reduced-motion support.

## Production boundary

The Dockerfile builds React assets with Node.js 24 and serves them with Nginx. It does not run Express. A full production installation must run the API separately and proxy `/api/` to that service on the same public origin. Configure secrets through the service environment. Authentication and rate limiting are needed before publishing the monitoring API beyond a trusted network.

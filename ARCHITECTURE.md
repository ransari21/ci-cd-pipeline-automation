# System architecture

## Runtime monitoring

```mermaid
flowchart LR
    User[Developer or operator] --> UI[React dashboard]
    UI -->|GET latest build| Proxy[Vite API proxy in development]
    Proxy --> API[Express Jenkins adapter]
    Env[Backend environment secrets] --> API
    API -->|Authenticated read with 8-second timeout| Jenkins[Jenkins latest-build JSON API]
    Jenkins --> API
    API -->|Normalized build response| UI
    Fixture[Explicit demo fixture] --> API
```

The browser requests `/api/jenkins/latest-build`. Express constructs a Jenkins job path from individually encoded folder segments, authenticates with backend environment credentials, and returns build number, result, duration, timestamp, URL, and artifact name.

Jenkins credentials stay in the backend. The response disables caching and omits upstream error bodies. Active builds become `RUNNING`, with elapsed duration computed from the build timestamp.

## Connection modes

| Mode | Behavior |
| --- | --- |
| Auto | Uses the demo fixture until both credential fields exist, then queries Jenkins |
| Demo | Always returns the labeled sample fixture |
| Live | Requires credentials and returns a configuration error if they are absent |

A configured Jenkins failure returns an error. Demo responses have no live timestamp or Jenkins URL. The frontend pauses automatic polling while demo mode is active.

## Frontend lifecycle

The dashboard loads on mount and supports manual refresh. Optional polling runs every 30 seconds while the page is visible. A new fetch aborts the previous request. Cleanup cancels outstanding work. Failed refreshes preserve the last successful build and label the connection interruption.

Native dialogs provide modal focus handling and Escape dismissal. Demo scenario buttons change presentation locally and do not execute Jenkins jobs.

## Build and hosting boundary

```mermaid
flowchart TB
    Source[GitHub source] --> CI[GitHub Actions test and build]
    Source -->|Configured webhook| Pipeline[Jenkins pipeline]
    Pipeline --> ZIP[Archived deployment ZIP]
    Source --> Docker[Multi-stage Dockerfile]
    Docker --> Nginx[Nginx frontend assets]
    Nginx -. Production API proxy required .-> Backend[Separately hosted Express service]
    Backend --> Jenkins[Jenkins server]
```

The Dockerfile builds frontend assets with Node 24 and serves them with Nginx. Its current Nginx configuration handles client routing. Hosting Express and routing `/api` to it are deployment integration work. Jenkins includes a skipped Docker stage and a simulated deployment stage.

## Trust boundaries and next work

Environment files are excluded from version control and the Docker build context. The API allows the configured frontend origin. A public installation should add authentication, authorization, and rate limiting, and store secrets in its hosting environment.

Per-stage live telemetry, build triggering, multiple-job history, and cloud releases are future extensions. This version focuses on read-only latest-build monitoring.

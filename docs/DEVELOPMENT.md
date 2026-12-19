# Jenkins Pipeline Dashboard

A React dashboard and Express API for monitoring the latest Jenkins build. The Jenkinsfile checks out the app, installs dependencies, runs tests, builds production assets, and archives a deployment ZIP.

## What works today

- Latest Jenkins build number, result, elapsed time or duration, artifact name, and build link.
- A clearly labeled demo workspace when Jenkins credentials are missing, with successful, running, and failed build previews.
- A connection setup dialog with example settings and a live connection check.
- Manual refresh and optional 30-second polling while the page is visible.
- Loading, disconnected, and retry states. The last known build stays visible after a failed refresh.
- Responsive workflow cards and a keyboard-accessible architecture dialog.
- Backend-only Jenkins credentials, bounded upstream requests, and readable errors.
- Vitest/React Testing Library tests, a multi-stage Dockerfile, and GitHub Actions checks.

The workflow cards describe the Jenkinsfile; they are **not live stage results**. The Docker image stage currently logs a skip message. Deployment is a local simulation. S3 uploads and Elastic Beanstalk deployment are not implemented.

## Run locally

Use Node.js 24 or newer. Docker and GitHub Actions use Node.js 24.

```sh
npm ci
```

Start the demo immediately with `npm start`, then open **http://localhost:5173**. No Jenkins account is needed for the sample workspace. Demo stages and timings are illustrative; preview controls never trigger a Jenkins build.

To enable live builds, use **Connect Jenkins** in the dashboard. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`) and fill in your Jenkins username and a replacement API token:

```dotenv
JENKINS_MODE=auto
JENKINS_URL=http://localhost:8081
JENKINS_JOB=learn-jenkins-app
JENKINS_USER=your-jenkins-username
JENKINS_TOKEN=your-api-token
PORT=3001
FRONTEND_ORIGIN=http://localhost:5173
API_PROXY_TARGET=http://localhost:3001
```

For a job in folders, set `JENKINS_JOB=folder-name/job-name`. The Jenkins user needs permission to read the job and its builds.

```sh
npm run dev:full
```

Open **http://localhost:5173**. Vite forwards `/api` to the backend on port 3001. Restart the app after editing `.env`, then select **Check connection**. Real build data requires a reachable Jenkins instance with at least one build.

`JENKINS_MODE=auto` uses demo data until both credentials are set, then requests real Jenkins data. `demo` always uses samples; `live` requires credentials and never falls back. Configured Jenkins connection errors remain errors rather than being replaced by sample successes. Demo mode pauses polling; **Check connection** requests the current source again.

The original project included a hardcoded API token. Revoke that token in Jenkins and generate a replacement. Keep credentials in `.env` or deployment secrets; never put them in `VITE_` variables, which are exposed to the browser. Environment files are excluded from Git and Docker build context.

## Commands

| Command            | Purpose                                                           |
| ------------------ | ----------------------------------------------------------------- |
| `npm start`        | Start the frontend and backend together, with automatic demo mode |
| `npm run dev:full` | Start the frontend and backend together                           |
| `npm run dev`      | Start only the Vite frontend                                      |
| `npm run server`   | Start the API and load `.env` if present                          |
| `npm test`         | Run dashboard and API tests                                       |
| `npm run build`    | Generate production assets in `dist/`                             |
| `npm run preview`  | Preview the production frontend; start the API separately         |
| `npm audit`        | Check the dependency lockfile for known advisories                |

## API

`GET /api/jenkins/latest-build`

```json
{
  "mode": "live",
  "buildNumber": 24,
  "status": "SUCCESS",
  "duration": 7500,
  "timestamp": 1735689600000,
  "artifact": "deployment-package.zip",
  "url": "http://localhost:8081/job/learn-jenkins-app/24/"
}
```

Active builds use `RUNNING`, and their duration is elapsed time in milliseconds. Demo responses include `mode: "demo"`, a null timestamp, and no Jenkins URL. Live responses include `mode: "live"`. Missing credentials in forced live mode return HTTP 503. Jenkins connection, permission, and missing-job/build errors return HTTP 502 with a readable error message. The API does not forward Jenkins response bodies or credentials to the browser.

## Jenkins

Use an agent with Node.js 24+, npm, and `zip` available. Configure the repository as a Pipeline using its Jenkinsfile. Enable the GitHub webhook trigger if you want push-triggered builds and point your GitHub webhook at `https://<your-jenkins-host>/github-webhook/`.

Pipeline stages:

1. Checkout source using `checkout scm`.
2. Install locked dependencies using `npm ci`.
3. Run `npm test`.
4. Build the React app using `npm run build`.
5. Log that Docker image creation is skipped until a Docker agent is configured.
6. Package and archive `deployment-package.zip`.
7. Log the local deployment simulation.

The archive includes source, tests, API, build configuration, and production assets. It excludes local environment files.

## Docker and production hosting

```sh
docker build -t learn-jenkins-app .
docker run --rm -p 8080:80 learn-jenkins-app
```

Open http://localhost:8080. This container serves the **frontend only** using Nginx. For live monitoring in production, run `server.js` as a separate backend service and configure your reverse proxy to forward `/api/` to it. Vite's proxy only applies to local development and preview. Keep the API on a trusted network or behind authentication before exposing it publicly.

## Project layout

```text
src/App.jsx                  Dashboard, polling, connection states, dialog
src/components/StageCard.jsx Workflow definition card
src/data.js                  Workflow descriptions
src/styles.css               Responsive dashboard styles
server.js                    Configurable Jenkins API adapter
.env.example                 Backend and local proxy settings
tests/                       Dashboard and API tests
Jenkinsfile                  Build, test, package, simulation
.github/workflows/           GitHub test/build checks
Dockerfile / nginx.conf      Frontend container
```

See [docs/architecture.md](architecture.md) for the data flow and current integration boundaries.

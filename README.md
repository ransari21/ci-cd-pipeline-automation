# CI/CD Pipeline Automation

**A Jenkins build dashboard that connects delivery automation with clear, actionable build monitoring.**

Built by [Rayaan Ansari](https://github.com/ransari21). This portfolio case study presents the interface, architecture, engineering decisions, and validation. Application source is maintained in a private repository.

![Dashboard overview](assets/screenshots/01-overview.png)

## The problem

Build results are easier to act on when status, timing, artifacts, and connection health appear together. This project pairs a React monitoring interface with a small Express adapter for Jenkins and a repeatable test, build, and packaging pipeline.

## Explore the project

- [Screenshot gallery](GALLERY.md) covers desktop, mobile, setup, and failure recovery.
- [System architecture](ARCHITECTURE.md) explains runtime data flow and deployment boundaries.
- [CI/CD pipeline](PIPELINE.md) traces Jenkins stages and GitHub Actions validation.
- [Engineering decisions](ENGINEERING.md) discusses reliability, security, accessibility, and tradeoffs.

![Build-state walkthrough](assets/walkthrough.gif)

The walkthrough uses the application's labeled demo workspace. Stage timings and build scenarios are illustrative. Error screenshots use controlled local API failures. Live Jenkins connectivity is supported in code and covered by mocked API tests.

## What I built

| Area | Implementation |
| --- | --- |
| Monitoring interface | Build number, status, duration, artifact name, and Jenkins build link |
| Connection workflow | Setup guide, backend environment settings, and connection checks |
| Reliability | Request cancellation, visible-page polling, last successful data, and actionable failures |
| Jenkins integration | Backend credentials, nested job paths, eight-second timeout, and normalized responses |
| Delivery automation | Declarative Jenkins pipeline for dependency installation, tests, production build, and ZIP archiving |
| Continuous integration | GitHub Actions runs dependency installation, tests, and build on main pushes and pull requests |
| Packaging | Multi-stage Node 24 / Nginx Dockerfile for the frontend |
| Usability | Responsive layouts, keyboard-accessible native dialogs, visible focus, and reduced-motion styling |

## Technology

React 18, Vite 8, Express 5, Axios, Jenkins, GitHub Actions, Docker, Nginx, Vitest, and React Testing Library.

## Validation

- 23 tests passed across frontend behavior and the Express adapter.
- Production Vite build passed.
- Browser walkthrough completed with no JavaScript page errors.
- Mobile view checked at 390 px with no horizontal overflow.

Tests and screenshots were produced locally. Jenkins upstream behavior is tested with mocked responses. A real Jenkins run, Docker image build, and cloud deployment were outside this publication walkthrough.

## Current scope

The dashboard reads the latest build. Workflow cards describe configured stages, while demo controls preview illustrative states. Jenkins currently skips Docker image creation and simulates deployment. Amazon S3 and Elastic Beanstalk are planned integrations.

The Docker image serves frontend assets. A complete hosted installation needs the Express API and a same-origin API proxy, along with authentication and rate limiting for public access.

## Repository access

This public repository contains documentation, screenshots, and an animated walkthrough. The application source and build outputs are excluded. Source access for technical interviews can be discussed directly with the author.

Copyright © 2026 Rayaan Ansari. All rights reserved. No license is granted to reuse the materials or application code.

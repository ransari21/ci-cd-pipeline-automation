import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  Box,
  CheckCircle2,
  Clock3,
  GitBranch,
  Layers,
  Package,
  RefreshCw,
  PlugZap,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import StageCard from "./components/StageCard.jsx";
import BuildPreview from "./components/BuildPreview.jsx";
import ConnectionDialog from "./components/ConnectionDialog.jsx";
import { pipelineStages } from "./data.js";

function formatDuration(milliseconds) {
  if (!Number.isFinite(milliseconds)) return "—";
  const seconds = Math.max(0, milliseconds / 1000);
  return seconds < 60
    ? `${seconds.toFixed(1)}s`
    : `${Math.floor(seconds / 60)}m ${Math.floor(seconds % 60)}s`;
}

export default function App() {
  const [buildData, setBuildData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [previewStatus, setPreviewStatus] = useState("SUCCESS");
  const request = useRef(null);
  const dialog = useRef(null);
  const connectionDialog = useRef(null);
  const isDemo = buildData?.mode === "demo";
  const displayedBuild = isDemo
    ? {
        ...buildData,
        status: previewStatus,
        duration:
          previewStatus === "SUCCESS"
            ? 68400
            : previewStatus === "RUNNING"
              ? 33000
              : 33100,
        artifact: previewStatus === "SUCCESS" ? buildData.artifact : null,
      }
    : buildData;

  const fetchBuildData = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    try {
      const response = await fetch("/api/jenkins/latest-build", {
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data.error || "Could not fetch the latest build. Please try again.",
        );
      if (!Number.isInteger(data.buildNumber) || !data.status)
        throw new Error(
          "The API returned incomplete build data. Please try again.",
        );
      if (controller.signal.aborted) return;
      setBuildData(data);
      setError("");
      setUpdatedAt(new Date());
      return data.mode || "live";
    } catch (err) {
      if (!controller.signal.aborted)
        setError(
          err instanceof TypeError || err instanceof SyntaxError
            ? "Cannot reach the Jenkins API. Check that the backend is running and try again."
            : err.message,
        );
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBuildData();
    return () => request.current?.abort();
  }, [fetchBuildData]);

  useEffect(() => {
    if (!autoRefresh || isDemo) return;
    const interval = setInterval(() => {
      if (!document.hidden) fetchBuildData();
    }, 30_000);
    return () => clearInterval(interval);
  }, [autoRefresh, isDemo, fetchBuildData]);

  const status = displayedBuild?.status || "DISCONNECTED";
  const statusTone =
    status === "SUCCESS"
      ? "success"
      : status === "RUNNING"
        ? "running"
        : ["FAILURE", "ABORTED"].includes(status)
          ? "failure"
          : "neutral";

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">
            <Layers size={20} />
          </span>
          Pipeline<span className="brand-light"> / Jenkins</span>
        </a>
        <nav className="topbar-nav" aria-label="Dashboard navigation">
          <a href="#build-monitor">Overview</a>
          <a href="#pipeline">Workflow</a>
        </nav>
        <div className="workspace-actions">
          <span
            className={`workspace-label ${isDemo ? "demo-label" : buildData && !error ? "live-label" : ""}`}
          >
            <span className="connection-dot" />
            {loading && !buildData
              ? "Connecting"
              : isDemo
                ? "Demo workspace"
                : buildData && !error
                  ? "Live Jenkins"
                  : "Offline"}
          </span>
          <button
            className="button secondary connect-button"
            onClick={() => connectionDialog.current.showModal()}
          >
            <PlugZap size={15} />
            {isDemo || !buildData ? "Connect Jenkins" : "Connection setup"}
          </button>
        </div>
      </header>
      <main className="page">
        <section className="hero">
          <div>
            <p className="eyebrow">BUILD. TEST. DELIVER.</p>
            <h1>
              CI/CD Pipeline
              <br />
              <span className="hero-gradient">
                Automation Dashboard<span className="accent">.</span>
              </span>
            </h1>
            <p className="hero-copy">
              From a GitHub push to a release artifact. A clear view of your
              Jenkins builds and the workflow behind them.
            </p>
            <div className="hero-actions">
              <a className="button primary" href="#build-monitor">
                View latest build <ArrowDown size={16} />
              </a>
              <button
                className="button secondary"
                onClick={() => dialog.current.showModal()}
              >
                <Layers size={16} /> Architecture
              </button>
            </div>
            <div className="stack-tags">
              <span>
                <GitBranch size={13} />
                GitHub
              </span>
              <span>
                <Terminal size={13} />
                Jenkins
              </span>
              <span>
                <Box size={13} />
                Docker
              </span>
              <span>
                <Package size={13} />
                Release artifacts
              </span>
            </div>
          </div>
          <aside className="project-card" aria-label="Project overview">
            <div className="terminal-heading">
              <span>
                <Terminal size={15} /> PROJECT OVERVIEW
              </span>
              <span className="terminal-dots">•••</span>
            </div>
            <div className="project-body">
              <Box size={30} />
              <h2>learn-jenkins-app</h2>
              <p>Source code in. Release artifacts out.</p>
              <dl>
                <div>
                  <dt>Source</dt>
                  <dd>GitHub</dd>
                </div>
                <div>
                  <dt>Automation</dt>
                  <dd>Jenkins Pipeline</dd>
                </div>
                <div>
                  <dt>Artifact</dt>
                  <dd>Deployment ZIP</dd>
                </div>
                <div>
                  <dt>Deployment</dt>
                  <dd>
                    <span className="simulation-dot" /> Simulation
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </section>
        <section className="project-facts" aria-label="Workspace overview">
          <div>
            <span className="fact-icon">
              <GitBranch size={18} />
            </span>
            <div>
              <span>Repository</span>
              <strong>learn-jenkins-app</strong>
            </div>
            <span className="fact-detail">GitHub source</span>
          </div>
          <div>
            <span className="fact-icon">
              <Layers size={18} />
            </span>
            <div>
              <span>Workflow</span>
              <strong>Build, test & package</strong>
            </div>
            <span className="fact-detail">Jenkins Pipeline</span>
          </div>
          <div>
            <span className="fact-icon">
              <Activity size={18} />
            </span>
            <div>
              <span>Data source</span>
              <strong>
                {isDemo
                  ? "Demo preview"
                  : buildData && !error
                    ? "Live Jenkins API"
                    : loading
                      ? "Connecting…"
                      : "Awaiting connection"}
              </strong>
            </div>
            <span
              className={`fact-indicator ${isDemo ? "demo" : buildData && !error ? "live" : ""}`}
            />
          </div>
        </section>
        <section
          id="build-monitor"
          className="build-panel section"
          aria-labelledby="build-heading"
          aria-busy={loading}
        >
          <div className="panel-heading">
            <div>
              <p className="eyebrow">BUILD MONITOR</p>
              <div className="build-title">
                <h2 id="build-heading">Latest Jenkins build</h2>
                {isDemo && (
                  <span className="demo-badge">
                    <Sparkles size={11} />
                    Sample data
                  </span>
                )}
              </div>
            </div>
            <div className="build-controls">
              {!isDemo && (
                <label className="auto-refresh">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(event) => setAutoRefresh(event.target.checked)}
                  />{" "}
                  Auto-refresh · 30s
                </label>
              )}
              <button
                className="button secondary refresh-button"
                onClick={fetchBuildData}
                disabled={loading}
              >
                <RefreshCw size={15} className={loading ? "spin" : ""} />
                {loading
                  ? "Refreshing…"
                  : isDemo
                    ? "Check connection"
                    : "Refresh"}
              </button>
            </div>
          </div>
          {isDemo && (
            <div className="demo-notice">
              <span className="demo-notice-icon">
                <Sparkles size={18} />
              </span>
              <div>
                <strong>A preview of what’s possible.</strong>
                <p>
                  You’re viewing sample build data. Connect Jenkins whenever
                  you’re ready for live updates.
                </p>
              </div>
              <button
                className="text-button"
                onClick={() => connectionDialog.current.showModal()}
              >
                Connect Jenkins <ArrowUpRight size={15} />
              </button>
            </div>
          )}
          {error && (
            <div className="error-message" role="alert">
              <Activity size={18} />
              <div>
                <strong>
                  {buildData && !isDemo
                    ? "Connection interrupted"
                    : isDemo
                      ? "Connection check unsuccessful"
                      : "Jenkins is not connected"}
                </strong>
                <p>
                  {error}
                  {buildData && !isDemo
                    ? " Showing the last successful update."
                    : ""}
                </p>
              </div>
            </div>
          )}
          {!buildData && !error ? (
            <p className="loading-message" role="status">
              Connecting to Jenkins…
            </p>
          ) : null}
          {buildData ? (
            <>
              <dl className={`build-metrics metrics-${statusTone}`}>
                <div>
                  <dt>
                    <GitBranch size={15} /> Build number
                  </dt>
                  <dd>#{displayedBuild.buildNumber}</dd>
                </div>
                <div>
                  <dt>
                    <Activity size={15} /> Status
                  </dt>
                  <dd>
                    <span className={`status ${statusTone}`}>
                      <span />
                      {status}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>
                    <Clock3 size={15} />{" "}
                    {status === "RUNNING" ? "Elapsed time" : "Duration"}
                  </dt>
                  <dd>{formatDuration(displayedBuild.duration)}</dd>
                </div>
                <div>
                  <dt>
                    <Package size={15} /> Artifact
                  </dt>
                  <dd className="artifact-name">
                    {displayedBuild.artifact ||
                      (status === "FAILURE"
                        ? "Not generated"
                        : "No artifact yet")}
                  </dd>
                </div>
              </dl>
              {isDemo && (
                <BuildPreview
                  status={previewStatus}
                  onStatusChange={setPreviewStatus}
                />
              )}
              <div className="build-footer">
                <span>
                  {isDemo ? (
                    "Demo data · no live Jenkins connection"
                  ) : (
                    <>
                      {error ? "Last successful update" : "Updated"}{" "}
                      {updatedAt?.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </>
                  )}
                </span>
                {!isDemo && /^https?:\/\//i.test(buildData.url || "") && (
                  <a href={buildData.url} target="_blank" rel="noreferrer">
                    Open Jenkins build <ArrowUpRight size={15} />
                  </a>
                )}
                {isDemo && (
                  <span className="preview-footer-label">
                    Interactive preview <Sparkles size={12} />
                  </span>
                )}
              </div>
            </>
          ) : error ? (
            <div className="empty-state">
              <Terminal size={24} />
              <p>Your next build starts here.</p>
              <span>
                Connect your Jenkins instance to see build status, duration, and
                artifacts.
              </span>
              <button
                className="button secondary"
                onClick={() => connectionDialog.current.showModal()}
              >
                <PlugZap size={15} />
                Connection setup
              </button>
            </div>
          ) : null}
        </section>
        <section
          id="pipeline"
          className="section"
          aria-labelledby="workflow-heading"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE DELIVERY PROCESS</p>
              <h2 id="workflow-heading">One push. A repeatable workflow.</h2>
            </div>
            <span className="section-note">
              Workflow definition · not live stage results
            </span>
          </div>
          <div className="pipeline-grid">
            {pipelineStages.map((stage, index) => (
              <StageCard key={stage.name} stage={stage} index={index} />
            ))}
          </div>
        </section>
        <section className="architecture section">
          <div className="architecture-icon">
            <GitBranch size={24} />
          </div>
          <div>
            <p className="eyebrow">CONNECTED BY DESIGN</p>
            <h2>Source to release, with every step accounted for.</h2>
            <p>
              GitHub webhooks trigger Jenkins. The pipeline installs
              dependencies, tests the app, builds production files, and archives
              a deployment package. Docker builds and AWS deployment are next
              steps; the current pipeline simulates deployment.
            </p>
          </div>
          <button
            className="text-button"
            onClick={() => dialog.current.showModal()}
          >
            View architecture <ArrowUpRight size={16} />
          </button>
        </section>
        <footer className="page-footer">
          <span>
            <Layers size={14} /> learn-jenkins-app
          </span>
          <span>React + Jenkins + Docker</span>
        </footer>
      </main>
      <ConnectionDialog
        dialogRef={connectionDialog}
        onCheck={fetchBuildData}
        loading={loading}
      />
      <dialog
        ref={dialog}
        className="architecture-dialog"
        aria-labelledby="architecture-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        <div className="panel-heading">
          <div>
            <p className="eyebrow">SOURCE TO RELEASE</p>
            <h2 id="architecture-title">Architecture Diagram</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Close architecture"
            onClick={() => dialog.current.close()}
          >
            <X size={22} />
          </button>
        </div>
        <p className="dialog-copy">
          A GitHub push triggers the workflow defined in your Jenkinsfile.
        </p>
        <ol className="architecture-flow">
          {[
            "GitHub repository & webhook",
            "Jenkins checkout",
            "Install dependencies · npm ci",
            "Run automated tests · Vitest",
            "Build React application · Vite",
            "Package & archive deployment ZIP",
            "Local deployment simulation",
          ].map((step) => (
            <li key={step}>
              <CheckCircle2 size={18} />
              {step}
            </li>
          ))}
        </ol>
        <p className="dialog-note">
          Planned: Docker image builds, Amazon S3 uploads, and AWS Elastic
          Beanstalk deployment.
        </p>
      </dialog>
    </div>
  );
}

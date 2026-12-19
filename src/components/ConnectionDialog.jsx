import { useState } from "react";
import { ArrowUpRight, Check, Copy, PlugZap, RefreshCw, X } from "lucide-react";

const setup = `JENKINS_MODE=auto
JENKINS_URL=http://localhost:8081
JENKINS_JOB=learn-jenkins-app
JENKINS_USER=your-username
JENKINS_TOKEN=your-new-api-token`;

export default function ConnectionDialog({ dialogRef, onCheck, loading }) {
  const [copyStatus, setCopyStatus] = useState("");
  const [message, setMessage] = useState("");
  async function copySetup() {
    try {
      await navigator.clipboard.writeText(setup);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Select and copy the settings below.");
    }
  }
  async function checkConnection() {
    setMessage("");
    const mode = await onCheck();
    if (mode === "live") dialogRef.current.close();
    else
      setMessage(
        mode === "demo"
          ? "Demo is still active. Save your connection details and restart the backend, then check again."
          : "Connection unavailable. Confirm Jenkins and the backend are running, then try again.",
      );
  }
  return (
    <dialog
      ref={dialogRef}
      className="architecture-dialog connection-dialog"
      aria-labelledby="connection-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current.close();
      }}
    >
      <div className="connection-dialog-top">
        <span className="setup-icon">
          <PlugZap size={24} />
        </span>
        <button
          className="icon-button"
          aria-label="Close connection setup"
          onClick={() => dialogRef.current.close()}
        >
          <X size={20} />
        </button>
      </div>
      <div className="connection-dialog-copy">
        <p className="eyebrow">MAKE IT LIVE</p>
        <h2 id="connection-title">Connect your Jenkins workspace.</h2>
        <p>Keep exploring the demo, or bring your own pipeline into view.</p>
      </div>
      <ol className="setup-steps">
        <li>
          <span>1</span>
          <div>
            <h3>Create your local settings</h3>
            <p>
              Run this in the project folder if you don’t have a{" "}
              <code>.env</code> file yet.
            </p>
            <code className="setup-command">Copy-Item .env.example .env</code>
          </div>
        </li>
        <li>
          <span>2</span>
          <div>
            <h3>Add your Jenkins details</h3>
            <p>
              Edit <code>.env</code> with your URL, job, username, and a new API
              token. Credentials stay on the backend.
            </p>
            <div className="setup-code">
              <button
                className="copy-button"
                onClick={copySetup}
                aria-label="Copy example connection settings"
              >
                {copyStatus === "Copied" ? (
                  <Check size={14} />
                ) : (
                  <Copy size={14} />
                )}
                {copyStatus === "Copied" ? "Copied" : "Copy"}
              </button>
              <pre>{setup}</pre>
            </div>
            {copyStatus && (
              <span className="copy-status" role="status">
                {copyStatus}
              </span>
            )}
          </div>
        </li>
        <li>
          <span>3</span>
          <div>
            <h3>Restart, then check the connection</h3>
            <p>
              Stop the app and run <code>npm run dev:full</code>. Live data
              replaces the demo when Jenkins is reachable.
            </p>
          </div>
        </li>
      </ol>
      {message && (
        <p className="setup-feedback" role="status">
          {message}
        </p>
      )}
      <div className="connection-dialog-footer">
        <button
          className="button secondary"
          onClick={() => dialogRef.current.close()}
        >
          Continue exploring
        </button>
        <button
          className="button primary"
          onClick={checkConnection}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? "spin" : ""} />
          {loading ? "Checking…" : "Check connection"}
          <ArrowUpRight size={14} />
        </button>
      </div>
    </dialog>
  );
}

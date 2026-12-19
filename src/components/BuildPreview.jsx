import {
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  GitBranch,
  LoaderCircle,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { demoStages } from "../demoBuild.js";

const scenarios = [
  { value: "SUCCESS", label: "Successful", icon: CheckCircle2 },
  { value: "RUNNING", label: "Running", icon: LoaderCircle },
  { value: "FAILURE", label: "Failed", icon: XCircle },
];

export default function BuildPreview({ status, onStatusChange }) {
  return (
    <div className="build-preview">
      <div className="preview-toolbar">
        <span>
          <Sparkles size={14} /> Explore a sample run
        </span>
        <div
          className="scenario-switch"
          role="group"
          aria-label="Demo build scenario"
        >
          {scenarios.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              aria-label={`Preview ${label.toLowerCase()} build`}
              aria-pressed={status === value}
              onClick={() => onStatusChange(value)}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className={`run-summary ${status.toLowerCase()}`}>
        <span className="run-result-icon">
          {status === "SUCCESS" ? (
            <CheckCircle2 size={25} />
          ) : status === "RUNNING" ? (
            <LoaderCircle className="spin" size={25} />
          ) : (
            <XCircle size={25} />
          )}
        </span>
        <div>
          <h3>
            {status === "SUCCESS"
              ? "Ready for the next release."
              : status === "RUNNING"
                ? "A new release is taking shape."
                : "Caught before the release."}
          </h3>
          <p>
            {status === "SUCCESS"
              ? "Sample checks passed and the artifact is ready."
              : status === "RUNNING"
                ? "This preview shows a build moving through the pipeline."
                : "This preview shows a test failure stopping the pipeline."}
          </p>
        </div>
        <span className="branch-tag">
          <GitBranch size={14} />
          main
        </span>
      </div>
      <ol className="run-timeline" aria-label="Sample pipeline stages">
        {demoStages.map((stage, index) => {
          const state =
            status === "SUCCESS"
              ? "complete"
              : status === "RUNNING"
                ? index < 3
                  ? "complete"
                  : index === 3
                    ? "active"
                    : "queued"
                : index < 2
                  ? "complete"
                  : index === 2
                    ? "failed"
                    : "skipped";
          return (
            <li key={stage.name} className={state}>
              <span className="timeline-marker">
                {state === "complete" ? (
                  <Check size={14} />
                ) : state === "active" ? (
                  <LoaderCircle className="spin" size={14} />
                ) : state === "failed" ? (
                  <X size={14} />
                ) : (
                  <Circle size={10} />
                )}
              </span>
              <div>
                <strong>{stage.name}</strong>
                <span>
                  {state === "complete"
                    ? stage.duration
                    : state === "active"
                      ? "In progress"
                      : state === "failed"
                        ? "Failed"
                        : state === "skipped"
                          ? "Skipped"
                          : "Waiting"}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="preview-caption">
        <Clock3 size={12} />
        Illustrative stages and timings. No Jenkins job is executed.
      </div>
    </div>
  );
}

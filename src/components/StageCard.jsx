import {
  ArrowUpRight,
  Box,
  Code2,
  FlaskConical,
  GitBranch,
  Package,
  Rocket,
} from "lucide-react";

const icons = [GitBranch, Package, FlaskConical, Code2, Box, Rocket];

export default function StageCard({ stage, index }) {
  const Icon = icons[index] || ArrowUpRight;
  return (
    <article className="stage-card">
      <div className="stage-top">
        <span className="stage-icon">
          <Icon size={20} />
        </span>
        <span className="stage-number">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="stage-title">
        <h3>{stage.name}</h3>
        <span
          className={`stage-label ${stage.status === "Configured" ? "" : "planned"}`}
        >
          {stage.status}
        </span>
      </div>
      <p>{stage.description}</p>
      <code>{stage.command}</code>
    </article>
  );
}

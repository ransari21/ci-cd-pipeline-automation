import express from "express";
import cors from "cors";
import axios from "axios";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { demoBuild } from "./src/demoBuild.js";

export function createApp(env = process.env) {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: env.FRONTEND_ORIGIN || "http://localhost:5173" }));

  app.get("/", (req, res) =>
    res.json({ status: "ok", service: "Jenkins dashboard API" }),
  );

  app.get("/api/jenkins/latest-build", async (req, res) => {
    res.set("Cache-Control", "no-store");
    const configured = Boolean(env.JENKINS_USER && env.JENKINS_TOKEN);
    const mode = env.JENKINS_MODE || "auto";
    if (mode === "demo" || (mode === "auto" && !configured)) {
      return res.json(demoBuild);
    }
    if (!configured) {
      return res.status(503).json({
        error: "Add your Jenkins connection details to enable live builds.",
        code: "JENKINS_NOT_CONFIGURED",
      });
    }

    try {
      const baseUrl = (env.JENKINS_URL || "http://localhost:8081").replace(
        /\/+$/,
        "",
      );
      const jobPath = (env.JENKINS_JOB || "learn-jenkins-app")
        .split("/")
        .filter(Boolean)
        .map((segment) => `job/${encodeURIComponent(segment)}`)
        .join("/");
      const { data } = await axios.get(
        `${baseUrl}/${jobPath}/lastBuild/api/json`,
        {
          auth: { username: env.JENKINS_USER, password: env.JENKINS_TOKEN },
          timeout: 8000,
          params: {
            tree: "number,result,building,duration,timestamp,url,artifacts[fileName]",
          },
        },
      );
      const building = data.building === true;
      res.json({
        mode: "live",
        buildNumber: data.number,
        status: building ? "RUNNING" : data.result || "UNKNOWN",
        duration: building
          ? Math.max(0, Date.now() - data.timestamp)
          : data.duration,
        timestamp: data.timestamp,
        url: data.url,
        artifact: data.artifacts?.[0]?.fileName || null,
      });
    } catch (error) {
      const upstreamStatus = error.response?.status;
      const message =
        upstreamStatus === 404
          ? "No build was found. Check JENKINS_JOB and run the pipeline at least once."
          : [401, 403].includes(upstreamStatus)
            ? "Jenkins rejected the credentials. Check the backend username, API token, and job permissions."
            : "Cannot reach Jenkins. Check JENKINS_URL and make sure the Jenkins instance is running.";
      res.status(502).json({ error: message });
    }
  });
  return app;
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  const port = process.env.PORT || 3001;
  createApp().listen(port, () =>
    console.log(`Jenkins API running on http://localhost:${port}`),
  );
}

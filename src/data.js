export const pipelineStages = [
  {
    name: "Checkout",
    status: "Configured",
    description:
      "Pull the source code from GitHub when a webhook triggers Jenkins.",
    command: "checkout scm",
  },
  {
    name: "Install",
    status: "Configured",
    description:
      "Install the exact dependency versions from the committed lockfile.",
    command: "npm ci",
  },
  {
    name: "Test",
    status: "Configured",
    description:
      "Check dashboard behavior and the Jenkins API before building.",
    command: "npm test",
  },
  {
    name: "Build & package",
    status: "Configured",
    description:
      "Build the React app and archive the deployment ZIP in Jenkins.",
    command: "npm run build",
  },
  {
    name: "Dockerize",
    status: "Planned",
    description:
      "A Dockerfile is ready. Image builds need a Docker-enabled Jenkins agent.",
    command: "docker build -t learn-jenkins-app .",
  },
  {
    name: "Deploy",
    status: "Simulated",
    description:
      "The pipeline simulates release. AWS deployment is a future integration.",
    command: "Local deployment simulation",
  },
];

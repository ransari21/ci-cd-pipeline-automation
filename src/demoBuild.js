// Presentation fixtures only. Demo responses are always explicitly labeled.
export const demoBuild = {
  mode: "demo",
  buildNumber: 42,
  status: "SUCCESS",
  duration: 68400,
  timestamp: null,
  url: null,
  artifact: "deployment-package.zip",
};

export const demoStages = [
  { name: "Checkout", duration: "2.1s" },
  { name: "Install", duration: "18.4s" },
  { name: "Test", duration: "12.6s" },
  { name: "Build", duration: "31.8s" },
  { name: "Archive", duration: "3.5s" },
];

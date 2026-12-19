// @vitest-environment node
import axios from "axios";
import { createApp } from "../server.js";

const env = {
  JENKINS_URL: "http://jenkins.local:8081/",
  JENKINS_JOB: "team/my app",
  JENKINS_USER: "test-user",
  JENKINS_TOKEN: "test-token",
};
let server;
let url;

async function start(configuration = env) {
  server = createApp(configuration).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  url = `http://127.0.0.1:${server.address().port}/api/jenkins/latest-build`;
}

afterEach(async () => {
  vi.restoreAllMocks();
  if (server) {
    const closing = new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
    server.closeAllConnections();
    await closing;
    server = null;
  }
});

test("returns an actionable configuration error without contacting Jenkins", async () => {
  const get = vi.spyOn(axios, "get");
  await start({ JENKINS_MODE: "live" });
  const response = await fetch(url);
  expect(response.status).toBe(503);
  expect((await response.json()).code).toBe("JENKINS_NOT_CONFIGURED");
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(get).not.toHaveBeenCalled();
});

test("maps Jenkins results and supports nested jobs with encoded names", async () => {
  const get = vi.spyOn(axios, "get").mockResolvedValue({
    data: {
      number: 24,
      result: "SUCCESS",
      building: false,
      duration: 7500,
      timestamp: 123,
      url: "http://jenkins.local/build/24",
      artifacts: [{ fileName: "deployment.zip" }],
    },
  });
  await start();
  const response = await fetch(url);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    mode: "live",
    buildNumber: 24,
    status: "SUCCESS",
    duration: 7500,
    timestamp: 123,
    url: "http://jenkins.local/build/24",
    artifact: "deployment.zip",
  });
  expect(get).toHaveBeenCalledWith(
    "http://jenkins.local:8081/job/team/job/my%20app/lastBuild/api/json",
    expect.objectContaining({
      timeout: 8000,
      auth: { username: "test-user", password: "test-token" },
    }),
  );
});

test("reports in-progress builds as RUNNING and calculates elapsed time", async () => {
  const timestamp = Date.now() - 5000;
  vi.spyOn(axios, "get").mockResolvedValue({
    data: { number: 25, building: true, result: null, timestamp, duration: 0 },
  });
  await start();
  const data = await (await fetch(url)).json();
  expect(data.status).toBe("RUNNING");
  expect(data.duration).toBeGreaterThanOrEqual(5000);
  expect(data.artifact).toBeNull();
});

test.each([
  [401, "Jenkins rejected the credentials"],
  [403, "Jenkins rejected the credentials"],
  [404, "No build was found"],
  [500, "Cannot reach Jenkins"],
  [undefined, "Cannot reach Jenkins"],
])(
  "handles upstream status %s without exposing upstream details",
  async (status, message) => {
    vi.spyOn(axios, "get").mockRejectedValue({
      response: { status, data: "private upstream response" },
      message: "test-token",
    });
    await start();
    const response = await fetch(url);
    expect(response.status).toBe(502);
    const body = await response.text();
    expect(body).toContain(message);
    expect(body).not.toContain("test-token");
    expect(body).not.toContain("private upstream response");
  },
);

test("defaults to labeled demo data without credentials or any Jenkins request", async () => {
  const get = vi.spyOn(axios, "get");
  await start({});
  const response = await fetch(url);
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    mode: "demo",
    buildNumber: 42,
    status: "SUCCESS",
    timestamp: null,
    url: null,
  });
  expect(get).not.toHaveBeenCalled();
});

test("supports an explicit demo even when credentials exist", async () => {
  const get = vi.spyOn(axios, "get");
  await start({ ...env, JENKINS_MODE: "demo" });
  expect((await (await fetch(url)).json()).mode).toBe("demo");
  expect(get).not.toHaveBeenCalled();
});

test("does not mask a configured Jenkins failure with a demo success", async () => {
  vi.spyOn(axios, "get").mockRejectedValue(new Error("Connection refused"));
  await start(env);
  const response = await fetch(url);
  expect(response.status).toBe(502);
  expect(await response.json()).not.toHaveProperty("mode", "demo");
});

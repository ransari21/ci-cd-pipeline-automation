import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "../src/App.jsx";

const build = {
  buildNumber: 24,
  status: "SUCCESS",
  duration: 7500,
  artifact: "deployment-package.zip",
  url: "http://localhost:8081/job/learn-jenkins-app/24/",
};
const response = (data = build, ok = true) => ({ ok, json: async () => data });

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response()));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("renders real build details and describes workflow without invented results", async () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "CI/CD PipelineAutomation Dashboard",
  );
  expect(await screen.findByText("#24")).toBeInTheDocument();
  expect(screen.getByText("SUCCESS")).toBeInTheDocument();
  expect(screen.getByText("7.5s")).toBeInTheDocument();
  expect(screen.getByText("deployment-package.zip")).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Open Jenkins build" }),
  ).toHaveAttribute("href", build.url);
  expect(screen.getByRole("heading", { name: "Checkout" })).toBeInTheDocument();
  expect(screen.getByText("Simulated")).toBeInTheDocument();
  expect(screen.queryByText("Passed")).not.toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(
    "/api/jenkins/latest-build",
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
});

test("shows loading feedback and prevents overlapping manual refreshes", async () => {
  let complete;
  fetch.mockReturnValue(
    new Promise((resolve) => {
      complete = resolve;
    }),
  );
  render(<App />);
  expect(screen.getByRole("status")).toHaveTextContent("Connecting to Jenkins");
  expect(screen.getByRole("button", { name: "Refreshing…" })).toBeDisabled();
  await act(async () => complete(response()));
  expect(screen.getByRole("button", { name: "Refresh" })).toBeEnabled();
});

test("shows API errors and recovers when Refresh succeeds", async () => {
  fetch.mockResolvedValueOnce(
    response({ error: "Jenkins is not configured." }, false),
  );
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Jenkins is not configured.",
  );
  expect(screen.getByText("Your next build starts here.")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
  expect(await screen.findByText("#24")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("retains the last build and labels it stale after a connection failure", async () => {
  render(<App />);
  await screen.findByText("#24");
  fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Showing the last successful update.",
  );
  expect(screen.getByText("#24")).toBeInTheDocument();
  expect(screen.getByText(/Last successful update/)).toBeInTheDocument();
});

test("handles running builds, missing artifacts, and long durations", async () => {
  fetch.mockResolvedValueOnce(
    response({ ...build, status: "RUNNING", duration: 125000, artifact: null }),
  );
  render(<App />);
  expect(await screen.findByText("RUNNING")).toBeInTheDocument();
  expect(screen.getByText("Elapsed time")).toBeInTheDocument();
  expect(screen.getByText("2m 5s")).toBeInTheDocument();
  expect(screen.getByText("No artifact yet")).toBeInTheDocument();
});

test("rejects incomplete successful responses instead of rendering undefined build data", async () => {
  fetch.mockResolvedValueOnce(response({}));
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "incomplete build data",
  );
  expect(screen.queryByText("#undefined")).not.toBeInTheDocument();
});

test("polls every 30 seconds and allows auto-refresh to be paused", async () => {
  vi.useFakeTimers();
  render(<App />);
  await act(async () => {});
  expect(fetch).toHaveBeenCalledTimes(1);
  await act(async () => vi.advanceTimersByTime(30_000));
  expect(fetch).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole("checkbox", { name: /Auto-refresh/ }));
  await act(async () => vi.advanceTimersByTime(60_000));
  expect(fetch).toHaveBeenCalledTimes(2);
});

test("stops polling and aborts the pending request when unmounted", async () => {
  vi.useFakeTimers();
  fetch.mockReturnValue(new Promise(() => {}));
  const { unmount } = render(<App />);
  const signal = fetch.mock.calls[0][1].signal;
  unmount();
  expect(signal.aborted).toBe(true);
  await act(async () => vi.advanceTimersByTime(60_000));
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("opens and closes the native architecture dialog", async () => {
  // jsdom does not implement the browser's native dialog methods.
  const showModal = vi.fn(function () {
    this.setAttribute("open", "");
  });
  const close = vi.fn(function () {
    this.removeAttribute("open");
  });
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value: showModal },
    close: { configurable: true, value: close },
  });
  render(<App />);
  await screen.findByText("#24");
  fireEvent.click(screen.getByRole("button", { name: "Architecture" }));
  expect(showModal).toHaveBeenCalledTimes(1);
  expect(
    screen.getByRole("dialog", { name: "Architecture Diagram" }),
  ).toHaveAttribute("open");
  fireEvent.click(screen.getByRole("button", { name: "Close architecture" }));
  expect(close).toHaveBeenCalledTimes(1);
  delete HTMLDialogElement.prototype.showModal;
  delete HTMLDialogElement.prototype.close;
});

test("displays a labeled demo with interactive scenarios and no live build links", async () => {
  fetch.mockResolvedValue(
    response({
      mode: "demo",
      buildNumber: 42,
      status: "SUCCESS",
      duration: 68400,
      artifact: "deployment-package.zip",
      url: null,
    }),
  );
  render(<App />);
  expect(await screen.findByText("#42")).toBeInTheDocument();
  expect(screen.getByText("Demo workspace")).toBeInTheDocument();
  expect(screen.getByText("Sample data")).toBeInTheDocument();
  expect(screen.getByText(/no live Jenkins connection/)).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(
    screen.queryByRole("link", { name: "Open Jenkins build" }),
  ).not.toBeInTheDocument();
  expect(screen.getByText("1m 8s")).toBeInTheDocument();
  fireEvent.click(
    screen.getByRole("button", { name: "Preview running build" }),
  );
  expect(screen.getByText("RUNNING")).toBeInTheDocument();
  expect(screen.getByText("In progress")).toBeInTheDocument();
  expect(screen.getByText("No artifact yet")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Preview failed build" }));
  expect(screen.getByText("FAILURE")).toBeInTheDocument();
  expect(screen.getByText("Not generated")).toBeInTheDocument();
  expect(screen.getAllByText("Skipped")).toHaveLength(2);
  fireEvent.click(
    screen.getByRole("button", { name: "Preview successful build" }),
  );
  expect(screen.getByText("SUCCESS")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("does not poll a demo and can switch to live data after a connection check", async () => {
  vi.useFakeTimers();
  fetch.mockResolvedValueOnce(response({ ...build, mode: "demo", url: null }));
  render(<App />);
  await act(async () => {});
  await act(async () => vi.advanceTimersByTime(60_000));
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(
    screen.queryByRole("checkbox", { name: /Auto-refresh/ }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Check connection" }));
  await act(async () => {});
  expect(screen.getByText("Live Jenkins")).toBeInTheDocument();
  expect(screen.queryByText("Sample data")).not.toBeInTheDocument();
  expect(
    screen.queryByRole("group", { name: "Demo build scenario" }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Open Jenkins build" }),
  ).toBeInTheDocument();
  await act(async () => vi.advanceTimersByTime(30_000));
  expect(fetch).toHaveBeenCalledTimes(3);
});

test("offers connection setup with a working connection recheck", async () => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value: function () {
        this.setAttribute("open", "");
      },
    },
    close: {
      configurable: true,
      value: function () {
        this.removeAttribute("open");
      },
    },
  });
  try {
    fetch.mockResolvedValueOnce(
      response({ ...build, mode: "demo", url: null }),
    );
    render(<App />);
    await screen.findByText("Demo workspace");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Connect Jenkins" })[0],
    );
    const setup = screen.getByRole("dialog", {
      name: "Connect your Jenkins workspace.",
    });
    expect(setup).toHaveAttribute("open");
    expect(screen.getByText("Copy-Item .env.example .env")).toBeInTheDocument();
    // The dialog's connection check closes setup only after live data arrives.
    const check = within(setup).getByRole("button", {
      name: "Check connection",
    });
    fireEvent.click(check);
    await screen.findByText("Live Jenkins");
    expect(setup).not.toHaveAttribute("open");
  } finally {
    delete HTMLDialogElement.prototype.showModal;
    delete HTMLDialogElement.prototype.close;
  }
});

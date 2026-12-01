import { createServer, type Server } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { resolve } from "node:path";
import { createServer as createViteServer, type ViteDevServer } from "vite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";

async function listen(server: Server): Promise<string> {
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing port");
  return `http://127.0.0.1:${address.port}`;
}

async function close(server: Server) {
  await new Promise<void>((done, reject) =>
    server.close((error) => (error ? reject(error) : done())),
  );
}

describe("quiz proxy", () => {
  let backend: Server;
  let frontend: Server;
  let vite: ViteDevServer | undefined;
  let backendUrl: string;
  let requests: string[];

  beforeEach(async () => {
    requests = [];
    backend = createServer((request, response) => {
      requests.push(`${request.method} ${request.url}`);
      response.writeHead(request.url?.startsWith("/quiz/missing") ? 404 : 200, {
        "Content-Type": "application/json",
      });
      response.end(JSON.stringify({ questions: [] }));
    });
    backendUrl = await listen(backend);
  });

  afterEach(async () => {
    if (frontend?.listening) await close(frontend);
    if (vite) await vite.close();
    if (backend.listening) await close(backend);
    vi.unstubAllEnvs();
    vite = undefined;
  });

  it.each(["development", "production"])(
    "forwards only quiz GET requests in %s",
    async (mode) => {
      if (mode === "development") {
        vi.stubEnv("BACKEND_BASE_URL", backendUrl);
        vite = await createViteServer({
          configFile: resolve("vite.config.ts"),
          appType: "custom",
          server: { middlewareMode: true },
          logLevel: "silent",
        });
        frontend = createServer(vite.middlewares);
      } else {
        frontend = createServer(createApp(backendUrl, resolve(".")));
      }
      const base = await listen(frontend);

      const response = await fetch(`${base}/api/quiz/quiz%20id?format=json`);
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ questions: [] });
      expect(requests).toEqual(["GET /quiz/quiz%20id?format=json"]);

      expect((await fetch(`${base}/api/quiz/missing`)).status).toBe(404);
      expect((await fetch(`${base}/api/private`)).status).toBe(404);
      expect(
        (await fetch(`${base}/api/quiz/quiz-id`, { method: "POST" })).status,
      ).toBe(404);
      expect(requests).toHaveLength(2);

      if (mode === "production") {
        const page = await fetch(`${base}/study/quiz-id`, {
          headers: { Accept: "text/html" },
        });
        expect(page.status).toBe(200);
        expect(await page.text()).toContain('<div id="root">');
      }
    },
  );

  it("returns a generic error when the backend is unavailable", async () => {
    await close(backend);
    frontend = createServer(createApp(backendUrl, resolve(".")));
    const base = await listen(frontend);

    const response = await fetch(`${base}/api/quiz/quiz-id`);
    expect(response.status).toBe(502);
    expect(await response.text()).toBe("Quiz service unavailable.");
  });

  it("starts the production server with runtime configuration", async () => {
    const child = spawn(
      process.execPath,
      [
        "--env-file-if-exists=.env",
        "--env-file-if-exists=.env.local",
        "server/index.ts",
      ],
      {
        env: { ...process.env, BACKEND_BASE_URL: backendUrl, PORT: "0" },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    try {
      const port = await new Promise<string>((done, reject) => {
        let output = "";
        child.stdout.on("data", (chunk: Buffer) => {
          output += chunk.toString();
          const match = output.match(/listening on port (\d+)/);
          if (match) done(match[1]);
        });
        child.on("error", reject);
        child.on("exit", (code) =>
          reject(new Error(`Server exited with ${code}`)),
        );
      });
      const response = await fetch(`http://127.0.0.1:${port}/api/quiz/runtime`);
      expect(response.status).toBe(200);
      expect(requests).toEqual(["GET /quiz/runtime"]);
    } finally {
      if (child.exitCode === null && child.signalCode === null) {
        const exited = once(child, "exit");
        child.kill();
        await exited;
      }
    }
  });
});

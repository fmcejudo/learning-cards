import express from "express";
import { resolve } from "node:path";
import { createApiProxy, rejectUnknownApiRequest } from "./proxy.ts";

export function createApp(target: string, staticDir: string) {
  const app = express();
  app.disable("x-powered-by");
  app.use(createApiProxy(target));
  app.use("/api", rejectUnknownApiRequest);
  app.use(express.static(staticDir));
  app.use((request, response, next) => {
    if (
      request.method !== "GET" ||
      !request.get("accept")?.includes("text/html")
    ) {
      next();
      return;
    }
    response.sendFile(resolve(staticDir, "index.html"));
  });
  return app;
}

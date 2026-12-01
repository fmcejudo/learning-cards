import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { createApiProxy, rejectUnknownApiRequest } from "./server/proxy.ts";

export default defineConfig(({ mode }) => {
  const { BACKEND_BASE_URL } = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [
      react(),
      {
        name: "quiz-api-proxy",
        configureServer(server) {
          server.middlewares.use(createApiProxy(BACKEND_BASE_URL));
          server.middlewares.use("/api", rejectUnknownApiRequest);
        },
        configurePreviewServer(server) {
          server.middlewares.use(createApiProxy(BACKEND_BASE_URL));
          server.middlewares.use("/api", rejectUnknownApiRequest);
        },
      },
    ],
  };
});

import { ServerResponse, type IncomingMessage } from "node:http";
import { createProxyMiddleware } from "http-proxy-middleware";

export function createApiProxy(target: string) {
  if (!target) throw new Error("BACKEND_BASE_URL must be configured.");

  return createProxyMiddleware<IncomingMessage, ServerResponse>({
    target,
    changeOrigin: true,
    pathFilter: (path, request) =>
      request.method === "GET" && /^\/api\/quiz\/[^/]+$/.test(path),
    pathRewrite: { "^/api": "" },
    on: {
      error: (_error, _request, response) => {
        if (response instanceof ServerResponse && !response.headersSent) {
          response.writeHead(502, { "Content-Type": "text/plain" });
          response.end("Quiz service unavailable.");
        }
      },
    },
  });
}

export function rejectUnknownApiRequest(
  _request: IncomingMessage,
  response: ServerResponse,
) {
  response.writeHead(404, { "Content-Type": "text/plain" });
  response.end("Not found.");
}

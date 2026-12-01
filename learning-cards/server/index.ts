import { resolve } from "node:path";
import { createApp } from "./app.ts";

const port = Number(process.env.PORT ?? 3000);
const target = process.env.BACKEND_BASE_URL ?? "";

const server = createApp(target, resolve("dist")).listen(port, () => {
  const address = server.address();
  const listeningPort =
    address && typeof address !== "string" ? address.port : port;
  console.log(`Learning Cards server listening on port ${listeningPort}.`);
});

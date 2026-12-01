# Learning Cards

A personal, distraction-free learning app. See [product direction](docs/product.md) and [architecture](docs/architecture.md) for the MVP.

## Study topics

The Study page lists topics from `src/components/study/study.yml`. Replace the examples with your own entries, each with a unique, stable `id`, a `title`, and a `description`. Topic IDs must start with a letter or number and contain only letters, numbers, hyphens, and underscores; `study` is reserved. Use `topics: []` for an empty list.

Each topic ID must also identify a quiz available from the backend. The topic index is bundled at build time; question data is loaded from the backend when a topic is opened.

## Getting started

Use Node.js 26 and pnpm 11. Then run:

```sh
pnpm install
pnpm dev
```

The server-side `BACKEND_BASE_URL` in `.env` defaults to `http://127.0.0.1:8080`. Override it in `.env.local` or with an environment variable, and restart the server after changing it. Vite proxies `/api/quiz/{id}` to the backend in development and preview; the browser talks only to the same-origin proxy, so the backend does not need browser CORS access. The proxy forwards only quiz GET requests.

For production, build the app and start the Node server:

```sh
pnpm build
pnpm start
```

The server listens on port 3000 by default; set `PORT` to change it. Configure `BACKEND_BASE_URL` for the server's network, not the browser's. Use HTTPS at the public-facing host. Proxying does not hide requests or responses from users and does not provide authentication.

## Checks and formatting

```sh
pnpm typecheck
pnpm test
pnpm lint
pnpm build
pnpm format:check
pnpm format
```

Prettier is the project formatter. EditorConfig specifies two-space indentation and other editor defaults.

In VS Code, install the recommended ESLint, Prettier, and EditorConfig extensions. The workspace settings format and apply available ESLint fixes on save. To use the project's TypeScript version, run **TypeScript: Select TypeScript Version** and choose **Use Workspace Version**.

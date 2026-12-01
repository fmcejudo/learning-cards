# Architecture

## Initial approach

- A responsive browser app using React, TypeScript, Vite, and pnpm, with a Node server and a separate quiz backend.
- Use a shared light theme with a white background, soft black and grey text, and the self-hosted Inter font.
- Use React Router for the shared navigation and page routes. Topics and Statistics are placeholders. The production Node server serves the built app and falls back to its HTML for page routes.
- The Study page reads a topic index from `src/components/study/study.yml`. Each topic opens a full-page Questions view, which requests `GET /api/quiz/{id}` from the same origin using the topic ID as the quiz ID. Vite in development and preview, and the production Node server, proxy that request to `GET /quiz/{id}` on the server-side `BACKEND_BASE_URL` configured in `.env` (default `http://127.0.0.1:8080`). The proxy permits only quiz GET requests. Selectable questions support an in-memory session with an end-of-session score and answer review; scheduling and persistent progress are not implemented yet.
- Organize Study into `subject` (the topic index) and `questions` domains. Each has presentation, application, domain, and infrastructure layers. The subject adapter parses bundled YAML synchronously; the questions adapter fetches JSON asynchronously, validates it, and maps the response's top-level `type` and `options` into domain interactions. `text` questions with no options are mental recall. Repository interfaces return domain models or errors, and the app wires adapters into presentation components.
- TanStack Query manages question loading, errors, and a per-topic in-memory cache. Quiz data remains fresh while cached to avoid changing questions during a session; inactive entries use the default five-minute cache lifetime. Failed question requests are not retried automatically.
- The browser fetches quiz data through the same-origin proxy. The proxy keeps backend configuration out of the client bundle, but browser requests and responses remain visible to the user; it is not an authentication or authorization mechanism.
- The topic index is authored in a local YAML file; question content is provided by the quiz backend. Each card has a stable, unique ID and a type: vocabulary, question, or listening.
- Validate content and report actionable errors. Editing card wording must not change its ID or discard progress.
- Questions may omit `interaction` for mental recall. A `single-choice` or `multiple-choice` interaction has at least two options with unique IDs, `correct` booleans, and either `type: text` with `text`, or `type: image` with `src` and descriptive `alt`. Single-choice requires exactly one correct option; multiple-choice requires at least one. Image sources are HTTPS URLs or root-relative paths to files in `public/`; root-relative paths respect the deployment base URL.
- Choices are held only for the current session. A question scores correct when the selection exactly matches its correct options; non-choice questions are excluded. Results and correct answers are unavailable until all selectable questions have been answered and the user finishes.
- Store review state separately in browser localStorage, keyed by card ID. Provide JSON export and import for backups.
- Use a spaced-repetition scheduler; evaluate `ts-fsrs` rather than implementing an algorithm from scratch. Keep scheduling separate from UI and storage.
- Use the Web Speech API for listening passages. Hide the passage until requested; support playback, speech speed, and voice selection when available. Handle missing voices or unsupported speech gracefully.

## Boundaries and future use

- The topic index is edited outside the app; a browser cannot silently write back to the project. Local audio files are not required for the MVP.
- Browser progress is tied to its origin and device, can be cleared, and does not sync automatically. Export/import provides a manual backup and transfer path.
- Design for phones and tablets, but accessing the app on another device later will require hosting or network access. Cross-device sync is a separate future decision.
- Speech voices, quality, and offline availability vary by browser and device; test on the intended platforms.

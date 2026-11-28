# Architecture

## Initial approach

- A responsive browser app using React, TypeScript, Vite, and pnpm; no backend initially.
- Use a shared light theme with a white background, soft black and grey text, and the self-hosted Inter font.
- Use React Router for the shared navigation and page routes. Topics and Statistics are placeholders; a deployed static host will need to serve the app for route URLs.
- The Study page reads a topic index from `src/components/study/study.yml`. Each topic opens a full-page Questions view backed by a same-folder `<id>.yml` or `<id>.yaml` file; both are bundled into the app. If both extensions exist for a topic, `.yml` takes precedence. Selectable questions support an in-memory session with an end-of-session score and answer review; scheduling and persistent progress are not implemented yet.
- Organize Study into `subject` (the topic index) and `questions` domains. Each has presentation, application, domain, and infrastructure layers. Application repository interfaces return domain models or errors; file-backed adapters parse and validate YAML, and the app wires the adapters into the presentation components. Data access is synchronous while the files are bundled locally.
- Learning content lives in human-editable YAML files, grouped by topic. Each card has a stable, unique ID and a type: vocabulary, question, or listening.
- Validate content and report actionable errors. Editing card wording must not change its ID or discard progress.
- Questions may omit `interaction` for mental recall. A `single-choice` or `multiple-choice` interaction has at least two options with unique IDs, `correct` booleans, and either `type: text` with `text`, or `type: image` with `src` and descriptive `alt`. Single-choice requires exactly one correct option; multiple-choice requires at least one. Image sources are HTTPS URLs or root-relative paths to files in `public/`; root-relative paths respect the deployment base URL.
- Choices are held only for the current session. A question scores correct when the selection exactly matches its correct options; non-choice questions are excluded. Results and correct answers are unavailable until all selectable questions have been answered and the user finishes.
- Store review state separately in browser localStorage, keyed by card ID. Provide JSON export and import for backups.
- Use a spaced-repetition scheduler; evaluate `ts-fsrs` rather than implementing an algorithm from scratch. Keep scheduling separate from UI and storage.
- Use the Web Speech API for listening passages. Hide the passage until requested; support playback, speech speed, and voice selection when available. Handle missing voices or unsupported speech gracefully.

## Boundaries and future use

- Content files are edited outside the app; a browser cannot silently write back to the project. Local audio files are not required for the MVP.
- Browser progress is tied to its origin and device, can be cleared, and does not sync automatically. Export/import provides a manual backup and transfer path.
- Design for phones and tablets, but accessing the app on another device later will require hosting or network access. Cross-device sync is a separate future decision.
- Speech voices, quality, and offline availability vary by browser and device; test on the intended platforms.

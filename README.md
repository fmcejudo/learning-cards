# Learning Cards

A personal, distraction-free learning app. Study sessions are not implemented yet; see [product direction](docs/product.md) and [architecture](docs/architecture.md) for the planned MVP.

## Study topics

The Study page lists topics from `src/components/study/study.yml`. Replace the examples with your own entries, each with a unique, stable `id`, a `title`, and a `description`. Topic IDs must start with a letter or number and contain only letters, numbers, hyphens, and underscores; `study` is reserved. Use `topics: []` for an empty list.

For each topic, create a file named `<id>.yml` in the same folder. It contains a `questions` list with a unique, stable `id` and `prompt` for each entry, for example:

```yaml
questions:
  - id: first-question
    prompt: What would you like to remember?
```

Use `questions: []` for an empty list. Topic and question files are bundled at build time, so changes require a rebuild for a deployed app. The Questions view lets you browse prompts one at a time; answers, ratings, and scheduling are not implemented yet.

## Getting started

Use Node.js 26 and pnpm 11. Then run:

```sh
pnpm install
pnpm dev
```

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

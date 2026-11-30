# Steering — NOMOS conventions

These rules were active in every Kiro session on this repository.

## Stack

- Vite 8 · React 19 · TypeScript 6, strict mode.
- Python 3.11 for the offline evaluation script (`scripts/evaluate.py`).
- Node 24 for the optional server (`server/`).

## Style

- Use ES module syntax throughout (`"type": "module"` in package.json).
- Keep core logic in `src/core/` as pure functions with no React imports.
- Components live in `src/components/`. Each component file owns one exported
  component.
- Test files are co-located with the module they test (`*.test.ts`).

## Verification gate

Before marking any task complete, run:

```sh
npm run check
```

That command runs data byte-check, ESLint, TypeScript, Vitest, production
build, and Playwright end-to-end tests in that order. A task is not done until
all steps pass.

## Sensitive data

- API keys belong in `.env` only. `.env` is in `.gitignore`.
- The optional LLM endpoint is disabled by default and rate-limited.
- The static build (`npm run build:static`) must not reach the server endpoint;
  `npm run check:static` verifies this.

## Commit messages

Write a single imperative sentence that describes the observable change, not
the mechanism. Example: `Add server test coverage to Vitest include glob`.

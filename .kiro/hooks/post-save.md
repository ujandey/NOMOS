# Hook — post-save verification reminder

**Event:** file save inside `src/` or `server/`

**Action (prompt):**

> After saving this file, remind me to run `npm test` before marking the
> current task complete. If the saved file is a `*.test.ts`, also remind me to
> check that the new test name appears in the Vitest output.

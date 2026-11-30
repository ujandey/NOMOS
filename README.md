# NOMOS 3.1

**[Live demo](https://ujandey.github.io/NOMOS-1/)** · **[Guided walkthrough](docs/NOMOS_V3_DEMO.md)**

NOMOS is a geometric computer for AI calibration. The Kiroween Resurrection redesign opens in **Review**, where you choose an evaluated fraud threshold and the share of transactions you expect to be fraud. The prevalence ruler shows how many alerts would be real fraud, and the verdict explains whether the evidence meets your requirements.

NOMOS separates a measured estimate from a statistical verdict. A configuration is **robustly feasible** only when every classification limit holds at the worst case of 95% simultaneous confidence ranges (Clopper–Pearson with Bonferroni adjustment). An estimate that merely clears a limit is reported as *passes on estimate only*. In the bundled demo, Balanced / 0.45 estimates 55.32% precision against a 55% limit, but its plausible range reaches down to 48.79%, so no configuration is robustly feasible. See [statistical integrity](docs/NOMOS_V3_1_INTEGRITY.md).

![NOMOS 3.1 Review at 1% expected fraud, showing the prevalence ruler’s 10.12% crossing and the Fails the mission verdict](docs/ux-screenshots/v3-1-guided.png)

## Run locally

Node 24 and Python 3.11 are used for the project's verification workflow.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production run, use `npm run build` and `npm start`, then open `http://127.0.0.1:4173`. The built `dist/` directory also works on a static host. The container path is `docker compose up --build`.

## Work the mission

- Under **Choose a threshold**, select **Balanced · 0.45**. At **10%** expected fraud, the **55.32%** precision estimate clears the **55%** minimum. The lower confidence bound is **48.79%**, so the verdict is **Passes on estimate only**.
- Choose **1%**. Follow the highlighted crossing to **10.12%** expected precision. About **1 in 10 alerts** would be real fraud, and recall stays at **98.29%**. Even the **12.84%** upper bound misses **55%**, so the verdict becomes **Fails the mission**. Use **Custom** for exact entry, or drag the fraud-rate marker and use its arrow keys.
- Select **Compare thresholds** to see the operating map and exact mission fields. Drag the selected point between evaluated thresholds. Use the labelled map handles or fields to edit limits, and return to **Review** to see the same scenario.
- Open **Instrument Library** for F1, Economics and Throughput. Read each plate from inputs through the crossing to the result. **Use practice inputs** lets you operate each plate with local illustrative values.
- Read the *Confidence check* in the rail. The box around the selected point on the map is its plausible region, and robust means the whole box, including the red worst-case corner, sits inside the shaded quality region.
- Select **See the evidence** for numerical checks, statistical evidence and dataset provenance. Use **Export decision** to download JSON or YAML. The record separates `pointEstimateFeasible` from `robustlyFeasible`.
- Select **Import CSV** to evaluate your own scored data (a 0/1 label and a probability, with optional model and row-ID columns). The browser evaluates the file locally. Expected precision uses the sample fraud share until you choose a deployment target. If you keep latency, cost or throughput limits, missing measurements can produce an **Evidence unavailable** verdict.

The fixture evaluates synthetic classification scores for 27 thresholds. P95 uses simulated timing, prices are declared assumptions, and measured throughput and capacity are unknown. Prior adjustment assumes that conditional TPR and FPR remain applicable in the target population.

## Verify

```sh
npx playwright install chromium
npm run check
```

The command checks the regenerated evidence, lint, TypeScript, Vitest, production build and Chromium journeys. To regenerate the bundled evidence, run `npm run data:generate`.

The offline mission compiler works after installation without an external account. To enable the optional model-assisted parser, copy `.env.example` to `.env` and set `NOMOS_LLM_API_KEY` and `NOMOS_LLM_MODEL`. The server can use an optional OpenAI-compatible endpoint. Review the proposed limits before applying them.

The paid endpoint is rate limited, and it stays off when the server listens beyond loopback unless `NOMOS_LLM_ALLOW_REMOTE=1` is set. The limits control cost; they are not authentication. For a **public demo**, deploy `npm run build:static` to a static host. That bundle cannot call the endpoint (`npm run check:static` verifies this), and `public/_headers` supplies the security headers. Alternatively, set `NOMOS_PUBLIC_DEMO=1` on the Node server.

## How Kiro changed the build

The `.kiro/` directory at the root of this repository contains the specs, steering and hooks that were active during development.

Kiro drove the build phase by phase against `.kiro/specs/tasks.md`. One concrete change it caught: `vitest.config.ts` originally included only `src/**/*.test.ts`. When the server module grew its own test file (`server/mission.test.mjs`), Kiro noticed it was silently excluded — the test existed on disk but never ran. It updated the include glob to:

```ts
// vitest.config.ts — before
defineConfig({ test: { include: ['src/**/*.test.ts'] } })

// vitest.config.ts — after
defineConfig({ test: { include: ['src/**/*.test.ts', 'server/**/*.test.ts'] } })
```

Without that change the server grammar tests would have passed `npm run check` by never executing. The steering rule requiring `npm run check` to pass before closing a task was what made Kiro look for the gap rather than accept the green output at face value.

## Documentation

- [Kiroween Resurrection redesign spec](specs/KIROWEEN_REDESIGN_SPEC.md)
- [Statistical integrity, fixes and limitations](docs/NOMOS_V3_1_INTEGRITY.md)
- [Demo walkthrough](docs/NOMOS_V3_DEMO.md)
- [Architecture and dependency graph](docs/NOMOS_V3_ARCHITECTURE.md)
- [Nomogram derivations](docs/NOMOGRAM_MATHEMATICS.md)
- [V2 audit and migration plan](docs/NOMOS_V3_AUDIT.md)
- [Verification report](docs/NOMOS_V3_TEST_REPORT.md)

## License

[MIT](LICENSE)

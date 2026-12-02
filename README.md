# NOMOS 3.1

**[Live demo](https://nomos-mu.vercel.app/)** · **[Guided walkthrough](docs/NOMOS_V3_DEMO.md)**

A model catches 98 in 100 fraud cases. Would you send its alerts to investigators? Open **Review** and choose **1% fraud**. With the threshold fixed, the straightedge swings from about **55 genuine alerts per 100** to **10 per 100**. Recall holds steady. An investigator would spend most of the day reviewing false alarms.

NOMOS revives the paper nomogram so you can make that call yourself. The middle crossing gives the estimate. The confidence check shows whether the available evidence supports deployment.

![Fraud alert nomogram showing the 55.32% crossing, the movable fraud-rate mark and the 55% requirement](docs/redesign/kiroween-submission.png)

## Run locally

Node 24 and Python 3.11 are used for the project's verification workflow.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production run, use `npm run build` and `npm start`, then open `http://127.0.0.1:4173`. The built `dist/` directory also works on a static host. The container path is `docker compose up --build`.

## Work the mission

- Under **Choose a threshold**, select **Balanced · 0.45**. At **10%** expected fraud, the **55.32%** precision estimate clears the **55%** minimum. The lower confidence bound is **48.79%**, so the verdict is **Passes on estimate only**.
- Choose **1% fraud**. Follow the highlighted crossing to **10.12%** expected precision. About **1 in 10 alerts** would be real fraud, and recall stays at **98.29%**. Even the **12.84%** upper bound misses **55%**, so the verdict becomes **Fails the mission**. Use **Custom** for exact entry, or drag the fraud-rate marker and use its arrow keys.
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

## Built with Kiro

The Kiro design spec set a testable constraint for the instrument: join the two input marks with a straight line, then recover the result from its crossing on the middle axis. The geometry kernel implements that construction. For the fraud plate, a property test generates 1,000 combinations of fraud prevalence, true-positive rate and false-positive rate. It checks that the marks line up and that reading the crossing agrees with an independent Bayes calculation to 12 decimal places. This checks the number a judge actually reads after dragging the left grip. [Design spec](.kiro/specs/design.md) · [Geometry implementation](src/core/geometry.ts) · [Property test](src/core/deployment.test.ts)

## Try a held-out evaluation

Download [the scored banknote CSV](data/banknotes.csv), open **Import CSV**, and select **Evaluate and load**. Choose threshold **0.50**. On 343 held-out specimens the model flags 144, including 123 class-1 specimens, giving **85.42%** observed precision. Choose **1% fraud**. If the same class-conditional error rates hold, expected precision is **6.92%**. Under a 55% minimum, this threshold would be rejected. The 1% scenario is a projection.

The CSV adapts Volker Lohweg's *Banknote Authentication* (2012), which uses measurements from images of genuine and forged banknote-like specimens. Every fourth row is held out. The score estimates the class-1 share from training examples in the same whole-unit variance bin, with add-one smoothing. To reproduce it, download the original ZIP and run `python scripts/score_banknotes.py path/to/archive.zip`. [UCI dataset](https://doi.org/10.24432/C55P57) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## License

[MIT](LICENSE) covers the project code. The banknote data attribution appears above.

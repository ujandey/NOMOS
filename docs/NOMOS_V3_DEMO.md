# The fraud alert nomogram

Would you deploy a model that catches 98 in 100 fraud cases? Keep its threshold fixed and predict how many alerts will be genuine when fraud becomes rare. [Watch the instrument move](redesign/kiroween-demo.mp4).

Run the app with `npm run dev` and open the printed local URL. The demo runs on the bundled evaluation with no provider key.

1. In **Review**, use **Choose a threshold** to select **Balanced · 0.45**. At **10%** expected fraud the **55.32%** precision estimate clears the **55%** minimum. The lower confidence bound is **48.79%**, so NOMOS reports **Passes on estimate only**.
2. Under **Expected fraud rate**, choose **1% fraud**. Follow the copper-red mark down the left scale as the straightedge pivots around the fixed fraud signal. The middle crossing reads **10.12%** expected precision. About **1 in 10 alerts** would be real fraud. Recall stays **98.29%**, so the threshold catches the same share of fraud.
3. Read **Fails the mission**. Even the **12.84%** upper confidence bound misses the **55%** minimum. Try dragging the fraud-rate marker, focus it and use the arrow keys, or use **Custom** for exact entry. Return to **1%** before comparing the limits.
   **Decision:** Hold deployment at this threshold. At 1% fraud, about nine of every ten investigations would be false alarms. Even the optimistic estimate misses the team's minimum.

4. Select **Compare thresholds**. The dashed box around the selected point shows plausible rates at 95% simultaneous confidence. The worst-case corner is outside the shaded quality region. Use the map handles or exact fields to edit the limits. The demo assumes one million transactions a day, at least 95% recall, at most 10% false positives, at most 100 ms P95 latency and a $3,500/day budget.
5. In **Mission constraints**, enter **10%** as the minimum expected precision. At 1% expected fraud the estimate clears this limit and the **7.97%** lower bound falls short. Open **Estimate, range and worst case** for the per-limit checks. **Review** shows the same edited scenario.
6. In **Instrument Library**, open **Economics**. At one million daily requests the crossing reads **$3,000/day**. Enter two million requests, switch to **Compare** to see the budget miss, and restore one million in Economics. Try **Use practice inputs** to move both markers for an illustrative calculation.
7. Select **See the evidence** and jump to **Confidence**, **Calculations**, or **Provenance**. **Export decision** downloads the scenario as JSON or YAML with `pointEstimateFeasible`, `robustlyFeasible`, `statisticalStatus` and the `uncertainty` block.

## Bring your own data

Select **Import CSV** and choose a file with a 0/1 label and a probability column. Optional model and row-ID columns are supported (long format). The dialog detects the delimiter and proposes a column mapping. It previews the first rows and lists every validation problem with line numbers. Nothing is uploaded. After confirmation, NOMOS evaluates 19 thresholds per model.

Imported data has no latency, cost or throughput measurements, so those plates read *Unknown*. The import turns those limits off by default. If you keep them, NOMOS reports **Evidence unavailable** when a required measurement is missing and no known limit already fails definitively. Expected precision uses the file’s sample fraud share until you choose a deployment share. **Restore demo data** restores the fixture.


## One-minute practitioner trial

Start a fresh Review session with Balanced at 0.45. Before showing the walkthrough, ask a fraud reviewer or ML practitioner, "Your team requires at least 55 genuine cases per 100 alerts. Would you send these alerts to investigators? What on the screen informed your decision?"

Then ask, "Your deployment population has a 1% fraud rate. Can you check whether your decision still holds?" Let them operate the instrument unaided. Record their two decisions, the reading they used, and any step that needed a hint. Ask permission before quoting them in the submission.

# Guided first run for NOMOS 3.1

This spec records the previous layout. See the [Kiroween Resurrection redesign](KIROWEEN_REDESIGN_SPEC.md) for the current layout and controls.

Open with **Can we use this fraud threshold?** and the solver’s verdict for Balanced / 0.45 at 10% expected fraud. Pair the precision estimate with its minimum and relevant confidence bound. Say which requirement determines the verdict when another limit drives the result.

1. **Choose a threshold** selects an evaluated model and threshold. The selected option stays visible and works with the keyboard.
2. **Expected share of transactions that are fraud** offers **10%**, **1%** and **Custom** (0–100%). An import starts with its sample share clearly labelled until the user chooses a deployment share.
3. The existing log-odds ruler follows both inputs. Its highlighted crossing and **Expected precision** output are readouts. The explanation translates precision into a share of alerts and defines recall as the share of fraud caught. Changing the expected fraud share alone leaves recall fixed.
4. Named controls open the operating map, mission constraints and expert instruments. Evidence, CSV import and decision export remain in the header. Mobile uses the same order as desktop.

| Solver verdict | Meaning in the guided view |
| --- | --- |
| Robustly feasible | The evidence supports all configured limits, including the unfavourable ends of the confidence ranges. |
| Passes on estimate only | All estimates meet their limits. At least one unfavourable bound misses a limit. |
| Misses on estimate, could pass | The estimate misses a limit and the optimistic bounds still allow a pass. |
| Fails the mission | At least one limit fails even with the most favourable evidence. A known latency or cost can also fail directly. |
| Evidence unavailable | A required measurement or bound is missing and no known limit fails definitively. An empty evaluation also gets an explicit unavailable result. |

## Interaction trace

| Existing control | Value or effect |
| --- | --- |
| Map click or drag, keyboard activation on a point, evaluated table and recommendation buttons | Select an evaluated candidate ID. |
| Map boundary drag or arrow keys, mission fields, add/remove, reset and applied compiler proposal | Edit shared mission limits. Compiler preview only proposes changes. |
| Map presets and prevalence plate presets, numeric field and marker (drag or keyboard) | Set the shared target prevalence. Likelihood ratio comes from the candidate. |
| Linked Economics requests field or marker | Changes shared daily request volume and the budget check. Unit price comes from the candidate. |
| F1, Economics and Throughput practice fields and markers | Change local illustrative inputs. Linked F1 and Throughput use evaluated inputs. |
| Ranking and confidence controls | Change recommendation order and confidence settings respectively. Zoom, range display and map filtering change the presentation. |
| CSV import, demo restore, evidence and export | Import evaluates scores locally and resets target prevalence to sample basis. Demo restore loads the fixture. Evidence and export read the shared scenario. |

## Acceptance criteria

- Default verdict is **Passes on estimate only**, with **55.32%** expected precision, a **55%** minimum and a **48.79%** lower bound.
- Choosing **1%** moves the same ruler and crossing. The readout shows **10.12%**, about **1 in 10 alerts** are real fraud and recall stays at **98.29%**. The verdict explains that even the **12.84%** upper bound misses **55%**.
- Users can select a threshold, set a preset or custom share, read the result and open expert controls using a keyboard. Text identifies verdicts and the result. The 320 px layout keeps the same reading order and fits the viewport.
- View switches carry the selected candidate, prevalence and mission limits both ways. Expert map dragging, keyboard handles, practice instruments and confidence editing still work.
- CSV imports retain the existing defaults and produce an explicit unavailable verdict where evidence is missing. JSON and YAML use the existing exporters. Browser tests exercise the guided path and existing expert workflows.

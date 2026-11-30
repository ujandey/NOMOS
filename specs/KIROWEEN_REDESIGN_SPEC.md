# NOMOS 3.1 for Kiroween Resurrection

## Layout

- **Review** opens with the paper-calculator introduction, a labelled threshold selector and 10%, 1% and Custom fraud-rate controls. On desktop a narrow control column sits beside the prevalence plate. The verdict follows the ruler and its interpretation. On mobile the order is question, inputs, ruler, verdict and links to Compare and Evidence.
- **Compare** pairs the operating map with exact mission fields. The selected candidate and a text verdict sit above the map. The selected confidence box and its worst case stand out. The evaluated table, recommendation, confidence settings and mission compiler remain in this workspace.
- **Instrument Library** presents F1, Economics and Throughput using the same order of inputs, engraved ruler, crossing, reading and interpretation. Practice mode names the scope of its editable values.
- **Evidence**, **Import CSV** and **Export decision** use a common dialog with keyboard dismissal and focus return. Evidence presents the statistical verdict before calculations and provenance. Import follows file selection, column review and confirmation. Export previews the scenario before format selection.

The alignment instruments use ivory plates with dark calibrated scales in a near-black plum workspace. The copper-red grip changes the input. Review presets move along the log-odds scale, with an immediate reading for reduced motion. Vertical chevrons identify the movable grips. Export is available at the foot of the workspace. Text names each verdict and the highlighted crossing prints its value. Mobile navigation keeps all three destinations visible.

## Interaction map

| Control | Value or effect |
| --- | --- |
| Review threshold picker, map click or drag, point Enter/Space, Left/Right between a model's thresholds, table selection and recommendation | Selected evaluated candidate ID |
| Review 10%/1% presets, Custom field, fraud-rate marker pointer drag, arrow keys and Home/End, Compare prevalence presets | One shared target prevalence. With no target, the plate uses the labelled sample prevalence. |
| Map recall, precision and false-positive sliders (pointer drag, arrows, Shift and Home/End) | Minimum recall, minimum precision and maximum false-positive rate respectively |
| Exact limit fields, requirement add/remove, default reset and applied compiler proposal | Shared mission constraints and, for applicable compiler proposals, target prevalence. Compiler preview proposes values. |
| Confidence level and scope, ranking | Shared uncertainty and recommendation settings. Map zoom and display toggles change the visible plot. |
| Economics linked volume field and left marker | Shared daily requests. The right marker shows the evaluated unit price. |
| F1 practice markers and fields | Local precision and recall. Linked F1 derives both inputs from Review. |
| Economics practice markers and fields | Local requests per day and unit price |
| Throughput practice markers and fields | Local requests per second and mean response time. Linked mode uses evaluation data where available. |
| Number fields Enter/blur, Escape and native arrows | Commit a valid entry, discard a draft or step an applicable field. |
| Alignment crossings, confidence boxes and verdicts | Derived output. The existing geometry, reference checks and solver supply these readings. |
| CSV file, delimiter and mapping fields, unsupported-limits option, confirmation | Validate and evaluate the chosen file locally. Confirmation loads its candidates, keeps quality settings and starts on sample prevalence. |
| Dialog close, format selection and demo restore | Close and return focus, export the current record, or restore the bundled evaluation and mission. |

## Acceptance criteria

- Review opens at Balanced / 0.45 and 10% expected fraud. It displays 55.32% expected precision, a 55% minimum, a 48.79% lower bound and **Passes on estimate only**.
- At 1%, the marker, ruler and crossing update together. The crossing reads 10.12%, about one in ten alerts is real fraud, and recall remains 98.29%. The 12.84% upper bound misses 55%.
- The marker, presets and exact entry agree. Drag, keyboard and exact field changes update the same scenario. Review, Compare, Library and Evidence share selection, prevalence and limits.
- Robust means every limit holds at the worst case. Estimate only means the estimates pass and at least one worst case misses. Could pass means an estimate misses and the favourable bounds allow a pass. Fails means at least one limit definitively misses. Unavailable means a required estimate or bound is missing and no known limit fails definitively.
- The layout fits a 320 px screen. Text describes verdicts and controls, focus is visible, and all drags have keyboard and field or picker equivalents.
- The full verification suite covers comparison and ruler changes, practice inputs, evidence, CSV import, confidence, JSON/YAML downloads and numerical invariants.

## Verification

- `npm run check` passed the evidence fixture check, lint, TypeScript, 84 unit tests and 14 Chromium journeys.
- Browser checks covered all five Review verdicts, keyboard and touch input, shared scenario state, sample versus target prevalence, and accessibility scans for Review, Compare, Library and Evidence. Layout checks ran at widths from 320 to 1440 px.
- `npm run check:static` verified the offline parser and security headers. The browser snapshots and README capture show the implemented interface.

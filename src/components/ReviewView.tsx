import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, FileCheck2, MoveVertical } from 'lucide-react';
import type { Candidate, Mission } from '../core/contracts';
import { candidateLabel, percent, probability } from '../core/display';
import { resolvePrevalence, type Envelope } from '../core/envelope';
import { explainStatus } from '../core/explain';
import { StatusBadge } from './Confidence';
import { NumberField } from './NumberField';

const shareFormat = new Intl.NumberFormat('en-US', { style: 'percent', maximumSignificantDigits: 9 });

type Props = {
  candidates: Candidate[];
  selected: Candidate | null;
  select: (id: string) => void;
  mission: Mission;
  setPrior: (value: number) => void;
  envelope: Envelope;
  ruler: ReactNode;
  source: string;
  openCompare: () => void;
  openEvidence: () => void;
};

function PrevalenceControls({ mission, selected, setPrior }: Pick<Props, 'mission' | 'selected' | 'setPrior'>) {
  const prior = mission.targetPrevalence;
  const [showCustom, setShowCustom] = useState(prior !== undefined && prior !== 0.1 && prior !== 0.01);
  const customId = useId();
  const labelId = useId();
  const sample = resolvePrevalence(mission, selected);

  const [isTraveling, setIsTraveling] = useState(false);
  const stopTravel = useRef<(() => void) | null>(null);
  useEffect(() => () => stopTravel.current?.(), []);

  function chooseRate(target: number) {
    setShowCustom(false);
    stopTravel.current?.();
    const start = sample.value;
    if (!start || start >= 1 || start === target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsTraveling(false);
      setPrior(target);
      return;
    }
    // Move along the logarithmic scale. Each frame is a real scenario reading.
    const initial = Math.log(start / (1 - start));
    const distance = Math.log(target / (1 - target)) - initial;
    const began = performance.now();
    let frame = 0;
    function stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointerdown', finish, true);
      window.removeEventListener('keydown', finish, true);
      window.removeEventListener('blur', finish);
      stopTravel.current = null;
    }
    function finish() {
      stop();
      setIsTraveling(false);
      setPrior(target);
    }
    function advance(now: number) {
      const progress = Math.min(1, (now - began) / 520);
      if (progress === 1) return finish();
      const eased = progress * progress * (3 - 2 * progress);
      setPrior(1 / (1 + Math.exp(-initial - distance * eased)));
      frame = requestAnimationFrame(advance);
    }
    setIsTraveling(true);
    stopTravel.current = stop;
    window.addEventListener('pointerdown', finish, true);
    window.addEventListener('keydown', finish, true);
    window.addEventListener('blur', finish);
    frame = requestAnimationFrame(advance);
  }

  return <div className="review-rate" role="group" aria-labelledby={labelId}>
    <span className="control-label" id={labelId}>Expected fraud rate</span>
    <p className="control-help">Try 1% fraud to see how the alerts change.</p>
    <div className="rate-presets">
      {[0.1, 0.01].map(p => <button key={p} className="button"
        aria-pressed={prior === p} onClick={() => chooseRate(p)}>
        {percent(p, 0)} fraud
      </button>)}
      <button className="button" aria-expanded={showCustom} aria-controls={customId}
        onClick={() => setShowCustom(open => !open)}>Custom</button>
    </div>
    {sample.source === 'sample' && <p className="sample-basis" data-testid="review-sample">
      Evaluation sample: {sample.value === null ? 'unavailable' : shareFormat.format(sample.value)}. Choose a share to set a deployment target.
    </p>}
    {prior !== undefined && prior !== 0.1 && prior !== 0.01 && !showCustom && !isTraveling &&
      <p className="sample-basis">Custom deployment share: {shareFormat.format(prior)}</p>}
    <div id={customId} hidden={!showCustom}>
      {showCustom && <NumberField label="Custom expected fraud share" value={prior === undefined ? null : Number((prior * 100).toPrecision(12))}
        onChange={value => setPrior(value / 100)} min={0} max={100} step="any" unit="%" />}
    </div>
  </div>;
}

export function ReviewView({ candidates, selected, select, mission, setPrior, envelope, ruler, source, openCompare, openEvidence }: Props) {
  const values = selected ? envelope.values.get(selected.id) : undefined;
  const status = selected ? envelope.statuses.get(selected.id) ?? 'unknown' : 'unknown';
  const checks = selected ? envelope.checks.get(selected.id) ?? [] : [];
  const precisionCheck = checks.find(check => check.key === 'minPrecision');
  const precision = values?.precision ?? null;
  const precisionRange = values?.evidence.precision;
  const showUpper = precisionCheck?.passes === false;
  const bound = (showUpper ? precisionRange?.optimistic : precisionRange?.pessimistic) ?? null;
  const recall = values?.recall ?? null;
  const prevalence = resolvePrevalence(mission, selected);
  const frequency = precision !== null && precision > 0 && precision < 0.5 ? Math.round(1 / precision) : null;

  return <div className="review-workspace" data-testid="review-view">
    <div className="review-setup">
    <header className="view-heading review-heading">
      <h1 id="review-title" tabIndex={-1}>Would you send these alerts to investigators?</h1>
      <p className="view-intro">Keep the threshold fixed. If only 1% of transactions are fraud, how many alerts would you trust? Choose 1% fraud and read the middle scale.</p>
      <p className="view-context">{source}</p>
    </header>
    <div className="review-inputs">
      <div className="review-threshold">
        <label className="control-label" htmlFor="review-threshold">Choose a threshold</label>
        <p className="control-help" id="threshold-help">Sets the score needed to raise an alert.</p>
        <select aria-describedby="threshold-help" id="review-threshold" value={selected?.id ?? ''} disabled={!candidates.length} onChange={event => select(event.target.value)}>
          {!candidates.length && <option value="">No evaluated thresholds</option>}
          {candidates.map(candidate => <option key={candidate.id} value={candidate.id}>{candidateLabel(candidate)}</option>)}
        </select>
      </div>
      <PrevalenceControls mission={mission} selected={selected} setPrior={setPrior} />

    </div>

    </div>
    <div className="review-readout">
    <section className="review-ruler" aria-labelledby="review-ruler-title">
      <div className="plate-heading">
        <h2 id="review-ruler-title">Fraud alert nomogram</h2>
        <p><MoveVertical size={15} aria-hidden="true" /> Drag the left grip to change fraud rate, or use arrow keys.</p>
      </div>
      {ruler}
      {precision !== null && <p className="review-explanation">
        {prevalence.value !== null && <>At <strong>{prevalence.value > 0 && prevalence.value < 0.0001 ? shareFormat.format(prevalence.value) : percent(prevalence.value, prevalence.value === 0.1 || prevalence.value === 0.01 ? 0 : 2)}</strong>{' '}
          {prevalence.source === 'sample' ? 'fraud in the evaluation sample' : 'expected fraud'},{' '}</>}
        {frequency !== null && frequency <= 1000
          ? <>about <strong>1 in {frequency.toLocaleString('en-US')} alerts</strong> would be real fraud.</>
          : <><strong>{probability(precision)} of alerts</strong> would be real fraud.</>}
        {recall !== null && <> Recall stays at <strong>{percent(recall, 2)}</strong>, so about <strong>{Math.round(recall * 100)} in 100 actual fraud cases</strong> would be caught.</>}
      </p>}
      {precision === null && <p className="review-explanation">The share of alerts that would be real fraud is unavailable for this setting.
        {recall !== null && <> About {Math.round(recall * 100)} in 100 actual fraud cases would be caught ({percent(recall, 2)} recall).</>}
      </p>}
      <details className="review-reading-notes">
        <summary>How the nomogram works</summary>
        <p>On a printed nomogram, a straightedge joins two known values to find a third. The left scale shows the expected fraud rate. Read expected precision at the middle crossing.
          The fraud signal on the right compares how often fraud and legitimate transactions trigger an alert.</p>
        {prevalence.source === 'target' && <p>The estimate assumes the threshold catches fraud and raises false alerts at the same rates as in the evaluation.</p>}
      </details>
    </section>

    <section className="review-verdict" aria-labelledby="review-verdict-title">
      <h2 id="review-verdict-title">Deployment verdict</h2>
      <div role="status" aria-atomic="true">
        <StatusBadge status={status} />
        {status === 'estimate-only' && <p>The estimate meets your target. The available data leaves enough uncertainty that we can’t confirm it.</p>}
        <p data-testid="review-explain">{selected ? explainStatus(status, checks) : 'No evaluated thresholds are available.'}</p>
        <dl className="review-numbers">
          <div><dt>Expected precision</dt><dd data-testid="review-precision">{probability(precision)}</dd></div>
          <div><dt>Required minimum</dt><dd>{mission.minPrecision === undefined ? 'Off' : shareFormat.format(mission.minPrecision)}</dd></div>
          <div><dt>{showUpper ? 'Upper' : 'Lower'} confidence bound</dt><dd>{probability(bound)}</dd></div>
        </dl>
        {bound !== null && <p className="control-help">The {showUpper ? 'upper' : 'lower'} bound is the {showUpper ? 'high' : 'low'} end of the range the evaluation data supports for the share of alerts that are real fraud.</p>}
      </div>
      <div className="review-actions">
        <button className="button quiet" onClick={openCompare}>Compare thresholds<ArrowRight size={16} aria-hidden="true" /></button>
        <button className="button" disabled={!selected} onClick={openEvidence}><FileCheck2 size={16} aria-hidden="true" />See the evidence</button>
      </div>
    </section>
    </div>
  </div>;
}

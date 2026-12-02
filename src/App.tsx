import { useCallback, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Activity, Crosshair, Download, FileCheck2, FileUp, Layers3, Maximize, Minimize, RotateCcw, Ruler } from 'lucide-react';
import { DEFAULT_UNCERTAINTY, RANKING, type Manifest, type Mission, type Ranking, type UncertaintySettings } from './core/contracts';
import { DAILY_REQUESTS } from './core/deployment';
import { DEPLOYMENT_MISSION, evaluateEnvelope, resolvePrevalence, resolveSelection, STATUS_TEXT } from './core/envelope';
import { candidateLabel, dollars, percent } from './core/display';
import { explainStatus } from './core/explain';
import { Drawer } from './components/Drawer';
import { Envelope } from './components/Envelope';
import { Evidence } from './components/Evidence';
import { ImportDialog } from './components/ImportDialog';
import { StatusBadge } from './components/Confidence';
import { importedMission } from './core/importMission';
import { InstrumentPanel, type Plate } from './components/InstrumentPanel';
import { MissionPanel } from './components/MissionPanel';
import { ReviewView } from './components/ReviewView';

const instruments = [
  ['f1', 'F1 alignment', 'Precision and recall', Ruler],
  ['cost', 'Economics', 'Volume and unit price', Layers3],
  ['capacity', 'Throughput', 'Arrival rate and time', Activity],
] as const;
const destinations = [
  ['review', 'Review'], ['compare', 'Compare'], ['library', 'Instrument Library'],
] as const;
type Destination = typeof destinations[number][0];
type LibraryPlate = typeof instruments[number][0];
const pocketQuery = '(max-width: 640px)';
function subscribe(listener: () => void) {
  const query = window.matchMedia(pocketQuery);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}
const isPocket = () => window.matchMedia(pocketQuery).matches;

export function App({ manifest: bundled }: { manifest: Manifest }) {
  const [manifest, setManifest] = useState(bundled);
  const candidates = manifest.candidates;
  const imported = manifest.origin === 'browser-import';
  const [mission, setMission] = useState<Mission>(DEPLOYMENT_MISSION);
  const [defaultMission, setDefaultMission] = useState<Mission>(DEPLOYMENT_MISSION);
  const [uncertainty, setUncertainty] = useState<UncertaintySettings>(DEFAULT_UNCERTAINTY);
  const [ranking, setRanking] = useState<Ranking>('min_fpr');
  const [requests, setRequests] = useState(DAILY_REQUESTS);
  // Open on the Balanced / 0.45 candidate: 55.32% estimated precision vs 55% limit, 48.79% lower bound.
  // This is the canonical "passes on estimate only" example in the demo mission.
  const DEMO_OPEN_ID = 'balanced-t45';
  const [selectedId, select] = useState<string | null>(() => {
    const initial = evaluateEnvelope(candidates, DEPLOYMENT_MISSION, 'min_fpr');
    return candidates.some(c => c.id === DEMO_OPEN_ID) ? DEMO_OPEN_ID : initial.recommendedId;
  });
  const [destination, setDestination] = useState<Destination>('review');
  const [plate, setPlate] = useState<LibraryPlate>('f1');
  const [zoom, setZoom] = useState(true);
  const moveFocus = useRef(false);
  const [drawer, setDrawer] = useState<'evidence' | 'export' | 'import' | null>(null);
  const [feedback, setFeedback] = useState<{ key: string; text: string; error?: boolean }>();
  const exportCache = useRef<{ key: string; record: ReturnType<typeof import('./core/export').exportDecision> } | null>(null);
  const pocket = useSyncExternalStore(subscribe, isPocket);
  const envelope = useMemo(() => evaluateEnvelope(candidates, mission, ranking, requests, uncertainty), [candidates, mission, ranking, requests, uncertainty]);
  const selected = resolveSelection(candidates, selectedId, envelope.recommendedId);
  const values = selected ? envelope.values.get(selected.id) : undefined;
  const prevalence = resolvePrevalence(mission, selected);
  const prior = prevalence.value ?? 0;
  const status = selected ? envelope.statuses.get(selected.id) ?? 'unknown' : null;
  const setLimit = useCallback((key: keyof Mission, value: number) => setMission(m => m[key] === value ? m : { ...m, [key]: value }), []);
  const selectPoint = useCallback((id: string) => select(id), []);
  const setPrior = (value: number) => setLimit('targetPrevalence', value);
  const decisionKey = JSON.stringify([manifest.evaluationSha256, selected?.id, mission, requests, ranking, uncertainty]);

  useLayoutEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    window.scrollTo(0, 0);
    document.getElementById(destination + '-title')?.focus({ preventScroll: true });
  }, [destination]);

  function navigate(next: Destination) {
    if (next === destination) return;
    moveFocus.current = true;
    setDestination(next);
  }

  function renderInstrument(kind: Plate) {
    return <InstrumentPanel kind={kind} candidate={selected} prior={prior}
      setPrior={setPrior} requests={requests} setRequests={setRequests} pocket={pocket}
      onEvidence={() => setDrawer('evidence')} />;
  }

  function load(next: Manifest, nextMission: Mission) {
    setManifest(next);
    setMission(nextMission);
    setDefaultMission(nextMission);
    setZoom(next.origin !== 'browser-import');
    if (destination === 'library') navigate('compare');
    select(evaluateEnvelope(next.candidates, nextMission, ranking, requests, uncertainty).recommendedId);
    exportCache.current = null;
  }

  async function save(format: 'json' | 'yaml') {
    if (!selected) return;
    try {
      const exporter = await import('./core/export');
      if (exportCache.current?.key !== decisionKey) {
        exportCache.current = { key: decisionKey, record: exporter.exportDecision(manifest, selected.id, mission, ranking, requests, uncertainty) };
      }
      const file = format === 'json' ? 'nomos-decision.json' : 'nomos-config.yaml';
      exporter.download(exporter.decisionFiles(exportCache.current.record)[format], file, format === 'json' ? 'application/json' : 'application/yaml');
      setFeedback({ key: decisionKey, text: 'Download started · ' + file });
    } catch {
      setFeedback({ key: decisionKey, text: 'Could not prepare the download. Try again.', error: true });
    }
  }

  return <>
    <a className="skip-link" href="#main">Skip to workspace</a>
    <header className="topbar">
      <div className="top-inner">
        <div className="brand"><span className="brand-mark"><Crosshair size={21} aria-hidden="true" /></span><span>NOMOS<small>3.1</small></span></div>
        <nav className="destination-nav" aria-label="Workspace">
          {destinations.map(([id, label]) => <button key={id} aria-current={destination === id ? 'page' : undefined}
            onClick={() => navigate(id)}>{label}</button>)}
        </nav>
        <div className="top-actions">
          {imported
            ? <button className="button header-evidence" title="Restore demo data" onClick={() => load(bundled, DEPLOYMENT_MISSION)}><RotateCcw size={17} aria-hidden="true" />Restore demo data</button>
            : <button className="button header-evidence" onClick={() => setDrawer('import')}><FileUp size={17} aria-hidden="true" />Import CSV</button>}
        </div>
      </div>
    </header>
    <main id="main" className="workspace" tabIndex={-1}>
      <div hidden={destination !== 'review'}>
        <ReviewView
          candidates={candidates}
          selected={selected}
          select={selectPoint}
          mission={mission}
          setPrior={setPrior}
          envelope={envelope}
          ruler={renderInstrument('prevalence')}
          source={(imported ? manifest.source?.fileName ?? 'Imported evaluation' : 'Synthetic evaluation') +
            ' · ' + manifest.sampleCount.toLocaleString('en-US') + ' records'}
          openCompare={() => navigate('compare')}
          openEvidence={() => setDrawer('evidence')}
        />
      </div>
      <div hidden={destination !== 'compare'} className="compare-workspace">
        <header className="view-heading">
          <div><p className="view-context">{candidates.length} evaluated thresholds</p>
            <h1 id="compare-title" tabIndex={-1}>Compare thresholds</h1><p className="view-intro">See which settings meet your limits. Select a point on the map or choose a setting from the list to find out why.</p></div>
          <button className="button quiet" disabled={!selected} onClick={() => setDrawer('evidence')}>
            <FileCheck2 size={16} aria-hidden="true" />See the evidence
          </button>
        </header>
        <section className="comparison-plate" aria-labelledby="operating-map-title">
          <div className="map-heading">
            <h2 id="operating-map-title">Operating map</h2>
            <button className="button quiet" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom
              ? <Minimize size={16} aria-hidden="true" /> : <Maximize size={16} aria-hidden="true" />}
              {zoom ? 'Show full map' : 'Zoom to high recall'}</button>
          </div>
          <dl className="point-strip" aria-label="Current evaluated operating point">
            <div><dt>Selected threshold</dt><dd>{selected ? candidateLabel(selected) : 'Unavailable'}</dd></div>
            <div><dt>Expected precision</dt><dd data-testid="selected-precision">{percent(values?.precision ?? null, 2)}</dd></div>
            <div><dt>Recall</dt><dd>{percent(values?.recall ?? null, 2)}</dd></div>
            <div><dt>False-positive rate</dt><dd>{percent(values?.falsePositiveRate ?? null, 2)}</dd></div>
            <div className="point-verdict"><dt className="sr-only">Verdict</dt><dd><StatusBadge status={status ?? 'unknown'} /></dd></div>
          </dl>
          <div className="map-tools"><span>{prevalence.source === 'target' ? 'Target fraud rate' : 'Fraud rate'}</span>
            <div className="segmented" role="group" aria-label="Target fraud rate">
              {[0.1, 0.01].map(p => <button key={p} aria-pressed={prevalence.source === 'target' && prior === p} onClick={() => setPrior(p)}>{percent(p, 0)} fraud</button>)}
            </div>
            {prevalence.source === 'sample'
              ? <strong data-testid="prevalence-source">Sample {percent(prevalence.value, 2)} · no target set</strong>
              : prior !== 0.1 && prior !== 0.01 && <strong>{percent(prior, 2)}</strong>}
            <button className="text-link" onClick={() => navigate('review')}>Open fraud alert nomogram</button>
          </div>
          <Envelope candidates={candidates} selected={selected} mission={mission} envelope={envelope}
            select={selectPoint} setLimit={setLimit} zoom={zoom} pocket={pocket} prior={prevalence.value} />
          <details className="candidate-drawer">
            <summary>Evaluated configurations <span>{candidates.length} settings</span></summary>
            <p className="control-help">Ranking changes which setting NOMOS recommends. Select a setting to review it across all views.</p>
            <div className="data-tools"><label>Rank feasible points <select value={ranking} onChange={event => setRanking(event.target.value as Ranking)}>
              {Object.entries(RANKING).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
            </select></label>
            {envelope.recommendedId && <button className="button quiet" onClick={() => selectPoint(envelope.recommendedId!)}>{envelope.recommendedBasis === 'robust' ? 'Select recommended' : 'Select best estimate'}</button>}</div>
            <div className="table-scroll" role="region" aria-label="Evaluated settings table" tabIndex={0}><table>
              <thead><tr><th scope="col">Configuration</th><th scope="col">Recall</th><th scope="col">Expected precision</th><th scope="col">Daily cost</th><th scope="col">Mission</th></tr></thead>
              <tbody>{candidates.map(c => <tr key={c.id}>
                <th scope="row"><button aria-pressed={c.id === selected?.id} className="text-link" onClick={() => selectPoint(c.id)}>{candidateLabel(c)}</button></th>
                <td>{percent(c.recall)}</td><td>{percent(envelope.values.get(c.id)?.precision ?? null)}</td><td>{dollars(envelope.values.get(c.id)?.dailyCostUsd ?? null)}</td>
                <td>{STATUS_TEXT[envelope.statuses.get(c.id) ?? 'unknown']}{envelope.feasibleParetoIds.has(c.id) ? ' · Pareto' : ''}</td>
              </tr>)}</tbody>
            </table></div>
          </details>
        </section>
        <MissionPanel mission={mission} setMission={setMission} envelope={envelope} total={candidates.length} selected={selected} select={selectPoint}
          settings={uncertainty} setSettings={setUncertainty} defaultMission={defaultMission} />
      </div>
      <div hidden={destination !== 'library'}>
        <header className="view-heading">
          <div><p className="view-context">{selected ? candidateLabel(selected) : 'No evaluated threshold'}</p>
            <h1 id="library-title" tabIndex={-1}>Instrument Library</h1><p className="view-intro">Choose an instrument to read the current setting or try practice inputs.</p></div>
          <button className="button quiet" disabled={!selected} onClick={() => setDrawer('evidence')}>
            <FileCheck2 size={16} aria-hidden="true" />See the evidence
          </button>
        </header>
        <div className="library-workspace">
          <nav className="library-nav" aria-label="Instruments">
            {instruments.map(([id, label, description, Icon]) => <button key={id} aria-pressed={plate === id} onClick={() => setPlate(id)}>
              <Icon size={19} aria-hidden="true" /><span>{label}<small aria-hidden="true">{description}</small></span>
            </button>)}
          </nav>
          {instruments.map(([id]) => <div className="library-instrument" key={id} hidden={plate !== id}>{renderInstrument(id)}</div>)}
        </div>
      </div>
      <footer><span>NOMOS 3.1 · {imported ? 'Imported evaluation' : 'Synthetic fraud evaluation'}</span><span>{manifest.evaluationRunId}</span><button className="button primary" disabled={!selected} onClick={() => setDrawer('export')}><Download size={17} aria-hidden="true" />Export decision</button></footer>
    </main>
    {selected && drawer === 'evidence' && <Evidence candidate={selected} manifest={manifest} mission={mission} requests={requests} envelope={envelope} close={() => setDrawer(null)} />}
    {selected && drawer === 'export' && <Drawer titleId="export-title" label="Decision export" close={() => setDrawer(null)}>
      <h2 id="export-title">Export {candidateLabel(selected)}</h2>
      <p>Download the selected threshold, assumptions, and verdict. Check the summary, then choose a file format.</p>
      <section className="export-preview" aria-labelledby="export-preview-title">
        <div className="section-line"><h3 id="export-preview-title">Decision summary</h3>{status && <StatusBadge status={status} />}</div>
        {status && <p>{explainStatus(status, envelope.checks.get(selected.id) ?? [])}</p>}
        <dl className="provenance">
          <dt>{prevalence.source === 'target' ? 'Target prevalence' : 'Sample prevalence'}</dt><dd>{percent(prevalence.value, 2)}</dd>
          <dt>Requests per day</dt><dd>{requests.toLocaleString()}</dd>
          <dt>Expected precision</dt><dd>{percent(values?.precision ?? null, 2)}</dd>
        </dl>
      </section>
      <p>Both formats include evaluated rates, source hashes, scenario assumptions, calculations and constraint checks.</p>
      <div className="export-actions">
        <button className="button primary" onClick={() => void save('json')}><Download size={16} /> Download decision JSON</button>
        <button className="button" onClick={() => void save('yaml')}>Download configuration YAML</button>
      </div>
      {feedback?.key === decisionKey && <p role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
    </Drawer>}
    {drawer === 'import' && <ImportDialog close={() => setDrawer(null)}
      onImport={(next, removeUnsupported) => load(next, importedMission(mission, removeUnsupported))} />}
  </>;
}

const posters = {
  research: { label: 'MULTI-AGENT RESEARCH', title: ['Follow', 'the evidence.'], process: 'Scope / Research / Synthesize' },
  advocai: { label: 'CONTRACT Q&A', title: ['Read the', 'fine print.'], process: 'Contract / Retrieval / Citations' },
  github: { label: 'REPOSITORY ANALYTICS', title: ['Beyond', 'the stars.'], process: 'Profile / Repositories / Languages' },
  tourchain: { label: 'TOURIST SAFETY', title: ['Trace', 'the route.'], process: 'GPS / Anomaly / Response' },
  whatif: { label: 'SCENARIO EXPLORER', title: ['Take another', 'path.'], process: 'Decision / Branches / Timeline' },
  inferrag: { label: 'EVIDENCE RETRIEVAL', title: ['Find the', 'source.'], process: 'Documents / FAISS / Evidence' },
  codelens: { label: 'PYTHON EXECUTION', title: ['See code', 'run.'], process: 'Source / Trace / Variables' },
} as const;

export type Poster = keyof typeof posters;

function PrintMotif() {
  return <div className="poster-print" aria-hidden="true"><i /><i /><i /></div>;
}

export function ProjectVisual({ kind }: { kind: Poster }) {
  const { label, title, process } = posters[kind];
  return (
    <div className={`project-poster project-poster--${kind}`} aria-hidden="true">
      <small>{label}</small>
      <PrintMotif />
      <strong>{title[0]}<br />{title[1]}</strong>
      <span>{process}</span>
    </div>
  );
}

export function SitePrint() {
  return <div className="site-print" aria-hidden="true"><PrintMotif /></div>;
}

export function AboutVisual() {
  return (
    <div className="about-img build-poster" role="img" aria-label="Print-style poster of the build process from prototype to deployment">
      <small>AI &amp; DATA SCIENCE</small>
      <PrintMotif />
      <strong>Build<br />to ship.</strong>
      <span>Prototype / Evaluate / Deploy</span>
    </div>
  );
}

export function LabVisual() {
  return (
    <div className="lab-notebook" role="img" aria-label="Lab notebook showing prompt tests, retrieval tweaks, and agent workflows">
      <small>EXPERIMENT NOTEBOOK</small>
      <strong>In progress<span>.</span></strong>
      <ul aria-hidden="true">
        <li>Prompt tests <span>Compare outputs</span></li>
        <li>Retrieval tweaks <span>Inspect sources</span></li>
        <li>Agent workflows <span>Trace decisions</span></li>
      </ul>
    </div>
  );
}

import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import "./introduction.css";

type Step = { title: string; text: string };
const oreSteps: Step[] = [
  { title: "Trapped gold", text: "Tiny gold particles are enclosed within a sulfide mineral matrix, such as pyrite (FeS₂) or arsenopyrite (FeAsS). The gold is difficult to reach." },
  { title: "Microbial biooxidation", text: "Iron- and sulfur-oxidizing microorganisms promote the breakdown of the sulfide minerals around the gold. The matrix gradually opens up." },
  { title: "Accessible gold", text: "The gold remains in the solid residue but is now more exposed. A separate recovery step can then extract it." },
];
const sqrSteps: Step[] = [
  { title: "Substrates enter", text: "Sulfide (H₂S) is the electron donor. Quinone (Q) is the electron acceptor. Both interact with the membrane-associated SQR enzyme." },
  { title: "Electron transfer", text: "SQR oxidizes sulfide. Its FAD cofactor helps carry electrons from the sulfide oxidation site to quinone." },
  { title: "Products form", text: "Oxidized sulfur products, such as polysulfide, are formed, and quinone is reduced to quinol (QH₂). The reduced quinone can feed electrons into the respiratory chain." },
];

function ReactionPlayer({ title, steps, children }: {
  title: string; steps: Step[]; children: (step: number) => React.ReactNode;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (step === steps.length - 1) setPlaying(false);
      else setStep(step + 1);
    }, 2300);
    return () => window.clearTimeout(timer);
  }, [step, playing, steps.length]);
  const choose = (index: number) => { setPlaying(false); setStep(index); };
  function toggle() {
    if (!playing && step === steps.length - 1) setStep(0);
    setPlaying(!playing);
  }
  return (
    <div className="panel reaction-player" role="group" aria-label={title}>
      <div className="reaction-tabs" aria-label="Reaction stages">
        {steps.map((item, i) => (
          <button key={item.title} type="button" aria-pressed={i === step} onClick={() => choose(i)}>
            <span className="reaction-number">0{i + 1}</span>{item.title}
          </button>
        ))}
      </div>
      {children(step)}
      <div className="reaction-explanation" aria-live={playing ? "off" : "polite"}>
        <span className="reaction-number">STEP {step + 1} / {steps.length}</span>
        <h3>{steps[step].title}</h3>
        <p>{steps[step].text}</p>
      </div>
      <div className="reaction-controls row">
        <button type="button" aria-label="Previous step" disabled={step === 0} onClick={() => choose(step - 1)}><ChevronLeft size={18} /></button>
        <button type="button" className="reaction-play" onClick={toggle}>{playing ? <Pause size={18} /> : <Play size={18} />}{playing ? "Pause" : step === steps.length - 1 ? "Replay" : "Play animation"}</button>
        <button type="button" aria-label="Next step" disabled={step === steps.length - 1} onClick={() => choose(step + 1)}><ChevronRight size={18} /></button>
        <button type="button" onClick={() => choose(0)}><RotateCcw size={16} /> Reset</button>
      </div>
    </div>
  );
}
const matrix = [
  [100, 61, 71, 29], [177, 48, 73, 25], [254, 64, 70, 28], [331, 49, 70, 24], [408, 65, 73, 27],
  [96, 117, 69, 31], [173, 129, 74, 27], [252, 114, 72, 27], [329, 127, 68, 29], [412, 117, 69, 29],
  [98, 177, 73, 29], [175, 188, 72, 26], [253, 175, 70, 26], [330, 187, 74, 28], [410, 177, 70, 26],
];
function OreDiagram({ step }: { step: number }) {
  return (
    <div className="reaction-visual ore-visual">
      <svg viewBox="0 0 530 242" role="img" aria-label={oreSteps[step].title + ": " + oreSteps[step].text}>
        <defs>
          <radialGradient id="goldParticle"><stop stopColor="#fff0b1"/><stop offset=".62" stopColor="#e1b849"/><stop offset="1" stopColor="#a87724"/></radialGradient>
          <linearGradient id="mineral"><stop stopColor="#5e5447"/><stop offset="1" stopColor="#2e2b29"/></linearGradient>
        </defs>
        <rect x="35" y="24" width="460" height="194" rx="22" fill="#14120f" stroke="#8e774238" strokeDasharray="5 5"/>
        {[145, 216, 290, 365].map((x, i) => <g key={x}><circle cx={x} cy={121 + (i % 2 ? -8 : 4)} r="24" fill="url(#goldParticle)" stroke="#ffe5a0" strokeWidth="1.2"/><text x={x} y={126 + (i % 2 ? -8 : 4)} className="ore-gold-text" textAnchor="middle">Au</text></g>)}
        {matrix.map(([x, y, w, h], i) => (
          <path key={i} className="mineral-grain" d={`M${x-w/2},${y-h/3} L${x-w/4},${y-h} L${x+w/3},${y-h*.82} L${x+w/2},${y+h*.25} L${x+w/5},${y+h} L${x-w/3},${y+h*.78} Z`} fill="url(#mineral)" stroke="#80705a" strokeWidth="1.2"
            style={{ opacity: step === 0 ? .97 : step === 1 ? (i % 3 === 1 || (i >= 5 && i <= 9) ? .08 : .7) : .05, transform: step === 0 ? "none" : `translate(${(i%5-2)*(step===1 ? 6:13)}px,${(Math.floor(i/5)-1)*(step===1?10:28)}px)` }}/>
        ))}
        {[[62, 78], [458, 90], [124, 204], [382, 27], [470, 183]].map(([x,y],i) => (
          <g key={i} className={step === 1 ? "ore-microbe active" : "ore-microbe"} style={{ opacity: step === 1 ? 1 : 0, transformOrigin: `${x}px ${y}px`, animationDelay: `${i*.18}s` }}>
            <ellipse cx={x} cy={y} rx="20" ry="8" fill="#5fbba4" stroke="#a8ffe2" transform={`rotate(${i*32-45} ${x} ${y})`}/>
            <circle cx={x-5} cy={y} r="2" fill="#174937"/><circle cx={x+5} cy={y} r="2" fill="#174937"/>
          </g>
        ))}
      </svg>
      <div className="diagram-legend"><span><i className="legend-gold"/>Gold (Au)</span><span><i className="legend-mineral"/>Sulfide matrix</span><span><i className="legend-microbe"/>Microorganisms</span></div>
    </div>
  );
}
function SqrDiagram({ step }: { step: number }) {
  return (
    <div className={"reaction-visual sqr-visual sqr-step-" + step}>
      <div className="sqr-flow">
        <div className="sqr-side sqr-input">
          <div className="sqr-node"><b>H₂S</b><span>Sulfide · donor</span></div>
          <div className="sqr-node"><b>Q</b><span>Quinone · acceptor</span></div>
        </div>
        <div className="sqr-arrow-group" aria-hidden="true"><ArrowRight/><ArrowRight/></div>
        <div className="sqr-enzyme">
          <span className="sqr-enzyme-label">SQR ENZYME</span>
          <div className="fad-orb">FAD</div>
          <div className="electron-path" aria-hidden="true"><span>e⁻</span><span>e⁻</span></div>
          <small>Electron transfer</small>
        </div>
        <div className="sqr-arrow-group" aria-hidden="true"><ArrowRight/><ArrowRight/></div>
        <div className="sqr-side sqr-output">
          <div className="sqr-node"><b>S⁰ / Sₙ</b><span>Oxidized sulfur products</span></div>
          <div className="sqr-node"><b>QH₂</b><span>Quinol</span></div>
        </div>
      </div>
      <div className="sqr-equation">H₂S + Q <span>→</span> S⁰ + QH₂</div>
      <p className="diagram-note">Simplified net reaction; sulfur can accumulate as polysulfide.</p>
    </div>
  );
}
export default function Introduction() {
  return (
    <section id="introduction" className="project-introduction">
      <div className="section-head">
        <div><p className="eyebrow">Introduction &amp; project background</p><h2>From microbes to gold.</h2></div>
        <p>How can biology make valuable metals easier to recover?</p>
      </div>
      <div className="intro-story panel">
        <p className="eyebrow">Why I chose this project</p>
        <h3>My interest in biomining</h3>
        <p>I have been interested in biomining for some time, especially how microorganisms can help recover gold from ores. I started wondering which enzymes take part in sulfur oxidation and could help us understand how gold-bearing minerals are broken down. This led me to <strong>sulfide:quinone oxidoreductase (SQR)</strong>, which I chose to study using bioinformatics.</p>
      </div>
      <div className="intro-block">
        <p className="eyebrow">01 · The big picture</p>
        <h3>What is biomining?</h3>
        <p>Biomining uses microorganisms to help recover valuable metals from ores. Two important approaches are biooxidation and bioleaching.</p>
        <div className="bio-comparison">
          <article className="panel bio-focus"><span className="focus-tag">PROJECT FOCUS</span><h3>Biooxidation</h3><p>Microorganisms oxidize the minerals surrounding the target metal, making it more accessible. The target metal remains in the solid material.</p><div className="compare-result"><strong>Example:</strong> refractory gold ores <span className="compare-state">Gold stays solid</span></div></article>
          <article className="panel"><span className="focus-tag secondary-tag">OTHER APPROACH</span><h3>Bioleaching</h3><p>Microorganisms help dissolve the target metal from its ore so it can be recovered from a liquid solution.</p><div className="compare-result"><strong>Example:</strong> copper <span className="compare-state">Metal enters solution</span></div></article>
        </div>
      </div>
      <div className="intro-block">
        <p className="eyebrow">02 · Biooxidation</p>
        <h3>How does biooxidation facilitate gold recovery?</h3>
        <p>In refractory gold ores, gold can be trapped inside sulfide minerals. Microbial oxidation opens up this mineral matrix, exposing the gold for later recovery.</p>
        <ReactionPlayer title="Interactive biooxidation animation" steps={oreSteps}>{step => <OreDiagram step={step}/>}</ReactionPlayer>
        <p className="diagram-note">Conceptual illustration, not a chemical equation or a measured gold recovery result. <a href="https://doi.org/10.1186/1475-2859-4-13" target="_blank" rel="noreferrer">Scientific background ↗</a></p>
      </div>
      <div className="intro-block">
        <p className="eyebrow">03 · The enzyme</p>
        <h3>What is SQR?</h3>
        <p>Sulfide:quinone oxidoreductase (SQR) is an enzyme involved in sulfur metabolism. It oxidizes sulfide and transfers electrons to quinone through its FAD cofactor.</p>
        <dl className="sqr-facts">
          <div><dt>Enzyme class</dt><dd>Oxidoreductase</dd></div>
          <div><dt>EC number</dt><dd>1.8.5.4</dd></div>
          <div><dt>Cofactor</dt><dd>FAD</dd></div>
          <div><dt>Metabolic pathway</dt><dd>Sulfur metabolism</dd></div>
        </dl>
        <ReactionPlayer title="Interactive SQR reaction animation" steps={sqrSteps}>{step => <SqrDiagram step={step}/>}</ReactionPlayer>
        <p className="diagram-note">SQR acts on sulfide; it does not directly dissolve gold or oxidize an entire ore. <a href="https://doi.org/10.1021/bi9003827" target="_blank" rel="noreferrer">SQR structure and function ↗</a> · <a href="https://enzyme.expasy.org/EC/1.8.5.4" target="_blank" rel="noreferrer">EC 1.8.5.4 ↗</a></p>
      </div>
      <div className="intro-bridge panel">
        <div><p className="eyebrow">From biomining to bioinformatics</p><h3>Why compare SQR?</h3><p>This project focuses on biooxidation. I compare SQR homologs from acidophilic bacteria and archaea to explore their similarities, differences and potential relevance to sulfur metabolism. No gold extraction or enzyme activity was measured.</p></div>
        <a href="#question" className="intro-next">Research question <ArrowRight size={18}/></a>
      </div>
    </section>
  );
}

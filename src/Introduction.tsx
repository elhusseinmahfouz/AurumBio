import { ArrowRight } from "lucide-react";
import ReactionStudio from "./ReactionStudio";
import "./introduction.css";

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
        <ReactionStudio mode="ore" />
        <p className="diagram-note">Conceptual illustration, not a chemical equation or a measured gold recovery result.</p>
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
        <ReactionStudio mode="sqr" />
        <p className="diagram-note">SQR acts on sulfide; it does not directly dissolve gold or oxidize an entire ore. <a href="https://doi.org/10.1021/bi9003827" target="_blank" rel="noreferrer">SQR structure and function ↗</a> · <a href="https://enzyme.expasy.org/EC/1.8.5.4" target="_blank" rel="noreferrer">EC 1.8.5.4 ↗</a></p>
      </div>
      <div className="intro-story panel">
        <p className="eyebrow">04 · The reference</p>
        <h3>Why Type V SQR?</h3>
        <p>I chose Type V SQR because a well-characterized enzyme from <i>Acidianus ambivalens</i> is available as a structural reference (<a href="https://www.rcsb.org/structure/3H8L" target="_blank" rel="noreferrer">PDB: 3H8L</a>). This allowed me to compare SQR proteins from different acidophilic microorganisms and investigate their sequence and structural similarities.</p>
      </div>
      <div className="intro-bridge panel">
        <div><p className="eyebrow">From biomining to bioinformatics</p><h3>Why compare SQR?</h3><p>This project focuses on biooxidation. I compare SQR homologs from acidophilic bacteria and archaea to explore their similarities, differences and potential relevance to sulfur metabolism. No gold extraction or enzyme activity was measured.</p></div>
        <a href="#question" className="intro-next">Research question <ArrowRight size={18}/></a>
      </div>
    </section>
  );
}

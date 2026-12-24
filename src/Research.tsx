import { useState, createContext, useContext } from "react";
import { S, shared, sample } from "./data";
import { Molecule } from "./Molecule";
import Introduction from "./Introduction";
import { Evidence } from "./Evidence";
import {
  Workflow,
  Dataset,
  DatasetTable,
  Blast,
  Heat,
  Tree,
  Properties,
  PropertyTable,
  Domains,
  Pathway,
  Secondary,
  Track,
  Info,
  Figure,
  Files,
  Sites,
  Caveat,
  Models,
  Restriction,
  Restrictions,
  Shared,
  Alignment,
} from "./Charts";
const Selection = createContext<any>(null);
function Picker({ id }) {
  const { pick, set } = useContext(Selection);
  return (
    <select
      id={id + "Select"}
      aria-label={id + " organism"}
      value={pick(id).id}
      onChange={(e) => set(id, e.target.value)}
    >
      {S.map((s) => (
        <option key={s.id} value={s.id}>
          {s.id} · {s.name}
        </option>
      ))}
    </select>
  );
}
export default function Research() {
  const [selection, update] = useState({ model: "A01" } as Record<
    string,
    string
  >);
  const pick = (id: string) => sample(selection[id] || selection.all || "B01");
  const set = (id, value) => update({ ...selection, [id]: value });
  const choose = (id) => update({ all: id });
  const model = pick("model");
  const [metric, setMetric] = useState(0);
  return (
    <Selection.Provider value={{ pick, set }}>
      <Introduction />
      <section className="intro research-question" id="question">
        <div className="abstract">
          <p className="eyebrow">Acidophiles · Sulfur metabolism · Biomining</p>
          <h3>
            Comparative phylogenetic and structural analysis of SQR homologs
          </h3>
          <p>
            A Type V reference-guided study of sulfide:quinone oxidoreductase in
            acidophilic bacteria and archaea relevant to biomining.
          </p>
          <div className="row">
            <a href="#dataset">Explore the dataset ↗</a>
            <a href="#structure">View protein structures ↗</a>
          </div>
        </div>
        <div>
          <p className="eyebrow">RESEARCH QUESTION</p>
          <h2>How conserved is SQR across acidophilic microorganisms?</h2>
          <p>
            Microbial sulfur oxidation is relevant to biooxidation of sulfide
            minerals, a potential pretreatment for refractory gold ores. SQR
            transfers electrons from sulfide to quinones, linking sulfur
            metabolism to the respiratory chain. This study compares five
            candidate SQR sequences against the experimentally characterized
            Type V enzyme of <i>Acidianus ambivalens</i>.
          </p>
        </div>
      </section>
      <Workflow />
      <section id="dataset">
        <div className="section-head">
          <div>
            <p className="eyebrow">DATA RETRIEVAL</p>
            <h2>Five organisms. One protein family.</h2>
          </div>
          <p>
            NCBI sequence records and evidence from the supplied research files.
          </p>
        </div>
        <Dataset choose={choose} />
        <Evidence stage="dataset" selected={pick("dataset").id} />
        <div className="notice">
          <strong>Classification note.</strong> The original project proposed
          Type V for all five proteins. A01 is a sequence-identical match to the
          characterized reference; B01 has literature support for its exact{" "}
          <i>Acife_2600</i> locus. B02 has species-level Type V literature
          support; A02 and A03 are candidate Type V homologs based on sequence
          and domain evidence. The small within-family tree alone cannot
          establish subtypes. The title is therefore qualified.
        </div>
        <div className="panel scroll">
          <DatasetTable />
        </div>
      </section>
      <section id="sequence">
        <div className="section-head">
          <div>
            <p className="eyebrow">NCBI BLASTP · CLUSTAL OMEGA</p>
            <h2>Sequence analysis</h2>
          </div>
          <p>
            Local similarity searches and multiple alignment reveal shared and
            divergent regions.
          </p>
        </div>
        <div className="two">
          <div className="panel">
            <div className="paneltop">
              <h3>BLASTp search</h3>
              <Picker id="blast" />
            </div>
            <Blast s={pick("blast")} />
            <Evidence stage="blast" selected={pick("blast").id} />
            <p className="muted">
              BLAST percent identity is local alignment identity, not the same
              metric as the MSA identity matrix.
            </p>
          </div>
          <div className="panel">
            <div className="paneltop">
              <h3>Pairwise identity (%)</h3>
              <a className="textlink" href={shared.identity} download>
                Source matrix
              </a>
            </div>
            <Heat />
            <div className="scale">
              <span>Lower identity</span>
              <div></div>
              <span>100%</span>
            </div>
            <p className="muted">
              Highest between distinct proteins: A01–A03 (80.44%); B01–B02
              (80.00%).
            </p>
          </div>
        </div>
        <div className="panel">
          <div className="paneltop">
            <div>
              <h3 id="alignment">Multiple sequence alignment</h3>
              <p className="muted">
                438 columns · 80 identical across all five
              </p>
            </div>
            <a href={shared.msa} download className="textlink">
              Download alignment
            </a>
          </div>
          <Alignment />
          <Evidence stage="msa" />
          <p className="muted">
            Gold = identical amino acid in all five aligned sequences. Dashes
            indicate alignment gaps.
          </p>
        </div>
      </section>
      <section id="phylogeny">
        <div className="section-head">
          <div>
            <p className="eyebrow">CLUSTAL OMEGA · NEWICK</p>
            <h2>Phylogenetic relationships</h2>
          </div>
          <p>Explore the actual saved five-protein tree.</p>
        </div>
        <div className="two tree-layout">
          <div className="panel">
            <div className="paneltop">
              <h3>Distance-based protein tree</h3>
              <a href={shared.tree} download className="textlink">
                Newick file
              </a>
            </div>
            <Tree />
            <Evidence stage="phylogeny" />
            <p className="muted">
              Branch lengths from the exported Newick file; displayed as a
              convenient rooted layout. No outgroup or branch support was
              supplied.
            </p>
          </div>
          <div className="panel">
            <h3>Interpretation</h3>
            <p>
              The two bacterial SQR candidates group closely (80% identity). The
              archaeal proteins A01 and A03 are closely related (80.44%); A02 is
              moderately similar to these two (62.10% and 58.44%). Cross-domain
              identities are approximately 28–31%.
            </p>
            <p>
              This is a protein-family tree, not a species phylogeny. It is
              compatible with domain-associated sequence divergence but does not
              resolve the direction of evolution or certify the Type V subtype.
            </p>
          </div>
        </div>
      </section>
      <section id="properties">
        <div className="section-head">
          <div>
            <p className="eyebrow">EXPASY PROTPARAM</p>
            <h2>Physicochemical properties</h2>
          </div>
          <p>Sequence-derived properties, not measured enzyme kinetics.</p>
        </div>
        <div className="panel">
          <div className="paneltop">
            <h3>Compare theoretical properties</h3>
            <select
              id="propMetric"
              onChange={(e) => setMetric(+e.target.value)}
              aria-label="Select property"
            >
              <option value="0">Molecular weight (kDa)</option>
              <option value="1">Theoretical pI</option>
              <option value="2">Instability index</option>
              <option value="3">Aliphatic index</option>
              <option value="4">GRAVY</option>
            </select>
          </div>
          <Properties index={metric} />
          <Evidence stage="properties" />
          <div className="scroll">
            <PropertyTable />
          </div>
          <p className="muted">
            All instability indices are below 40 in the ProtParam calculation;
            this predicts stability under its sequence-based model, not acid or
            thermal tolerance. Negative GRAVY values indicate overall
            hydrophilic character.
          </p>
        </div>
      </section>
      <section id="domains">
        <div className="section-head">
          <div>
            <p className="eyebrow">INTERPROSCAN</p>
            <h2>Functional domain architecture</h2>
          </div>
          <p>
            All five match the SQR family (IPR052541) and FAD/NAD(P)-binding
            domain signatures.
          </p>
        </div>
        <div className="panel">
          <div className="paneltop">
            <h3>Domain matches across the protein</h3>
            <Picker id="domain" />
          </div>
          <Domains s={pick("domain")} />
          <Evidence stage="domains" selected={pick("domain").id} />
          <p className="muted">
            Predicted domain assignments support family-level annotation; they
            do not prove catalytic activity, exact cofactor binding, or subtype
            membership.
          </p>
        </div>
      </section>
      <section id="pathway">
        <div className="section-head">
          <div>
            <p className="eyebrow">KEGG</p>
            <h2>Sulfur metabolism &amp; biomining</h2>
          </div>
          <p>
            Pathway evidence connects homologs to sulfur oxidation, not direct
            gold dissolution.
          </p>
        </div>
        <div className="two">
          <div className="panel">
            <div className="paneltop">
              <h3>Organism pathway evidence</h3>
              <Picker id="path" />
            </div>
            <Pathway s={pick("path")} />
            <Evidence stage="pathway" selected={pick("path").id} />
          </div>
          <div className="panel">
            <h3>Biomining relevance</h3>
            <img
              className="ore"
              loading="lazy"
              src="assets/pyrite.png"
              alt="Illustrative mineral imagery · sulfide mineral context"
            />
            <div className="process">
              <div>
                <b>Sulfide minerals</b>
                <span>Ore contains sulfur-bearing mineral phases.</span>
              </div>
              <div>
                <b>Microbial oxidation</b>
                <span>
                  Microbial energy metabolism can contribute to oxidation of
                  reduced sulfur compounds.
                </span>
              </div>
              <div>
                <b>Mineral matrix alteration</b>
                <span>
                  Biooxidation may help expose entrapped gold in refractory
                  ores.
                </span>
              </div>
              <div>
                <b>Downstream recovery</b>
                <span>
                  Gold recovery requires separate process steps; not measured in
                  this study.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="secondary">
        <div className="section-head">
          <div>
            <p className="eyebrow">NOVOPRO LABS PROTSS</p>
            <h2>Secondary structure prediction</h2>
          </div>
          <p>
            Predicted helix, sheet and coil proportions from saved
            sequence-matched results.
          </p>
        </div>
        <div className="panel">
          <div className="legend">
            <span>
              <i style={{ background: "#c4a053" }}></i>Alpha helix (H)
            </span>
            <span>
              <i style={{ background: "#5f9bbf" }}></i>Beta strand (E)
            </span>
            <span>
              <i style={{ background: "#777b80" }}></i>Coil (C)
            </span>
          </div>
          <Secondary />
          <div className="paneltop">
            <h3>Residue-level prediction</h3>
            <Picker id="secondary" />
          </div>
          <Track s={pick("secondary")} />
          <Evidence stage="secondary" selected={pick("secondary").id} />
          <p className="muted">
            Q3 prediction categories; not experimentally assigned secondary
            structure. Q8 source outputs are available in the exported summary.
          </p>
        </div>
      </section>
      <section id="structure">
        <div className="section-head">
          <div>
            <p className="eyebrow">SWISS-MODEL · PYMOL</p>
            <h2>Three-dimensional structure</h2>
          </div>
          <p>
            Inspect actual model coordinates and the student's saved functional
            residue visualizations.
          </p>
        </div>
        <div className="panel">
          <div className="paneltop">
            <div>
              <h3>Interactive molecular explorer</h3>
              <p className="muted">
                {model.id} · <i>{model.name}</i> · {model.accession}
              </p>
            </div>
            <Picker id="model" />
          </div>
          <div className="viewer-grid">
            <Molecule key={model.id} s={model} />
            <Info s={model} />
          </div>
          <Evidence stage="structure" selected={model.id} />
          <div className="legend">
            <span>
              <i style={{ background: "#d5ad48" }}></i>Conserved
            </span>
            <span>
              <i style={{ background: "#f05261" }}></i>Catalytic Cys equivalent
            </span>
            <span>
              <i style={{ background: "#4196ff" }}></i>FAD-site equivalent
            </span>
            <span>
              <i style={{ background: "#68c68b" }}></i>Potential catalytic Asp
            </span>
            <span>
              <i style={{ background: "#a0a5ab" }}></i>Other residues
            </span>
          </div>
        </div>
        <div className="two">
          <div className="panel">
            <h3 id="residues">Original PyMOL visualization</h3>
            <Figure
              src={model.files.pymol}
              alt="Original PyMOL visualization"
            />
            <Files s={model} keys="pymol session pdb modelReport" />
            <Evidence stage="residues" selected={model.id} />
          </div>
          <div className="panel">
            <h3>Reference-guided residue mapping</h3>
            <Sites s={model} />
            <p className="muted">
              Cys129, Cys178, Cys350 and Asp215/Asp353 are mapped from the
              characterized <i>A. ambivalens</i> reference. Equivalent positions
              in the remaining proteins are proposed annotations, not
              experimental validation. FAD itself is not displayed.
            </p>
            <Caveat s={model} />
          </div>
        </div>
        <div className="panel scroll">
          <h3>Model quality and coordinate coverage</h3>
          <Models />
          <p className="muted">
            GMQE and QMEANDisCo are model quality estimates. A01 and A03 use the
            3H8L template and have 356 modeled residues per chain (409 residues
            in each target). Reported template coverage of 1.0 does not mean
            that all residues have coordinates. The other three models use
            AlphaFold-derived templates.
          </p>
        </div>
      </section>
      <section id="restriction">
        <div className="section-head">
          <div>
            <p className="eyebrow">NEBCUTTER</p>
            <h2>Restriction enzyme mapping</h2>
          </div>
          <p>Sequence-based maps for all five linear coding sequences.</p>
        </div>
        <div className="panel">
          <div className="paneltop">
            <h3>Predicted recognition sites</h3>
            <Picker id="restriction" />
          </div>
          <Restriction s={pick("restriction")} />
          <Evidence stage="restriction" selected={pick("restriction").id} />
          <div className="scroll">
            <Restrictions />
          </div>
          <p className="muted">
            AurumBio maps rendered from NEBcutter's returned recognition
            coordinates. Counts refer to the selected NEB enzyme catalog, not
            all known enzymes or experimental digestion.
          </p>
        </div>
      </section>
      <section id="discussion">
        <div className="section-head">
          <div>
            <p className="eyebrow">SYNTHESIS</p>
            <h2>Discussion &amp; conclusion</h2>
          </div>
        </div>
        <div className="findings">
          <article className="panel">
            <h3>Conservation across domains</h3>
            <p>
              The multiple alignment has 80 fully identical columns. Conserved
              cysteine and aspartate positions support a common structural
              framework and a hypothesis of shared catalytic chemistry.
            </p>
          </article>
          <article className="panel">
            <h3>Different FAD-site residues</h3>
            <p>
              The reference covalent attachment residue Cys129 aligns with Cys
              in A02/A03, Ser141 in B01 and Thr136 in B02. These substitutions
              suggest a difference worth investigating, but do not prove
              alternative FAD attachment or a change in activity.
            </p>
          </article>
          <article className="panel">
            <h3>Structural limits</h3>
            <p>
              Model confidence is predicted rather than measured; A01/A03
              coordinates omit the C-terminal segment. The study does not
              quantify structural RMSD or experimentally test protein stability,
              cofactor binding, or catalysis.
            </p>
          </article>
        </div>
        <div className="conclusion">
          <p className="eyebrow">CONCLUSION</p>
          <h3>
            A shared SQR family, with distinct evolutionary and functional
            features.
          </h3>
          <p>
            Comparative bioinformatics supports the identification of five
            acidophilic SQR homologs with conserved structural and
            catalytic-site features. The workflow demonstrates sequence
            retrieval, alignment, phylogenetic inference, annotation, structure
            prediction and visualization. The relationship to biomining is
            mechanistic context, not a demonstrated increase in gold recovery.
          </p>
        </div>
        <div className="panel">
          <h3>Data audit &amp; limitations</h3>
          <ul>
            <li>
              All five raw protein FASTAs match the saved MSA and secondary
              structure sequences. All five NEBcutter ORFs match their protein
              sequences.
            </li>
            <li>
              All five PDBs contain the mapped functional residues, with
              incomplete coordinates for A01/A03. InterPro family assignments
              are computational predictions.
            </li>
            <li>
              KEGG organism pathway for A01 was unavailable in the collected
              data; B01 pathway is available without a saved entry text.
            </li>
            <li>
              The manual also covers DDBJ, EMBL, Ensembl and additional BLAST
              variants. Separate results for those are not in this archive; NCBI
              and related tools form the actual workflow shown.
            </li>
            <li>
              Type V membership beyond accession-level support is provisional; a
              reference-rich subtype tree and biochemical tests would strengthen
              the classification.
            </li>
          </ul>
        </div>
      </section>
      <section id="references">
        <div className="section-head">
          <div>
            <p className="eyebrow">REFERENCES</p>
            <h2>References &amp; research files</h2>
          </div>
          <p>Scientific background and original NCBI records for the five proteins.</p>
        </div>
        <div className="two">
          <div className="panel">
            <h3 id="biooxidation-references">Biooxidation &amp; biomining</h3>
            <ol className="refs">
              <li>
                Rawlings DE (2005). Characteristics and adaptability of iron- and sulfur-oxidizing microorganisms used for the recovery of metals from minerals and their concentrates. <i>Microbial Cell Factories</i> 4:13.{" "}
                <a href="https://doi.org/10.1186/1475-2859-4-13" target="_blank" rel="noreferrer">Article ↗</a>
              </li>
              <li>
                Roberto FF &amp; Schippers A (2022). Progress in bioleaching: part B, applications of microbial processes by the minerals industries. <i>Applied Microbiology and Biotechnology</i> 106:5913–5928.{" "}
                <a href="https://doi.org/10.1007/s00253-022-12085-9" target="_blank" rel="noreferrer">Article ↗</a>
              </li>
            </ol>
            <h3 className="spaced" id="sqr-references">Sulfide:quinone oxidoreductase (SQR)</h3>
            <ol className="refs">
              <li>
                Brito JA et al. (2009). Structural and functional insights into sulfide:quinone oxidoreductase. <i>Biochemistry</i> 48:5613–5622.{" "}
                <a href="https://doi.org/10.1021/bi9003827" target="_blank" rel="noreferrer">Article ↗</a> ·{" "}
                <a href="https://www.rcsb.org/structure/3H8L" target="_blank" rel="noreferrer">PDB 3H8L ↗</a>
              </li>
              <li>
                Marcia M et al. (2010). A new structure-based classification of sulfide:quinone oxidoreductases. <i>Proteins</i> 78:1073–1083.{" "}
                <a href="https://doi.org/10.1002/prot.22665" target="_blank" rel="noreferrer">Article ↗</a>
              </li>
              <li>
                Gregersen LH, Bryant DA &amp; Frigaard NU (2011). Mechanisms and evolution of oxidative sulfur metabolism in green sulfur bacteria. <i>Frontiers in Microbiology</i> 2:116.{" "}
                <a href="https://doi.org/10.3389/fmicb.2011.00116" target="_blank" rel="noreferrer">Article ↗</a>
              </li>
              <li>
                Liljeqvist M, Rzhepishevska OI &amp; Dopson M (2013). Gene identification and substrate regulation in <i>Acidithiobacillus ferrivorans</i>. <i>Applied and Environmental Microbiology</i> 79:951–957.{" "}
                <a href="https://doi.org/10.1128/AEM.02989-12" target="_blank" rel="noreferrer">Article ↗</a>
              </li>
              <li>
                Shuman KE (2016). <i>Metabolic and regulatory properties of sulfide oxidation in Chlorobaculum tepidum.</i> PhD dissertation, University of Delaware (Fig. 1.1).{" "}
                <a href="https://udspace.udel.edu/server/api/core/bitstreams/99a334f8-47c9-4c4c-93ca-b3ea5b1ea145/content" target="_blank" rel="noreferrer">Dissertation ↗</a>
              </li>
              <li>
                M-CSA: SQR mechanism and catalytic residues.{" "}
                <a href="https://www.ebi.ac.uk/thornton-srv/m-csa/entry/320/" target="_blank" rel="noreferrer">Entry 320 ↗</a> ·{" "}
                <a href="https://enzyme.expasy.org/EC/1.8.5.4" target="_blank" rel="noreferrer">EC 1.8.5.4 ↗</a>
              </li>
            </ol>
          </div>
          <div className="panel">
            <h3 id="ncbi-references">NCBI protein records</h3>
            <p className="muted">Original source sequences for all five organisms in this project.</p>
            <ol className="refs">
              {S.map((s) => (
                <li key={s.id}>
                  <strong>{s.id}</strong> · <i>{s.name}</i><br />
                  <a href={"https://www.ncbi.nlm.nih.gov/protein/" + s.accession} target="_blank" rel="noreferrer">{s.accession} ↗</a>
                </li>
              ))}
            </ol>
            <h3 className="spaced">Original research files</h3>
            <Shared />
            <div className="paneltop">
              <label htmlFor="fileSelect">Dataset files</label>
              <Picker id="file" />
            </div>
            <Files s={pick("file")} />
            <details className="spaced">
              <summary>Analysis tool links</summary>
              <div className="tools-list">
                <a href="https://www.ncbi.nlm.nih.gov/">NCBI</a>
                <a href="https://blast.ncbi.nlm.nih.gov/">BLAST</a>
                <a href="https://www.ebi.ac.uk/jdispatcher/msa/clustalo">Clustal Omega</a>
                <a href="https://web.expasy.org/protparam/">ProtParam</a>
                <a href="https://www.ebi.ac.uk/interpro/">InterPro</a>
                <a href="https://www.kegg.jp/">KEGG</a>
                <a href="https://swissmodel.expasy.org/">SWISS-MODEL</a>
                <a href="https://pymol.org/">PyMOL</a>
                <a href="https://nc3.neb.com/NEBcutter/">NEBcutter</a>
                <a href="https://services.novoprolabs.com/tools/secondary-structure-prediction">NovoPro ProtSS</a>
              </div>
            </details>
          </div>
        </div>
      </section>
      <footer className="site-footer">
        <div className="footer-brand">
          <div className="uni-badge uni-badge-sm">
            <img
              src="./assets/ejust-logo.png"
              alt="Egypt-Japan University of Science and Technology (E-JUST)"
            />
          </div>
          <div className="footer-meta">
            <div>
              <strong>Project by:</strong> El Hussein Mohamed Ahmed Abdelrhman
              Mahfouz · 720240080 · Level 3 · Fall 2026/2027
            </div>
            <div>
              TMI-313 Introduction to Bioinformatics · Submitted to{" "}
              <strong>Prof. Mohamed Ghazy</strong>
            </div>
          </div>
        </div>
        <span>
          AurumBio · Egypt-Japan University of Science and Technology (E-JUST)
        </span>
      </footer>
    </Selection.Provider>
  );
}

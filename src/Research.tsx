import { useState, createContext, useContext } from "react";
import { S, shared, sample } from "./data";
import { Molecule } from "./Molecule";
import Introduction from "./Introduction";
import Advanced from "./Advanced";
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
            Comparing SQR proteins from five microorganisms that live in acidic environments.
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
            I used bioinformatics tools to compare the SQR protein in five
            microorganisms. The aim is to see which parts of the protein are
            similar, where they differ, and how this relates to sulfur metabolism.
            The study uses a known Type V SQR protein as a reference.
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
        <p className="muted">All five sequences match the SQR family. Type V is the reference subtype; not all five have been experimentally confirmed as Type V.</p>
        <Advanced label="Type V classification and evidence">
          <p>The original project proposed
          Type V for all five proteins. A01 is a sequence-identical match to the
          characterized reference; B01 has literature support for its exact{" "}
          <i>Acife_2600</i> locus. B02 has species-level Type V literature
          support; A02 and A03 are candidate Type V homologs based on sequence
          and domain evidence. The small within-family tree alone cannot
          establish subtypes. The title is therefore qualified.</p>
        </Advanced>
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
            BLAST compares each protein with database sequences. Clustal Omega
            aligns all five proteins to find similar and different regions.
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
            <p className="muted">Identity shows how much of the aligned region is identical. Query cover shows how much of the query was aligned, and a lower E-value means a more significant match.</p>
            <Advanced label="Local alignment vs. multiple alignment">
              <p>BLAST percent identity is local alignment identity, not the same metric as the MSA identity matrix.</p>
            </Advanced>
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
              Shorter branches represent smaller sequence distances in this protein tree.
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
            <p>This tree compares the SQR proteins, not the evolutionary history of the entire organisms.</p>
            <Advanced label="Tree method and limitations">
              <p>Branch lengths come from the exported Newick file, displayed in a convenient rooted layout. No outgroup or branch support was supplied. The tree cannot establish the direction of evolution or confirm Type V membership.</p>
            </Advanced>
          </div>
        </div>
      </section>
      <section id="properties">
        <div className="section-head">
          <div>
            <p className="eyebrow">EXPASY PROTPARAM</p>
            <h2>Physicochemical properties</h2>
          </div>
          <p>ProtParam estimates protein properties from amino acid sequences. These are predictions, not lab measurements.</p>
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
            InterPro identifies protein families and important regions. All five
            proteins match the SQR family.
          </p>
        </div>
        <div className="panel">
          <div className="paneltop">
            <h3>Domain matches across the protein</h3>
            <Picker id="domain" />
          </div>
          <Domains s={pick("domain")} />
          <Evidence stage="domains" selected={pick("domain").id} />
          <p className="muted">Shared domains suggest that the proteins may have similar functions. The result does not prove enzyme activity.</p>
          <Advanced label="Domain signatures and interpretation">
            <p>All five match the SQR family (IPR052541) and FAD/NAD(P)-binding domain signatures. The predicted assignments do not prove exact cofactor binding, catalytic activity or subtype membership.</p>
          </Advanced>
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
            The prediction shows whether each amino acid is likely to be part of
            a helix, strand or coil. These structures were not measured experimentally.
          </p>
          <Advanced label="Secondary structure prediction format">
            <p>Q3 groups predictions into three structural classes. Q8 source outputs are available in the exported summary.</p>
          </Advanced>
        </div>
      </section>
      <section id="structure">
        <div className="section-head">
          <div>
            <p className="eyebrow">SWISS-MODEL · PYMOL</p>
            <h2>Three-dimensional structure</h2>
          </div>
          <p>
            SWISS-MODEL predicts the protein shape, and PyMOL helps visualize
            important amino acids in 3D.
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
            <div>
              <p>Rotate and zoom the predicted protein. Gold shows amino acids shared across all five aligned proteins; other colors mark possible functional sites.</p>
              <Advanced label="Individual model information">
                <Info s={model} />
              </Advanced>
            </div>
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
            <h3>Important amino acids</h3>
            <p>By comparing sequences with a known SQR protein, I can locate amino acids that may be important for its function. A matching amino acid does not prove that the enzyme works in exactly the same way.</p>
            <Advanced label="Catalytic residues and FAD-site mapping">
              <div className="scroll"><Sites s={model} /></div>
              <p className="muted">
                Cys129, Cys178, Cys350 and Asp215/Asp353 are mapped from the
                characterized <i>A. ambivalens</i> reference. Equivalent positions
                in the remaining proteins are proposed annotations, not
                experimental validation. FAD itself is not displayed.
              </p>
              <Caveat s={model} />
            </Advanced>
          </div>
        </div>
        <div className="panel">
          <h3>How reliable are the models?</h3>
          <p>These 3D structures are computer predictions based on reference structures. Some amino acids may not be included in the model. They are not experimentally determined structures of all five proteins.</p>
          <Advanced label="Model quality scores and coordinate coverage">
            <div className="scroll"><Models /></div>
            <p className="muted">
              GMQE and QMEANDisCo are model quality estimates. A01 and A03 use the
              3H8L template and have 356 modeled residues per chain (409 residues
              in each target). Reported template coverage of 1.0 does not mean
              that all residues have coordinates. The other three models use
              AlphaFold-derived templates.
            </p>
          </Advanced>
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
              The alignment shows 80 positions that are identical in all five proteins.
              This suggests that some parts of SQR are important across different organisms.
            </p>
          </article>
          <article className="panel">
            <h3>Differences between proteins</h3>
            <p>Some amino acids near the potential FAD-binding region differ between organisms. More experiments would be needed to know whether these differences affect the enzyme.</p>
            <Advanced label="Specific amino acid differences">
              <p>The reference covalent attachment residue Cys129 aligns with Cys in A02/A03, Ser141 in B01 and Thr136 in B02. These substitutions do not prove alternative FAD attachment or a change in activity.</p>
            </Advanced>
          </article>
          <article className="panel">
            <h3>Structural limits</h3>
            <p>
              The protein models and their predicted functions need experimental validation.
              This project did not measure enzyme activity, stability or gold recovery.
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
          <p>All analysis is based on the original computational results. Not every tool in the manual was used, and the predictions are not experimental proof.</p>
          <Advanced label="Detailed data checks and limitations">
          <ul>
            <li>A01/A03 coordinates omit the C-terminal segment. Structural RMSD was not calculated. Protein stability, cofactor binding and catalysis were not experimentally tested.</li>
            <li>Conserved cysteine and aspartate positions support a common structural framework and a hypothesis of shared catalytic chemistry.</li>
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
          </Advanced>
        </div>
      </section>
      <section id="references">
        <div className="section-head">
          <div>
            <p className="eyebrow">REFERENCES</p>
            <h2>References &amp; research files</h2>
          </div>
          <p>SQR literature and original NCBI flatfiles for the five proteins.</p>
        </div>
        <div className="two">
          <div className="panel">
            <h3 id="sqr-references">Sulfide:quinone oxidoreductase (SQR)</h3>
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
                Liljeqvist M, Rzhepishevska OI &amp; Dopson M (2013). Gene identification and substrate regulation in <i>Acidithiobacillus ferrivorans</i>. <i>Applied and Environmental Microbiology</i> 79:951–957.{" "}
                <a href="https://doi.org/10.1128/AEM.02989-12" target="_blank" rel="noreferrer">Article ↗</a>
              </li>
              <li>
                M-CSA: SQR mechanism and catalytic residues.{" "}
                <a href="https://www.ebi.ac.uk/thornton-srv/m-csa/entry/320/" target="_blank" rel="noreferrer">Entry 320 ↗</a> ·{" "}
                <a href="https://enzyme.expasy.org/EC/1.8.5.4" target="_blank" rel="noreferrer">EC 1.8.5.4 ↗</a>
              </li>
            </ol>
          </div>
          <div className="panel">
            <h3 id="ncbi-references">NCBI protein flatfiles (GenPept)</h3>
            <p className="muted">Original annotated protein records for all five organisms in this project.</p>
            <ol className="refs">
              {S.map((s) => (
                <li key={s.id}>
                  <strong>{s.id}</strong> · <i>{s.name}</i><br />
                  <a href={"https://www.ncbi.nlm.nih.gov/protein/" + s.accession + "?report=GenPept"} target="_blank" rel="noreferrer">{s.accession} · Flatfile ↗</a>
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

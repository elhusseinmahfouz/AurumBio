import { useState } from "react";
import { Tree } from "./Charts";
import { shared } from "./data";
import cdsTree from "../public/assets/phylogeny-comparison/SQR_CDS_ClustalOmega.phylotree?raw";
import { Evidence } from "./Evidence";
import comparison from "./phylogeny-comparison.json";
import { Download, Dna, GitBranch, Microscope } from "lucide-react";
import "./phylogeny-comparison.css";

const asset = "assets/phylogeny-comparison/";
const pct = (n: number) => n.toFixed(2) + "%";

export default function PhylogenyComparison() {
  const [pair, setPair] = useState("A01-A03");
  const selected = comparison.pairs.find(p => p.a + "-" + p.b === pair)!;
  return (
    <section id="phylogeny">
      <div className="section-head">
        <div>
          <p className="eyebrow">CLUSTAL OMEGA · PROTEIN &amp; CDS</p>
          <h2>Phylogenetic relationships</h2>
        </div>
        <p>Two levels of the same SQR gene: protein and coding DNA, across the original five microorganisms.</p>
      </div>
      <div className="phylo-stats">
        <div><span>Matched dataset</span><strong>5 / 5</strong><small>CDS translations verified</small></div>
        <div><span>Original protein alignment</span><strong>438 aa</strong><small>Alignment columns</small></div>
        <div><span>CDS alignment</span><strong>1,314 nt</strong><small>Clustal Omega alignment columns</small></div>
      </div>
      <div className="two phylo-trees">
        <div className="panel">
          <p className="eyebrow"><GitBranch size={14} /> PROTEIN LEVEL</p>
          <div className="paneltop">
            <h3>SQR amino acid tree</h3>
            <a href={shared.tree} download className="textlink">Newick file</a>
          </div>
          <div className="phylo-method-label">Original Clustal Omega protein tree</div>
          <Tree />
          <Evidence stage="phylogeny" />
          <p className="muted">Original tree exported from Clustal Omega using the 438-column protein alignment. A01–A03 and B01–B02 are the closest protein pairs.</p>
        </div>
        <div className="panel">
          <p className="eyebrow"><Dna size={14} /> DNA LEVEL · NEW ANALYSIS</p>
          <div className="paneltop">
            <h3>SQR coding DNA (CDS) tree</h3>
            <a href={asset + "SQR_CDS_ClustalOmega.phylotree"} download className="textlink">Newick file</a>
          </div>
          <div className="phylo-method-label">Clustal Omega · DNA sequence type</div>
          <Tree newick={cdsTree} level="dna" dnaSamples={comparison.samples} />
          <Evidence stage="phylogeny-dna" />
          <div className="links phylo-downloads">
            <a href={asset + "SQR_CDS_coding_strand.fasta"} download><Download size={14} /> CDS FASTA</a>
            <a href={asset + "SQR_CDS_ClustalOmega.aln"} download><Download size={14} /> Clustal Omega alignment</a>
          </div>
          <p className="muted">The same five coding DNA sequences were aligned directly with Clustal Omega. The interactive tree uses its exported phylogenetic Newick result.</p>
        </div>
      </div>
      <div className="notice">
        <strong>Reading the trees.</strong> Gold = Bacteria; blue = Archaea. Hover or tap a branch to inspect its length. Both Clustal distance trees are displayed in a convenient layout; no outgroup or bootstrap support was supplied. Branch lengths use different alphabets and should not be compared as absolute evolutionary rates.
      </div>
      <div className="panel phylo-comparison">
        <div className="paneltop">
          <div><p className="eyebrow">MATCHED SITE COMPARISON</p><h3>Do the trees tell the same story?</h3></div>
          <select aria-label="Select organism pair" value={pair} onChange={e => setPair(e.target.value)}>
            {comparison.pairs.map(p => <option key={p.a+"-"+p.b} value={p.a+"-"+p.b}>{p.a} – {p.b}</option>)}
          </select>
        </div>
        <div className="phylo-stat-row">
          <div><span>Protein identity</span><strong>{pct(selected.proteinIdentity)}</strong><div className="phylo-meter"><i style={{width: selected.proteinIdentity + "%"}} /></div></div>
          <div><span>DNA identity</span><strong>{pct(selected.dnaIdentity)}</strong><div className="phylo-meter dna"><i style={{width: selected.dnaIdentity + "%"}} /></div></div>
          <div><span>Same amino acid, different codon</span><strong>{selected.sameAADifferentCodon}</strong><small>of {comparison.codonColumns} paired codons</small></div>
        </div>
        <p>Both trees recover the same main unrooted groupings: the bacterial pair B01–B02 and the archaeal pair A01–A03, with A02 separate from both pairs. For A01–A03, 80.30% of matched amino acids are identical compared with 72.91% of matched DNA bases; 167 codons differ while encoding the same amino acid. B01–B02 show a similar pattern (79.80% amino acid identity and 74.63% DNA identity).</p>
        <p className="muted">The identity comparison is a separate codon-matched calculation over 406 ungapped amino acid positions and their 1,218 corresponding bases, not the direct Clustal Omega alignments or their identity matrices. DNA and protein percentages have different alphabets; more identity alone does not prove a better tree. These are gene-family relationships, not a species tree or proof of enzyme function.</p>
        <div className="links"><a href={asset+"SQR_matched_pairwise_identity.csv"} download><Download size={14} /> Pairwise results CSV</a></div>
      </div>
      <div className="two phylo-explain">
        <article className="panel">
          <p className="eyebrow">WHY PROTEIN FOR SQR?</p>
          <h3><GitBranch size={19} /> Compare the enzyme itself</h3>
          <ul>
            <li>SQR is a protein-coding enzyme. Its amino acid sequence is directly related to its structure, catalytic residues and function.</li>
            <li>Several DNA codons can encode the same amino acid. For example, GTT and GTC both encode valine.</li>
            <li>Protein sequences can make conserved regions easier to recognize across distant bacteria and archaea, while synonymous DNA changes and repeated substitutions can obscure some of that signal.</li>
            <li>DNA still matters: it retains synonymous variation and may distinguish closely related strains that have nearly identical proteins.</li>
          </ul>
          <p className="notice">For this project, protein is the main comparison because the question is about SQR conservation, not because DNA is always less accurate.</p>
          <a className="textlink" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10627555/" target="_blank" rel="noreferrer">DNA vs. protein phylogenies ↗</a>
        </article>
        <article className="panel">
          <p className="eyebrow">WHY DNA FOR 16S rRNA?</p>
          <h3><Microscope size={19} /> Compare a ribosomal RNA marker</h3>
          <ul>
            <li>The 16S rRNA gene encodes functional RNA in the small ribosomal subunit, not a protein. There is no corresponding amino acid sequence to translate and compare.</li>
            <li>It occurs in bacteria and archaea. Conserved regions support alignment, while variable regions distinguish many microbial lineages.</li>
            <li>Its DNA sequence is commonly used for identification and taxonomic relationships, rather than the conservation of one specific enzyme.</li>
            <li>16S does not always separate closely related species; a multilocus or genome-based analysis may provide more resolution.</li>
          </ul>
          <p className="notice">The SQR CDS tree compares the enzyme's coding gene. A 16S tree would answer a different question about the organisms' relationships; no 16S tree was calculated here.</p>
          <a className="textlink" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7484979/" target="_blank" rel="noreferrer">16S rRNA gene sequencing ↗</a>
        </article>
      </div>
      <div className="panel">
        <details className="phylo-provenance">
          <summary>Methods &amp; reproducible analysis files</summary>
          <p>All five original CDS FASTA records were translated with the bacterial/archaeal genetic code (NCBI table 11) and checked against the exact corresponding protein FASTA. B01 was supplied as the genomic strand and was reverse-complemented: its translated sequence then matched all 435 amino acids. All five validated coding-strand sequences (including terminal stops) were submitted to the EMBL-EBI Clustal Omega web tool using DNA sequence type. The resulting 1,314-column nucleotide alignment and phylogenetic Newick are archived with a screenshot of the job result. For the separate matched-site identity comparison, terminal stops and gapped codon columns were excluded from the protein-guided codon alignment, retaining 406 amino acids / 1,218 nucleotides.</p>
          <p className="muted">This is an exploratory comparison using five sequences and distance trees. No inference of branch confidence, species ancestry or exact SQR subtype is made.</p>
          <div className="links">
            <a href={asset + "SQR_phylogeny_comparison.json"} download><Download size={14} /> Matched-site results JSON</a>
            <a href={asset + "SQR_CDS_ClustalOmega.phylotree"} download><Download size={14} /> CDS tree Newick</a>
            <a href="https://github.com/elhusseinmahfouz/AurumBio/blob/main/scripts/compare_sqr_phylogeny.py" target="_blank" rel="noreferrer">Matched-site comparison script ↗</a>
            <a href="https://pubmed.ncbi.nlm.nih.gov/16845082/" target="_blank" rel="noreferrer">Codon alignment method ↗</a>
          </div>
        </details>
      </div>
    </section>
  );
}

# AurumBio

**Live website:** https://tmi-313-elhussein.vercel.app/

**Latest research data:** [public/assets](public/assets) · [Validation report](public/assets/validation/AurumBio_Validation_Report.pdf) · [NCBI rechecked records](public/assets/validation/ncbi) · [CDS tree and comparison files](public/assets/phylogeny-comparison)

## Present on Windows

1. Extract the entire ZIP into a writable folder. Install Node.js LTS (22.12 or newer, 24 recommended) if needed.
2. Double-click **Start AurumBio.cmd**, or open a terminal in this folder and run `node serve.mjs`.
3. Open http://127.0.0.1:4174 in Chrome or Edge. Keep the terminal open. Press Ctrl+C to stop.

The launcher serves a locally generated production build on this computer only. If you cloned the repository, run npm install and npm run build first. A previously built distribution requires no npm install or internet connection. External publications and database websites need internet access. Opening index.html directly bypasses the local server and will not work.

## Presenting

Select Present to request fullscreen. Left and right move between sections. Scroll within longer sections. When a form control has focus, it keeps its normal arrow keys. Escape exits fullscreen. For an expanded figure, close that figure first. If fullscreen is blocked, section controls still work.

Dataset selections set the organism throughout the study. Individual sample selectors override that choice locally. Use the methodology links for direct access to results. Use the plus and minus buttons to zoom into a tree or image and drag to pan. BLAST columns sort by clicking their headings. Saved PDF-only results remain available without invented rows.

The opening view uses chain A of the A01 SWISS-MODEL PDB in gold. Its colors are decorative. The structure section uses the original residue classifications and colors. Drag to rotate and Shift-drag to pan. Surface shows a van der Waals surface. Trace follows the protein backbone. Large structures and surfaces can take several seconds to draw. Enable hardware acceleration for WebGL. Original PyMOL figures are used if the viewer cannot initialize. Missing coordinates and missing organism-specific results are not filled in.

## Development

Run these commands in the extracted project folder. Install dependencies with an internet connection.

    npm install
    npm run dev

Open the local address printed by Vite. After editing, run the following to update the Windows preview and verify the data.

    npm run build
    node verify.mjs

## Vercel

Import the project root containing package.json. Choose Vite, Node 24, build command `npm run build`, output directory `dist`. No environment variables are needed. Only publish the research files if you have permission to share them. The original ZIP remains outside the build.

## Project map

- src/main.tsx and Metrics.tsx provide the introduction, navigation and presentation controls.
- src/Research.tsx contains the research narrative, evidence, references and organism selection.
- src/Charts.tsx provides interactive comparisons, maps, tables, workflow and downloads.
- src/Molecule.tsx loads 3Dmol.js and the supplied model files on demand.
- src/data.ts exposes the original data and preserves the source Newick parser and classification labels.
- src/style.css contains responsive layout, typography, motion and design tokens.
- public contains the original data.js, research assets, evidence, and supplementary CDS phylogeny and validation. SHA256SUMS.txt lists every public data/evidence file. verify.mjs checks source and production copies.
- dist is the built site. serve.mjs is only for local previews.
- The original uploaded research archive remains unchanged in the [research-data release](https://github.com/elhusseinmahfouz/AurumBio/releases/tag/research-data). The current repository contains the latest supplementary data and evidence; download the current main branch ZIP to obtain the latest source and data.

React, TypeScript, Vite, Tailwind CSS, Motion, Lucide and 3Dmol.js power the frontend. The charts use React with native SVG and HTML. Fonts are bundled locally.

### Supplemental DNA-level SQR phylogeny

The original five CDS/protein FASTAs are used. B01's genomic strand is
reverse-complemented; all five CDS translations match the corresponding
protein exactly. The original Clustal protein alignment guides the codon
alignment; terminal stops and gapped codons are removed from distance
inference. The DNA and matched protein neighbor-joining trees use uncorrected
p-distances over 1,218 nucleotide sites / 406 amino acids respectively. These
are unrooted exploratory gene trees without bootstrap support. The original
Clustal tree remains available.

To regenerate the supplemental files:
```sh
python -m pip install biopython==1.89
python scripts/compare_sqr_phylogeny.py
```

Inputs and derived FASTA, Newick, CSV and JSON are under `public/assets/`.

The live CDS tree now uses the genuine EMBL-EBI Clustal Omega DNA run
(29 December 2026, job clustalo-I20261229-153112-0316-6202028-p1m).
The original protein tree is retained, and the supplemental matched-site
calculations above are separate from the published Clustal tree results.
The Clustal screenshot, alignment and Newick are archived alongside the input.

## Final data validation (29 December 2026)

- All 5 protein sequences and all 5 genomic regions independently re-fetched from NCBI match the archived inputs exactly; B01 requires reverse complementation to translate. All five translated CDS match the original proteins.
- Both Clustal Omega trees were independently reconstructed from the archived alignments, with the same unrooted splits and branch distances agreeing within 0.00002. Independent bootstrap: 1,000 replicates per alignment, both splits 100%. The original Clustal exports do not include bootstrap support.
- A01 matches Q7ZAG8.1 (100%; 3H8L template 99.76%); B01 is the published Acife_2600 locus; B02 exactly matches the historical Type V accession ZP_05293376.1. A02 and A03 are SQR-family subtype candidates.
- Archived BLAST, ProtParam, secondary structure, InterProScan, SWISS-MODEL/PyMOL, KEGG and NEBcutter values were cross-checked against their corresponding source files. This is computational data validation, not a wet-lab study.

Run the offline audit (requires NumPy, Biopython and the Poppler pdftotext command):

    python scripts/validate_research.py
    npm run build
    npm run verify

See [VALIDATION.md](VALIDATION.md) and [the evidence PDF](public/assets/validation/AurumBio_Validation_Report.pdf).

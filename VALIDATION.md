# Final validation — 29 December 2026

AurumBio is an undergraduate Introduction to Bioinformatics project. The validation below checks the provenance, internal consistency, and reproducibility of the data; it does not experimentally confirm enzyme function, SQR subtype membership, or gold recovery.

## Sequence and phylogenetic checks

- NCBI GenPept protein records and genomic FASTAs were retrieved again for each accession/coordinate range, archived in `public/assets/validation/ncbi/`, and matched exactly against all five original protein and genomic FASTA files. B01 is a reverse-strand CDS (GenPept `complement(CP002985.1:2585118..2586425)`); using its reverse complement makes all 435 amino acids match. All five CDS translate exactly with NCBI table 11. CDS lengths include terminal stop codons.
- Protein Clustal Omega MSA: 438 columns, 80 fully identical nongap positions. CDS Clustal Omega MSA: 1,314 columns, 312 fully identical nongap positions. All ten rows ungap to their correct inputs.
- Clustal Omega CDS job `clustalo-I20261229-153112-0316-6202028-p1m` produced the archived Newick and screenshot. The deployed interactive trees use their respective original Clustal Newick exports.
- Independently reconstructed neighbor-joining trees using uncorrected p-distances and pairwise gap deletion recover the same unrooted splits (B01/B02, A01/A03). Original protein tree tip-to-tip distances agree within 0.00001056; original DNA tree within 0.00000804. An independent 1,000-site bootstrap (seed 313) per alignment recovers both splits in 100% of replicates. The exported Clustal trees themselves do not contain bootstrap values or an explicit outgroup. These are exploratory gene-family trees, not species phylogenies.
- The matched-site comparison over 406 aligned ungapped amino acids / 1,218 coding bases is separate from the direct Clustal alignments. Recomputed all ten pairwise identities and synonymous-codon counts.
- A01 matches characterized Q7ZAG8.1 (100%); 3H8L template identity is 99.76%. B01 GenPept locus Acife_2600 corresponds to the published Type V assignment (Liljeqvist et al., 2013; doi:10.1128/AEM.02989-12). B02 AIA55076.1 matches historical ZP_05293376.1 for all 430 amino acids; the historical record is in the Type V SqrE grouping of Gregersen et al. 2011, PMC3153061, Fig. 3. The 5-sequence study does not establish exact subtype for A02 and A03.

## Archived analytical data checks

- BLAST CSV-backed displayed accessions and numeric values matched the source exports; B01 NR remains PDF-only. Spreadsheet hyperlink formulas were normalized for presentation without modifying source CSV files.
- ProtParam theoretical molecular weight, pI, instability index, aliphatic index and GRAVY matched all five saved PDFs.
- Secondary structure PDF input FASTAs, exported prediction sequences, Q3 counts, lengths and derived rounded percentages agree. Prediction models were not independently rerun.
- All InterPro signatures displayed match their source TSV rows and appropriate sequence MD5/length, with IPR052541 and FAD-binding signatures. The prediction does not prove activity or exact subtype.
- Five PDB files match model-report archive bytes; model target sequences, template metadata and quality estimates match archived reports. Each stored coordinate residue matches its FASTA position, all five mapped functional positions exist for each protein, and all conserved-site counts match aligned residues. A01/A03 have 356 coordinate residues (2–357) per chain, other models have full coordinate coverage. Quality estimates are computational, not measured.
- Saved KEGG gene entries for A02/A03/B02 match the protein sequences and K17218; B01 has an organism-level map only, and A01 had no saved pathway result.
- All five NEBcutter summaries match original enzyme lists and FASTA lengths/GC percentages; zero- and single-site counts and recognition positions were checked, not experimental digestion.
- Original research files are retained unchanged. Re-fetched NCBI records, historical reference FASTAs, latest CDS screenshot/output, independent audit results and report are saved separately. The original research-data release is not overwritten.
- Source validation is reproducible using `python scripts/validate_research.py` with Biopython, NumPy and Poppler `pdftotext`. The independent report is `public/assets/validation/AurumBio_Validation_Report.pdf`; JSON contains the numeric audit details. Run `npm run build && npm run verify` to check all public files in the production output.

## Evidence and references

1. Brito et al. (2009), doi:10.1021/bi9003827; PDB 3H8L, UniProt Q7ZAG8.
2. Marcia et al. (2010), doi:10.1002/prot.22665.
3. Liljeqvist et al. (2013), doi:10.1128/AEM.02989-12 (Acife_2600).
4. Gregersen et al. (2011), https://pmc.ncbi.nlm.nih.gov/articles/PMC3153061/ (Fig. 3, historical B02 accession).
5. M-CSA entry 320, https://www.ebi.ac.uk/thornton-srv/m-csa/entry/320/; EC 1.8.5.4.
6. Neighbor joining: Saitou and Nei (1987), https://pubmed.ncbi.nlm.nih.gov/3447015/; bootstrap: Felsenstein (1985), https://pubmed.ncbi.nlm.nih.gov/28561359/.
7. NCBI eUtils records saved with the accessions and ranges; original and supplementary analysis outputs linked on the website.

No original analysis data were replaced by the new validation results. The current production site is https://tmi-313-elhussein.vercel.app/.

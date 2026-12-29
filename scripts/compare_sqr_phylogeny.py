"""Reproduce the supplemental SQR coding-DNA and matched protein NJ trees.
Requires Biopython (tested with 1.89). Input sequences are the original project
FASTA files; never modify them. Run from the repository root.
"""
from pathlib import Path
from itertools import combinations
from io import StringIO
import csv, json
from Bio import AlignIO, SeqIO, Phylo, __version__
from Bio.Phylo.TreeConstruction import DistanceMatrix, DistanceTreeConstructor

base = Path('public/assets')
out = base / 'phylogeny-comparison'
out.mkdir(exist_ok=True)
msa = AlignIO.read(base / 'AurumBio_SQR_MSA_Clustal.aln.aln-clustal_num', 'clustal')
ids = sorted(r.id[:3] for r in msa)
aa = {r.id[:3]: str(r.seq) for r in msa}
labels = {r.id[:3]: r.id for r in msa}
cds, aligned, metadata = {}, {}, {}
for key in ids:
    protein = SeqIO.read(next((base/key).glob('*protein.fasta')), 'fasta')
    raw = SeqIO.read(next((base/key).glob('*CDS.fasta')), 'fasta')
    matches = []
    for strand, seq in [('+', raw.seq), ('-', raw.seq.reverse_complement())]:
        try:
            translated = seq.translate(table=11, cds=True)
        except Exception:
            continue
        if translated == protein.seq:
            matches.append((strand, str(seq)))
    assert len(matches) == 1, f'{key}: no unique exact CDS translation'
    strand, seq = matches[0]
    assert aa[key].replace('-', '') == str(protein.seq)
    cds[key] = seq
    coding = iter([seq[i:i+3] for i in range(0, len(seq)-3, 3)])
    aligned[key] = ''.join('---' if c=='-' else next(coding) for c in aa[key])
    assert next(coding, None) is None
    assert aligned[key].replace('-', '') == seq[:-3]
    metadata[key] = {'strand':strand, 'cdsLength':len(seq), 'proteinLength':len(protein.seq),
                     'proteinAccession':protein.id, 'dnaAccession':raw.id,
                     'translationMatch':True, 'stopCodon':seq[-3:]}

columns = [i for i in range(msa.get_alignment_length()) if all(aa[k][i] != '-' for k in ids)]
protein_sites = {k: ''.join(aa[k][i] for i in columns) for k in ids}
dna_sites = {k: ''.join(aligned[k][3*i:3*i+3] for i in columns) for k in ids}
def fasta(path, rows):
    path.write_text(''.join(f'>{labels[k]}\n' + '\n'.join(rows[k][i:i+80] for i in range(0,len(rows[k]),80))+'\n' for k in ids))
fasta(out/'SQR_CDS_coding_strand.fasta', cds)
fasta(out/'SQR_CDS_codon_alignment.fasta', aligned)
fasta(out/'SQR_CDS_gap_free_alignment.fasta', dna_sites)
fasta(out/'SQR_protein_gap_free_alignment.fasta', protein_sites)

def p(a,b):
    assert len(a)==len(b) and a and '-' not in a+b
    return sum(x!=y for x,y in zip(a,b))/len(a)
def tree(rows, filename):
    dm = DistanceMatrix(ids, [[p(rows[a],rows[b]) for b in ids[:i+1]] for i,a in enumerate(ids)])
    t = DistanceTreeConstructor().nj(dm)
    for clade in t.find_clades():
        if not clade.is_terminal(): clade.name = None
        assert clade.branch_length is None or clade.branch_length >= -1e-10
    # Rotate siblings only (no topology or distance changes), so tips have
    # consistent visual order with the existing protein tree.
    order = {k: i for i, k in enumerate(['B01','B02','A02','A01','A03'])}
    for clade in t.get_nonterminals():
        clade.clades.sort(key=lambda child: min(order[x.name] for x in child.get_terminals()))
    buf=StringIO()
    Phylo.write(t,buf,'newick',format_branch_length='%0.8f')
    result=buf.getvalue().strip()
    (out/filename).write_text(result+'\n')
    return result
dna_tree = tree(dna_sites,'SQR_CDS_NJ.newick')
protein_tree = tree(protein_sites,'SQR_protein_NJ.newick')
pairs=[]
for a,b in combinations(ids,2):
    synonymous = sum(aa[a][i]==aa[b][i] and aligned[a][3*i:3*i+3]!=aligned[b][3*i:3*i+3] for i in columns)
    pairs.append({'a':a,'b':b,'dnaIdentity':round(100*(1-p(dna_sites[a],dna_sites[b])),4),
                  'proteinIdentity':round(100*(1-p(protein_sites[a],protein_sites[b])),4),
                  'sameAADifferentCodon':synonymous})
with (out/'SQR_matched_pairwise_identity.csv').open('w') as f:
    w=csv.DictWriter(f,fieldnames=pairs[0].keys()); w.writeheader(); w.writerows(pairs)
stats={'method':'Neighbor joining; uncorrected p-distance; complete deletion of gapped codon columns',
       'biopythonVersion':__version__, 'originalProteinColumns':msa.get_alignment_length(),
       'codonColumns':len(columns),'dnaSites':len(columns)*3,
       'conservedDNA':sum(len(set(v[i] for v in dna_sites.values()))==1 for i in range(len(columns)*3)),
       'conservedProtein':sum(len(set(v[i] for v in protein_sites.values()))==1 for i in range(len(columns))),
       'samples':metadata,'pairs':pairs,'dnaTree':dna_tree,'proteinTree':protein_tree}
(out/'SQR_phylogeny_comparison.json').write_text(json.dumps(stats,indent=2)+'\n')
Path('src/phylogeny-comparison.json').write_text(json.dumps(stats,indent=2)+'\n')
print(json.dumps(stats,indent=2))

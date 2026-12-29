"""Read-only validation of archived AurumBio inputs and displayed data.
Run at repository root with Python 3, Biopython 1.89, NumPy, and pdftotext.
Produces derived machine-readable results; does not rerun the original predictive tools.
"""
from pathlib import Path
from itertools import combinations
from collections import Counter
from zipfile import ZipFile
import csv, json, re, subprocess, hashlib
import numpy as np
from Bio import SeqIO, AlignIO, Phylo
from Bio.Phylo.TreeConstruction import DistanceMatrix, DistanceTreeConstructor
from Bio.SeqUtils import seq1

P=Path('public')
A=P/'assets'
F=A/'phylogeny-comparison'
V=A/'validation'
data=json.loads((P/'data.js').read_text().removeprefix('const DATA=').rstrip().rstrip(';'))
S={s['id']:s for s in data['samples']}
ids=sorted(S)
def read_csv(p,header=True,sep=','):
    with p.open(encoding='utf-8-sig',newline='') as fp:
        return list(csv.DictReader(fp,delimiter=sep)) if header else list(csv.reader(fp,delimiter=sep))
def as_pdf_text(p):
    return subprocess.check_output(['pdftotext','-layout',str(p),'-'],text=True)
def fa(p):return SeqIO.read(p,'fasta')
def norm(s):return re.sub(r'\s+','',s)
def check(test,msg):
    if not test:raise AssertionError(msg)
protein=AlignIO.read(A/'AurumBio_SQR_MSA_Clustal.aln.aln-clustal_num','clustal')
dna=AlignIO.read(F/'SQR_CDS_ClustalOmega.aln','clustal')
aa={r.id[:3]:str(r.seq) for r in protein}
nt={r.id[:3]:str(r.seq) for r in dna}
coding={r.id[:3]:str(r.seq) for r in SeqIO.parse(F/'SQR_CDS_coding_strand.fasta','fasta')}
secondary={r['sample']:r for r in read_csv(A/'AurumBio_Secondary_Structure.csv')}
models={r['sample']:r for r in read_csv(A/'Model_Quality_Summary.csv')}
neb={r['Dataset']:r for r in read_csv(A/'AurumBio_NEBCutter_Summary.csv')}
conserved=[i+1 for i in range(protein.get_alignment_length()) if len({s[i] for s in aa.values()})==1 and aa[ids[0]][i]!='-']
check(len(conserved)==80 and [i-1 for i in conserved]==data['conservedColumns'],'protein conserved count')
samples={}
for k,s in S.items():
    files=s['files']
    for key,path in files.items():
        if isinstance(path,str):check((P/path).is_file(),f'{k} {key} missing')
    p=fa(P/files['protein']); r=fa(P/files['dna']); seq=str(p.seq); raw=str(r.seq)
    gp=SeqIO.read(V/'ncbi'/f'{p.id}.gp','genbank')
    g=fa(V/'ncbi'/f'{k}_genomic.fasta')
    check(p.id==s['accession']==gp.id and p.seq==gp.seq and r.seq==g.seq and s['name'] in gp.annotations['organism'],f'{k}: NCBI records')
    check(s['sequence']==seq and s['dna']==raw and aa[k].replace('-','')==seq and s['alignment']==aa[k],f'{k}: displayed raw and MSA sequences')
    strand='+' if coding[k]==raw else '-'
    check(coding[k]==(raw if strand=='+' else str(r.seq.reverse_complement())),f'{k}: strand')
    from Bio.Seq import Seq
    check(str(Seq(coding[k]).translate(table=11,cds=True))==seq and nt[k].replace('-','')==coding[k],f'{k}: CDS translation and alignment')
    pdf=as_pdf_text(P/files['protparam'])
    vals=[]
    for pattern in [r'Molecular weight:\s*([\d.]+)',r'Theoretical pI:\s*([\d.]+)',r'is computed to be\s*([\d.]+)',r'Aliphatic index:\s*([\d.]+)',r'GRAVY\):\s*(-?[\d.]+)']:
        vals.append(float(re.search(pattern,pdf).group(1)))
    check(vals==s['props'] and int(re.search(r'Number of amino acids:\s*(\d+)',pdf).group(1))==len(seq),f'{k}: ProtParam source values')
    sec=secondary[k]
    check(sec['sequence']==seq and sec['q3_prediction']==s['q3'] and len(s['q3'])==len(seq),f'{k}: secondary prediction')
    for letter in 'HEC':
        count=s['q3'].count(letter)
        check(count==int(sec[f'Q3_{letter}_count']) and abs(100*count/len(seq)-s['secondary'][f'Q3_{letter}_percent'])<.006,f'{k}: Q3 fraction')
    txt=as_pdf_text(P/files['secondary']).split('Protein Secondary Structure Prediction Result')[0]
    rows=re.findall(r'^[ \t]*\d+[ \t]+([A-Z]{1,10}(?:[ \t]+[A-Z]{1,10})*)[ \t]*$',txt,re.M)
    check(any(norm(x) for x in rows),f'{k}: secondary PDF text present')
    # Input sequence printed at start of original PDF; compare concatenated sequence lines.
    check(seq in ''.join(norm(x) for x in rows),f'{k}: secondary PDF input')
    tsv=read_csv(P/files['interpro'],False,'\t')
    check(all(x[0]==p.id and x[1].lower()==hashlib.md5(seq.encode()).hexdigest() and int(x[2])==len(seq) for x in tsv),f'{k}: InterPro input MD5')
    for row in s['interpro']:
        check(any(x[3]==row['source'] and x[4]==row['signature'] and int(x[6])==row['start'] and int(x[7])==row['end'] and x[8]==row['score'] and x[11]==row['ipr'] and x[12]==row['name'] for x in tsv),f'{k}: InterPro displayed row')
    check(any(x[11]=='IPR052541' for x in tsv),f'{k}: SQR family')
    for db in ['SwissProt','NR']:
        hits=files.get(db+'Hits',[])
        path=P/files[db]
        if path.suffix=='.pdf':
            check(not hits,f'{k} PDF-only BLAST should not contain invented rows')
            continue
        raw_rows=[x for x in read_csv(path,False) if x]
        if raw_rows[0][0]=='Description':
            h=read_csv(path)
            # Saved NCBI table omits alignment length; preserve missing value.
            for d in hits:
                check(any(d['subject']==x[next(y for y in x if y.strip()=='Accession')] and float(d['identity'])==float(x['Per. ident']) and float(d['evalue'])==float(x['E value']) and float(d['bits'])==float(x['Max Score']) and d['length']=='—' for x in h),f'{k} BLAST {db} table')
        else:
            check(all(x[0]==p.id for x in raw_rows),f'{k}: BLAST query accession')
            for d in hits:
                check(any(d['subject']==x[1] and float(d['identity'])==float(x[2]) and int(d['length'])==int(x[3]) and float(d['evalue'])==float(x[10]) and float(d['bits'])==float(x[11]) for x in raw_rows),f'{k} BLAST {db} table')
    mod=s['model']
    check(mod==models[k],f'{k}: model summary')
    with ZipFile(P/files['modelReport']) as z:
        report=json.loads(z.read('model/01/report.json'))['modelling']
        info=json.loads(z.read('model/01/info.json'))
        check(report['trg_seq']==seq and abs(float(mod['GMQE'])-info['pred_lddt'])<1e-6 and abs(float(mod['sequence_identity_percent'])-report['seq_id'])<1e-6 and float(mod['reported_coverage'])==report['coverage'],f'{k}: SWISS model metadata')
        check((P/files['pdb']).read_bytes()==z.read('model/01/model.pdb'),f'{k}: PDB matches report archive')
    ca={}
    for line in (P/files['pdb']).read_text().splitlines():
        if line.startswith('ATOM') and line[12:16].strip()=='CA':
            chain=line[21];pos=int(line[22:26]);res=seq1(line[17:20].strip())
            check(seq[pos-1]==res,f'{k}: coordinate residue {pos} {res}')
            ca.setdefault(chain,{})[pos]=res
    check(';'.join(f'{c}:{len(v)}' for c,v in sorted(ca.items()))==mod['coordinate_residues_by_chain'],f'{k}: PDB coverage')
    mapped=[len(aa[k][:column].replace('-','')) for column in conserved]
    check(mapped==s['conserved'] and sum(x in ca['A'] for x in mapped)==s['conservedShown'],f'{k}: conserved residue mapping')
    for chain,coords in s['coords'].items():
        check({x[0] for x in coords}==set(ca[chain]),f'{k}: displayed coordinate residue set')
    for site in s['sites']:
        n=site['n'];ref=site['ref'];col=next(i for i in range(len(aa['A01'])) if aa['A01'][i]!='-' and len(aa['A01'][:i+1].replace('-',''))==ref)
        check(len(aa[k][:col+1].replace('-',''))==n and aa[k][col]==site['aa']==seq[n-1] and all(n in chain for chain in ca.values()),f'{k}: mapped residue {ref}')
    check(s['neb']==neb[k],f'{k}: NEBcutter summary')
    en=read_csv(P/files['enzymes']);zero=read_csv(P/files['zero']);sites=read_csv(P/files['sites'])
    check(len(en)==int(neb[k]['NEB_enzymes']) and len(zero)==int(neb[k]['Zero_cutters']) and sum(x['Number_of_sites']=='1' for x in en)==int(neb[k]['Single_site_enzymes']),f'{k}: NEB enzyme counts')
    check(round(100*(raw.count('G')+raw.count('C'))/len(raw))==int(neb[k]['GC_percent']) and len(seq)==int(neb[k]['Protein_aa']) and len(raw)==int(neb[k]['DNA_bp']),f'{k}: GC / length')
    check(all(1<=int(x['Recognition_position_server'])<=len(raw) for x in sites),f'{k}: NEB locations')
    if files.get('keggEntry'):
        entry=(P/files['keggEntry']).read_text()
        kseq=re.search(r'AASEQ\s+\d+\s*\n([\s\S]+?)(?=\nNTSEQ)',entry).group(1)
        check(norm(kseq)==seq and 'K17218' in entry and s['kegg']['pathway'] in entry,f'{k}: KEGG protein/KO')
    samples[k]={'accession':p.id,'organism':s['name'],'protein_aa':len(seq),'CDS_nt_including_stop':len(raw),'coding_strand':strand,'NCBI_protein_and_genome_match':True,'source_analysis_values_checked':True,'coordinates':{c:{'count':len(v),'start':min(v),'end':max(v)} for c,v in ca.items()},'conserved_positions_modeled_chain_A':s['conservedShown'],'NEB_enzymes':len(en),'NEB_zero_cutters':len(zero),'NEB_single_cutters':sum(x['Number_of_sites']=='1' for x in en),'KEGG': 'gene-level saved entry' if files.get('keggEntry') else ('organism-level map only' if s.get('kegg') else 'not collected')}
    print('PASS',k,flush=True)
def splits(t):
    all_tips={x.name[:3] for x in t.get_terminals()}
    out=set()
    for c in t.get_nonterminals():
        a={x.name[:3] for x in c.get_terminals()};b=all_tips-a
        if min(len(a),len(b))>1:out.add(tuple(sorted(a if len(a)<len(b) else b)))
    return out
def matrix(rows):
    return np.array([list(rows[k]) for k in ids])
def distance(arr):
    ok=(arr[:,None,:]!='-')&(arr[None,:,:]!='-')
    return ((arr[:,None,:]!=arr[None,:,:])&ok).sum(-1)/ok.sum(-1)
def nj(d):
    return DistanceTreeConstructor().nj(DistanceMatrix(ids,[d[i,:i+1].tolist() for i in range(len(ids))]))
def phylo(rows,path):
    arr=matrix(rows);dist=distance(arr);tree=nj(dist);orig=Phylo.read(path,'newick')
    tips={x.name[:3]:x for x in orig.get_terminals()}
    expected=splits(orig);check(expected==splits(tree),f'{path}: topology')
    err=max(abs(orig.distance(tips[a],tips[b])-tree.distance(a,b)) for a,b in combinations(ids,2))
    check(err<.00002,f'{path}: patristic distance')
    rng=np.random.default_rng(313);counts=Counter()
    for _ in range(1000):
        counts.update(splits(nj(distance(arr[:,rng.integers(0,arr.shape[1],arr.shape[1])]))))
    pairs={a+'-'+b:round(100*(1-dist[ids.index(a),ids.index(b)]),2) for a,b in combinations(ids,2)}
    return {'alignment_columns':arr.shape[1],'identical_nongap_columns':sum(len(set(arr[:,i]))==1 and arr[0,i]!='-' for i in range(arr.shape[1])),'topology_matches':True,'max_patristic_difference':err,'bootstrap_replicates':1000,'bootstrap_support_percent':{'-'.join(k):v/10 for k,v in sorted(counts.items())},'pairwise_identity_percent':pairs}
result={'date':'2026-12-29','scope':'Archived data, current NCBI records, independent distance tree validation; no wet-lab validation','samples':samples,'protein':phylo(aa,A/'AurumBio_SQR_MSA_PhylogeneticTree.phylotree'),'CDS':phylo(nt,F/'SQR_CDS_ClustalOmega.phylotree')}
check(result['protein']['identical_nongap_columns']==80 and result['CDS']['alignment_columns']==1314,'alignment results')
# Cross-check every displayed original identity value against saved alignment.
for i,a in enumerate(data['samples']):
    for j,b in enumerate(data['samples']):
        key='-'.join(sorted([a['id'],b['id']]))
        check(abs(data['matrix'][i][j]-(100.0 if i==j else result['protein']['pairwise_identity_percent'][key]))<.01,'displayed original identity matrix')
# Recompute matched-site numbers directly from aligned FASTAs.
ma={r.id[:3]:str(r.seq) for r in SeqIO.parse(F/'SQR_protein_gap_free_alignment.fasta','fasta')}
md={r.id[:3]:str(r.seq) for r in SeqIO.parse(F/'SQR_CDS_gap_free_alignment.fasta','fasta')}
comp=json.loads((F/'SQR_phylogeny_comparison.json').read_text())
for row in comp['pairs']:
    a,b=row['a'],row['b']
    pe=100*sum(x==y for x,y in zip(ma[a],ma[b]))/len(ma[a])
    de=100*sum(x==y for x,y in zip(md[a],md[b]))/len(md[a])
    n=sum(ma[a][i]==ma[b][i] and md[a][3*i:3*i+3]!=md[b][3*i:3*i+3] for i in range(len(ma[a])))
    check(abs(pe-row['proteinIdentity'])<.0001 and abs(de-row['dnaIdentity'])<.0001 and n==row['sameAADifferentCodon'],'matched-site metrics')
check(str(fa(V/'ncbi'/'Q7ZAG8.1.fasta').seq)==S['A01']['sequence'],'A01 literature UniProt sequence')
check(str(fa(V/'ncbi'/'ZP_05293376.1.fasta').seq)==S['B02']['sequence'],'B02 historical literature accession')
result['reference_sequence_checks']={'A01_Q7ZAG8.1':{'identity_percent':100,'PDB_3H8L_template_identity_percent':float(S['A01']['model']['sequence_identity_percent'])},'B02_ZP_05293376.1':{'identity_percent':100,'source':'https://pmc.ncbi.nlm.nih.gov/articles/PMC3153061/ (Figure 3, Type V SqrE)'},'B01_Acife_2600':{'source':'https://pmc.ncbi.nlm.nih.gov/articles/PMC3568537/','note':'NCBI GenPept locus and published Type V assignment; not experimental activity proof'}}
result['matched_comparison']={'protein_positions':len(ma[ids[0]]),'CDS_positions':len(md[ids[0]]),'all_pairs_validated':True}
(V/'validation_results.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))

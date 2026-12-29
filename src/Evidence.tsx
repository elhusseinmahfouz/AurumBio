import { useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, ExternalLink, FileText, X, FolderOpen, Download, Search } from "lucide-react";
import { S, shared, sample } from "./data";
import "./evidence.css";

type EvidenceFile = { title: string; url: string; kind: "screenshot" | "image" | "pdf" | "export"; note?: string };
type Stage = "dataset" | "blast" | "msa" | "phylogeny" | "phylogeny-dna" | "validation" | "properties" | "domains" | "pathway" | "secondary" | "structure" | "residues" | "restriction";
const screenshot = (title: string, filename: string): EvidenceFile => ({title, url: "assets/evidence/" + filename, kind:"screenshot"});
const exported = (title: string, url: string, kind: EvidenceFile["kind"] = "export"): EvidenceFile => ({title,url,kind});
const stageTitles: Record<Stage,string> = {
  dataset:"NCBI sequence retrieval", blast:"NCBI BLASTp", msa:"Clustal Omega multiple sequence alignment", phylogeny:"Clustal Omega phylogenetic tree", "phylogeny-dna":"Clustal Omega CDS phylogenetic tree", validation:"Latest data validation",
  properties:"ExPASy ProtParam", domains:"InterProScan domain annotation", pathway:"KEGG sulfur metabolism", secondary:"NovoPro ProtSS", structure:"SWISS-MODEL", residues:"PyMOL", restriction:"NEBcutter",
};
const kinds = { screenshot:"Original screenshot", image:"Original image export", pdf:"Original PDF", export:"Original file" };

function getFiles(stage: Stage, id: string): EvidenceFile[] {
  const s = sample(id);
  const f = s.files;
  switch(stage) {
    case "dataset": return [
      ...(id==="B01"? [screenshot("NCBI protein flatfile · record details","B01-ncbi-flatfile-1.png"),screenshot("NCBI protein flatfile · features and sequence","B01-ncbi-flatfile-2.png")]:[]),
      exported("Downloaded protein sequence (FASTA)",f.protein), exported("Original genomic CDS region (FASTA)",f.dna),
      exported("NCBI GenPept record (rechecked 29 Dec 2026)","assets/validation/ncbi/"+s.accession+".gp"),
      exported("NCBI genomic region (rechecked 29 Dec 2026)","assets/validation/ncbi/"+id+"_genomic.fasta")
    ];
    case "blast": return [
      screenshot("Graphic summary",id+"-blast-graphic-summary.png"),
      screenshot("Pairwise alignment",id+"-blast-pairwise-alignment.png"),
      ...(id==="B01"? [
        exported("Swiss-Prot search results","assets/evidence/B01-blast-swissprot.pdf","pdf"),exported("NR search results",f.NR,"pdf")
      ]:[
        screenshot("Swiss-Prot search results",id+"-blast-swissprot.png"),screenshot("NR search results",id+"-blast-nr.png")
      ]),
      exported("Swiss-Prot result table (CSV)",f.SwissProt),
      ...(id!=="B01"?[exported("NR result table (CSV)",f.NR)]:[])
    ];
    case "msa": return [screenshot("Clustal Omega alignment output","msa-alignment.png"),exported("Downloaded alignment",shared.msa),exported("Downloaded percent identity matrix",shared.identity)];
    case "phylogeny": return [exported("Original Clustal Omega tree screenshot",shared.treeImage,"screenshot"),exported("Downloaded phylogenetic tree (Newick)",shared.tree)];
    case "phylogeny-dna": return [
      {...screenshot("Clustal Omega CDS tree · supplementary run (29 Dec 2026)","SQR-CDS-clustal-omega-tree.jpg"),note:"Authentic EMBL-EBI result screenshot, captured on 29 Dec 2026 in a supplementary run. Job: clustalo-I20261229-153112-0316-6202028-p1m."},
      exported("Clustal Omega CDS phylogenetic tree (Newick)","assets/phylogeny-comparison/SQR_CDS_ClustalOmega.phylotree"),
      exported("Clustal Omega CDS alignment","assets/phylogeny-comparison/SQR_CDS_ClustalOmega.aln"),
      exported("Five validated CDS sequences (input FASTA)","assets/phylogeny-comparison/SQR_CDS_coding_strand.fasta")
    ];
    case "validation": return [
      {...exported("AurumBio validation report (29 Dec 2026)","assets/validation/AurumBio_Validation_Report.pdf","pdf"),note:"Supplementary computational audit, not an original tool screenshot or wet-lab report."},
      exported("Validation results JSON","assets/validation/validation_results.json")
    ];
    case "properties": return [exported(id+" ProtParam results",f.protparam,"pdf")];
    case "domains": return [
      ...(id==="B01"?[screenshot("Domain architecture","B01-interpro-domain-architecture.png"),screenshot("Full InterPro matches","B01-interpro-full-matches.png")]:[]),
      exported(id+" original InterProScan matches (TSV)",f.interpro)
    ];
    case "pathway": return id==="A01"?[]:[
      screenshot(id+" KEGG gene entry",id+"-kegg-entry.png"),
      exported(id+" sulfur metabolism pathway",f.kegg,"image"),
      ...(f.keggEntry?[exported(id+" saved gene entry (TXT)",f.keggEntry)]:[])
    ];
    case "secondary": return [exported(id+" ProtSS prediction results",f.secondary,"pdf"),exported("Combined secondary structure results (CSV)",shared.secondarySummary)];
    case "structure": return [
      ...(["B01","B02","A02"].includes(id)?[screenshot(id+" interactive 3D model",id+"-swiss-model.png")]:[]),
      exported(id+" saved template search results","assets/evidence/"+id+"-swiss-templates.pdf","pdf"),
      exported(id+" original model report (ZIP)",f.modelReport),
      exported(id+" model coordinates (PDB)",f.pdb)
    ];
    case "residues": return [exported(id+" functional-residue visualization",f.pymol,"screenshot"),exported(id+" saved PyMOL session",f.session)];
    case "restriction": return [exported(id+" original restriction map",f.restriction,"image"),exported(id+" enzyme list (CSV)",f.enzymes),exported(id+" restriction sites (CSV)",f.sites),exported(id+" zero cutters (CSV)",f.zero)];
  }
}

export function Evidence({ stage, selected = "B01" }: {stage:Stage;selected?:string}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [organism,setOrganism]=useState(selected);
  const [index,setIndex]=useState(0);
  const sharedStage = stage==="msa"||stage==="phylogeny"||stage==="phylogeny-dna"||stage==="validation";
  const files=getFiles(stage,organism);
  const initialFiles=getFiles(stage,selected);
  const current=files[index]||files[0];
  const screenshotCount=files.filter(x=>x.kind==="screenshot").length;
  function open() {
    setOrganism(selected);
    setIndex(0);
    dialog.current?.showModal();
  }
  function changeSample(id:string) {setOrganism(id);setIndex(0);}
  function navigate(i:number) {setIndex(i);}
  const hasImage=current?.kind==="screenshot"||current?.kind==="image";
  return (
    <div className="evidence-entry">
      <button type="button" className="evidence-trigger" aria-label={"View original evidence: "+stageTitles[stage]} onClick={open}>
        <Camera size={17}/> <span>View original evidence</span><span className="evidence-tag">SOURCE FILES</span>
      </button>
      <span className="evidence-hint">{initialFiles.some(x=>x.kind==="screenshot")?"Screenshots & saved results":initialFiles.length?"Saved research outputs":"See archive coverage"}</span>
      <dialog ref={dialog} className="evidence-dialog" aria-label={stageTitles[stage]+" original evidence"}
        onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}
        onKeyDown={e=>{if(e.key==="ArrowRight"&&index<files.length-1){e.preventDefault();e.stopPropagation();navigate(index+1)}else if(e.key==="ArrowLeft"&&index>0){e.preventDefault();e.stopPropagation();navigate(index-1)}}}>
        <div className="evidence-shell">
          <div className="evidence-heading">
            <div><p className="eyebrow">{stage==="phylogeny-dna"||stage==="validation"?"Research evidence · supplementary analysis":"Research evidence · original archive"}</p><h3>{stageTitles[stage]}</h3></div>
            <button type="button" className="evidence-close" aria-label="Close evidence" onClick={()=>dialog.current?.close()}><X size={22}/></button>
          </div>
          <div className="evidence-toolbar">
            {!sharedStage&&<label>Organism<select aria-label="Evidence organism" value={organism} onChange={e=>changeSample(e.target.value)}>{S.map(s=><option key={s.id} value={s.id}>{s.id} · {s.name}</option>)}</select></label>}
            <span>{screenshotCount} screenshot{screenshotCount===1?"":"s"} · {files.length-screenshotCount} saved output{files.length-screenshotCount===1?"":"s"}</span>
          </div>
          {files.length ? <>
            <div className="evidence-file-list" aria-label="Source files">{files.map((item,i)=><button key={item.url} type="button" aria-pressed={i===index} onClick={()=>navigate(i)}><span>{kinds[item.kind]}</span>{item.title}</button>)}</div>
            <div className="evidence-preview">
              <div className="evidence-preview-title"><strong>{current.title}</strong><small>{kinds[current.kind]}</small></div>
              {hasImage?<a href={current.url} target="_blank" rel="noreferrer" title="Open original full-size image"><img key={current.url} src={current.url} alt={current.title} /></a>:
                <div className="evidence-document"><FileText size={42}/><span>{current.kind==="pdf"?"Saved PDF report":"Saved original research file"}</span><small>Open the original file to inspect the source results.</small></div>}
              {current.note&&<p>{current.note}</p>}
              <div className="evidence-actions">
                <button type="button" aria-label="Previous evidence file" disabled={index===0} onClick={()=>navigate(index-1)}><ChevronLeft size={17}/></button>
                <small>{index+1} / {files.length}</small>
                <button type="button" aria-label="Next evidence file" disabled={index===files.length-1} onClick={()=>navigate(index+1)}><ChevronRight size={17}/></button>
                <a href={current.url} target="_blank" rel="noreferrer"><ExternalLink size={16}/>Open original</a>
                <a href={current.url} download>Download</a>
              </div>
            </div>
            {screenshotCount===0&&<p className="evidence-note">No separate screenshot for this selection was supplied. The original saved output is shown instead.</p>}
          </>:<div className="notice">No organism-specific KEGG evidence was saved for A01. Choose another organism to inspect the available original results.</div>}
          <p className="evidence-note">{stage==="phylogeny-dna"?"Screenshot and result files from the supplementary EMBL-EBI Clustal Omega run on 29 December 2026.":"Source images and exports were supplied in the student's research archive."} Screenshots are shown as captured; these are records of computational analysis, not experimental validation.</p>
        </div>
      </dialog>
    </div>
  );
}

type GalleryFile = EvidenceFile & { stage: Stage; organism: string };
const galleryFiles: GalleryFile[] = Array.from(
  new Map(
    (Object.keys(stageTitles) as Stage[]).flatMap(stage => {
      const sharedStage = stage === "msa" || stage === "phylogeny" || stage === "phylogeny-dna" || stage === "validation";
      return (sharedStage ? [S[0]] : S).flatMap(s =>
        getFiles(stage, s.id)
          .filter(file => file.kind !== "export" && Boolean(file.url))
          .map(file => ({
            ...file,
            stage,
            organism: sharedStage ? "shared" : s.id,
          }))
      );
    }).map(file => [file.url, file] as const)
  ).values()
);
const galleryImages = galleryFiles.filter(file => file.kind !== "pdf").length;
const galleryPdfs = galleryFiles.length - galleryImages;
const sampleTitle = (id: string) => id === "shared" ? "All five organisms" : id + " · " + sample(id).name;

export function EvidenceLibrary({ hero = false }: { hero?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [stage, setStage] = useState("all");
  const [organism, setOrganism] = useState("all");
  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");
  const filtered = galleryFiles.filter(file =>
    (stage === "all" || file.stage === stage) &&
    (organism === "all" || file.organism === organism || file.organism === "shared") &&
    (kind === "all" || (kind === "pdf" ? file.kind === "pdf" : file.kind !== "pdf")) &&
    (file.title + " " + stageTitles[file.stage] + " " + sampleTitle(file.organism)).toLowerCase().includes(query.trim().toLowerCase())
  );
  function reset() { setStage("all"); setOrganism("all"); setKind("all"); setQuery(""); }
  function open() {
    reset();
    setOpened(true);
    dialog.current?.showModal();
  }
  return <>
    <button type="button" className={"gallery-trigger" + (hero ? " gallery-hero-trigger" : "")}
      onClick={open} aria-label="Browse all research evidence">
      <FolderOpen size={18} /> Research Evidence
    </button>
    <dialog ref={dialog} className="evidence-dialog gallery-dialog" aria-label="Research evidence library"
      onClose={() => setOpened(false)} onClick={e => { if(e.target === e.currentTarget) dialog.current?.close(); }}>
      {opened && <div className="evidence-shell">
        <div className="evidence-heading">
          <div><p className="eyebrow">Research archive &amp; supplementary analysis</p><h3>Research evidence library</h3></div>
          <button type="button" className="evidence-close" aria-label="Close research evidence library" onClick={() => dialog.current?.close()}><X size={22}/></button>
        </div>
        <p className="gallery-intro">Original screenshots, image exports, PDF reports, the CDS tree screenshot and latest validation report, organized by tool and organism. Open any file at full size or download it.</p>
        <div className="gallery-counts"><span><Camera size={16}/>{galleryImages} images</span><span><FileText size={16}/>{galleryPdfs} PDFs</span></div>
        <div className="gallery-filters">
          <label>Analysis step<select aria-label="Filter evidence by analysis step" value={stage} onChange={e => setStage(e.target.value)}>
            <option value="all">All analysis steps</option>
            {(Object.keys(stageTitles) as Stage[]).filter(k => galleryFiles.some(f => f.stage === k)).map(k => <option key={k} value={k}>{stageTitles[k]}</option>)}
          </select></label>
          <label>Organism<select aria-label="Filter evidence by organism" value={organism} onChange={e => setOrganism(e.target.value)}>
            <option value="all">All organisms</option>
            {S.map(s => <option key={s.id} value={s.id}>{s.id} · {s.name}</option>)}
            <option value="shared">Shared analyses</option>
          </select></label>
          <label>File type<select aria-label="Filter evidence by file type" value={kind} onChange={e => setKind(e.target.value)}>
            <option value="all">All files</option><option value="image">Screenshots &amp; images</option><option value="pdf">PDF reports</option>
          </select></label>
          <label>Search <span className="gallery-search"><Search size={16}/><input type="search" aria-label="Search research evidence" placeholder="Find a file…" value={query} onChange={e => setQuery(e.target.value)}/></span></label>
        </div>
        <div className="gallery-resultbar"><span role="status">{filtered.length} of {galleryFiles.length} files</span><button type="button" onClick={reset}>Clear filters</button></div>
        {filtered.length ? <div className="gallery-grid">{filtered.map(file => <article key={file.url} className="gallery-card">
          <a className="gallery-thumbnail" href={file.url} target="_blank" rel="noreferrer" aria-label={"Open original: " + file.title}>
            {file.kind === "pdf" ? <div className="gallery-pdf"><FileText size={40}/><span>PDF REPORT</span></div> :
              <img src={file.url} alt={file.title} loading="lazy" decoding="async" />}
          </a>
          <div className="gallery-card-content">
            <small className="gallery-stage">{stageTitles[file.stage]}</small>
            <strong>{file.title}</strong>
            <span className="gallery-organism">{sampleTitle(file.organism)}</span>
            <div className="gallery-card-actions">
              <a href={file.url} target="_blank" rel="noreferrer"><ExternalLink size={14}/>Open {file.kind === "pdf" ? "PDF" : "image"}</a>
              <a href={file.url} download aria-label={"Download " + file.title}><Download size={14}/>Download</a>
            </div>
          </div>
        </article>)}</div> : <div className="notice">No files match these filters. Choose another step, organism, or file type.</div>}
        <p className="evidence-note">These are the original research records, not recreated screenshots. Shared alignment and tree evidence applies to all five proteins.</p>
      </div>}
    </dialog>
  </>;
}

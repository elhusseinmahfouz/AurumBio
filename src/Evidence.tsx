import { useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, ExternalLink, FileText, X } from "lucide-react";
import { S, shared, sample } from "./data";
import "./evidence.css";

type EvidenceFile = { title: string; url: string; kind: "screenshot" | "image" | "pdf" | "export"; note?: string };
type Stage = "dataset" | "blast" | "msa" | "phylogeny" | "properties" | "domains" | "pathway" | "secondary" | "structure" | "residues" | "restriction";
const screenshot = (title: string, filename: string): EvidenceFile => ({title, url: "assets/evidence/" + filename, kind:"screenshot"});
const exported = (title: string, url: string, kind: EvidenceFile["kind"] = "export"): EvidenceFile => ({title,url,kind});
const stageTitles: Record<Stage,string> = {
  dataset:"NCBI sequence retrieval", blast:"NCBI BLASTp", msa:"Clustal Omega multiple sequence alignment", phylogeny:"Clustal Omega phylogenetic tree",
  properties:"ExPASy ProtParam", domains:"InterProScan domain annotation", pathway:"KEGG sulfur metabolism", secondary:"NovoPro ProtSS", structure:"SWISS-MODEL", residues:"PyMOL", restriction:"NEBcutter",
};
const kinds = { screenshot:"Original screenshot", image:"Original image export", pdf:"Original PDF", export:"Original file" };

function getFiles(stage: Stage, id: string): EvidenceFile[] {
  const s = sample(id);
  const f = s.files;
  switch(stage) {
    case "dataset": return [
      ...(id==="B01"? [screenshot("NCBI protein flatfile · record details","B01-ncbi-flatfile-1.png"),screenshot("NCBI protein flatfile · features and sequence","B01-ncbi-flatfile-2.png")]:[]),
      exported("Downloaded protein sequence (FASTA)",f.protein), exported("Downloaded CDS (FASTA)",f.dna)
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
  const sharedStage = stage==="msa"||stage==="phylogeny";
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
            <div><p className="eyebrow">Research evidence · original archive</p><h3>{stageTitles[stage]}</h3></div>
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
          <p className="evidence-note">Source images and exports were supplied in the student's research archive. Screenshots are shown as captured; these are records of computational analysis, not experimental validation.</p>
        </div>
      </dialog>
    </div>
  );
}

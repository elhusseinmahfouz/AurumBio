import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw, Maximize2, Minimize2, MousePointer2, FlaskConical, Zap } from "lucide-react";
import "./reaction-studio.css";

type Mode = "ore" | "sqr";
type Step = { title:string; caption:string; start:number };
type Hotspot = {id:string; label:string; detail:string; tone:string};
const ORE_STEPS:Step[]=[
 {title:"Trapped gold",caption:"Gold particles are enclosed in a sulfide mineral matrix, such as pyrite (FeS₂) or arsenopyrite (FeAsS).",start:0},
 {title:"Microbial biooxidation",caption:"Iron- and sulfur-oxidizing microorganisms promote mineral oxidation. The surrounding sulfide matrix starts to break down.",start:34},
 {title:"Accessible gold",caption:"Gold is exposed in the solid residue. A separate downstream recovery process is still required.",start:100}
];
const SQR_STEPS:Step[]=[
 {title:"Substrates enter",caption:"Sulfide (H₂S) is the electron donor; quinone (Q) is the electron acceptor. Both interact with membrane-associated SQR.",start:0},
 {title:"Electron transfer",caption:"SQR oxidizes sulfide. Electrons move through the FAD cofactor toward quinone, linking sulfur metabolism to respiration.",start:43},
 {title:"Products form",caption:"Oxidized sulfur products are formed, and quinone is reduced to quinol (QH₂). The enzyme can repeat its catalytic cycle.",start:100}
];
const ORE_HOT:Hotspot[]=[
 {id:"gold",label:"Gold · Au",detail:"The valuable metal stays solid throughout biooxidation. The goal is to expose it, not dissolve it.",tone:"#f9cc64"},
 {id:"matrix",label:"Sulfide mineral matrix",detail:"Pyrite and arsenopyrite can enclose tiny gold particles. Their oxidation helps create access to the gold.",tone:"#b0a18b"},
 {id:"microbe",label:"Acidophilic microorganisms",detail:"Iron- and sulfur-oxidizing microbes help regenerate oxidizing conditions and metabolize reduced sulfur compounds.",tone:"#6be5c3"},
 {id:"products",label:"Oxidation products",detail:"Oxidation of the surrounding sulfide mineral changes the mineral matrix. This schematic does not quantify species, rates or recovery.",tone:"#91b9d2"}
];
const SQR_HOT:Hotspot[]=[
 {id:"donor",label:"Sulfide · H₂S",detail:"The substrate supplies electrons when its sulfur is oxidized.",tone:"#f6ca63"},
 {id:"enzyme",label:"SQR enzyme",detail:"A membrane-associated oxidoreductase involved in sulfur metabolism; the illustrated protein shape is conceptual.",tone:"#a6a4f0"},
 {id:"fad",label:"FAD cofactor",detail:"Flavin adenine dinucleotide provides a redox-active site within the enzyme and mediates electron transfer.",tone:"#f9ce67"},
 {id:"electron",label:"Electron transfer",detail:"Two electrons are transferred, in the simplified net reaction, from sulfide through SQR toward quinone.",tone:"#5cebd1"},
 {id:"quinone",label:"Quinone → quinol",detail:"Quinone receives electrons and protons to become quinol (QH₂), which can carry electrons into the respiratory chain.",tone:"#83c3f6"},
 {id:"sulfur",label:"Oxidized sulfur",detail:"SQR generates oxidized sulfur species, which may accumulate as polysulfide. The sulfur product here is schematic.",tone:"#e8aa4e"}
];
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)};
const phase=(p:number,a:number,b:number)=>smooth((p-a)/(b-a));
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;

function Inspectable({ id, label, active, onSelect, children }: {id:string;label:string;active:boolean;onSelect:(id:string)=>void;children:ReactNode}){
 return <g className={"studio-hit"+(active?" selected":"")} role="button" tabIndex={0} aria-label={"Inspect "+label} aria-pressed={active}
   onClick={()=>onSelect(id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(id)}}}>{children}</g>;
}
function Tag({x,y,text,color="#f0d28a",align="start"}:{x:number;y:number;text:string;color?:string;align?:"start"|"end"|"middle"}){
 return <text x={x} y={y} fill={color} textAnchor={align} className="studio-svg-tag">{text}</text>
}
function SceneDefs({mode}:{mode:Mode}){
 return <defs>
  <radialGradient id={mode+"-field"} cx="50%" cy="50%" r="65%"><stop stopColor={mode==="ore"?"#35281a":"#152c32"}/><stop offset=".65" stopColor="#101216"/><stop offset="1" stopColor="#08090b"/></radialGradient>
  <radialGradient id={mode+"-gold"} cx="28%" cy="23%"><stop stopColor="#fff6bb"/><stop offset=".38" stopColor="#ffd86d"/><stop offset=".78" stopColor="#a5681c"/><stop offset="1" stopColor="#5c330c"/></radialGradient>
  <radialGradient id={mode+"-teal"} cx="34%" cy="25%"><stop stopColor="#c5ffee"/><stop offset=".38" stopColor="#65d9bd"/><stop offset="1" stopColor="#12685e"/></radialGradient>
  <radialGradient id={mode+"-blue"} cx="30%" cy="20%"><stop stopColor="#d4efff"/><stop offset=".45" stopColor="#71a8e1"/><stop offset="1" stopColor="#163763"/></radialGradient>
  <linearGradient id={mode+"-stone"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#aaa096"/><stop offset=".25" stopColor="#716a60"/><stop offset=".75" stopColor="#373631"/><stop offset="1" stopColor="#191b1d"/></linearGradient>
  <linearGradient id={mode+"-rockbase"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#676055"/><stop offset=".4" stopColor="#272b2e"/><stop offset="1" stopColor="#171918"/></linearGradient>
  <radialGradient id={mode+"-enzyme"} cx="32%" cy="24%"><stop stopColor="#a5b6bd"/><stop offset=".35" stopColor="#536e78"/><stop offset=".8" stopColor="#283f4b"/><stop offset="1" stopColor="#14252f"/></radialGradient>
  <filter id={mode+"-glow"} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id={mode+"-shadow"} x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="#000" floodOpacity=".55"/></filter>
  <pattern id={mode+"-grid"} width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#bdc1b70e"/></pattern>
  <marker id={mode+"-arrow"} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7" fill="#8fcbc0"/></marker>
 </defs>
}
function Orb({x,y,r,fill,label,glow=false}:{x:number;y:number;r:number;fill:string;label?:string;glow?:boolean}){
 return <g transform={`translate(${x} ${y})`}><circle r={r} fill={fill} stroke="#ffffff37" strokeWidth="1.3"/>{glow&&<circle r={r+4} stroke="#f7d47775" fill="none"/>}<ellipse cx={-r*.28} cy={-r*.35} rx={r*.33} ry={r*.16} fill="#fff" opacity=".48" transform="rotate(-24)"/>{label&&<text y={r*.2} textAnchor="middle" className="studio-orb-label" fill="#241a0b">{label}</text>}</g>
}
const rockCells=Array.from({length:31},(_,i)=>{
 const row=Math.floor(i/7), col=i%7; const x=230+col*65+(row%2)*22+(Math.sin(i*5.9)*11), y=102+row*57+Math.sin(i*2.1)*8;
 const r=36+(i%4)*4,angle=i*0.7;
 const pt=Array.from({length:6},(_,j)=>{const a=angle+j*Math.PI/3;return [Math.cos(a)*r*(.8+(j%3)*.09),Math.sin(a)*r*(.76+((i+j)%3)*.1)]});
 return {x,y,pt,r,i}
}).filter(c=>((c.x-430)/265)**2+((c.y-203)/151)**2<1.08)
const golds=[[300,167,14],[395,245,21],[457,142,13],[535,205,24],[350,288,12],[605,251,13],[484,292,11]];
const microbeSeeds=[[112,122,25],[139,293,-38],[715,131,120],[734,290,157],[385,40,40],[615,350,115]];
function Microbe({x,y,a,activity}:{x:number;y:number;a:number;activity:number}){
 return <g transform={`translate(${x} ${y}) rotate(${a})`} filter="url(#ore-shadow)">
  <ellipse rx="37" ry="21" fill="#48d7af" opacity={.06+.2*activity} filter="url(#ore-glow)"/>
  <path d="M-17-8C-35-18-36-5-49-10M-19 8Q-36 21-49 12M20-7Q36-23 48-14" stroke="#78dcb8" opacity=".65" fill="none" strokeWidth="1.6" strokeLinecap="round"/>
  <rect x="-25" y="-12" width="50" height="24" rx="12" fill="url(#ore-teal)" stroke="#a4f7e3" strokeWidth="1.4"/>
  <path d="M-15 0Q-8-9 0 0T15 0" stroke="#144e47" fill="none" opacity=".7" strokeWidth="2"/>
  {[-15,-8,5,14].map((v,i)=><circle key={i} cx={v} cy={i%2?5:-4} r="1.4" fill="#053e35" opacity=".8"/>)}
 </g>
}
function OreScene({progress,selected,onSelect}:{progress:number;selected:string;onSelect:(id:string)=>void}){
 const dissolve=phase(progress,18,94), micro=phase(progress,8,35), exposed=phase(progress,46,100);
 return <svg viewBox="0 0 860 400" className="studio-svg" role="group" aria-label="Interactive gold-bearing ore cross-section">
  <SceneDefs mode="ore"/>
  <rect width="860" height="400" fill="url(#ore-field)"/><rect width="860" height="400" fill="url(#ore-grid)"/>
  <ellipse cx="445" cy="207" rx="303" ry="163" fill="none" stroke="#d8c39722" strokeDasharray="4 10"/>
  <ellipse cx="450" cy="334" rx="235" ry="30" fill="#000" opacity=".5"/>
  <Tag x={23} y={30} text="ORE CROSS-SECTION" color="#e6d8ac"/><Tag x={837} y={30} text={progress<20?"ENCAPSULATED":progress<85?"BIOOXIDATION":"EXPOSED GOLD"} align="end" color="#79ddc3"/>
  <Inspectable id="matrix" label="sulfide mineral matrix" active={selected==="matrix"} onSelect={onSelect}>
   <path d="M214 87L332 52 443 67 554 56 650 120 689 220 609 322 472 347 320 332 208 265 172 167Z" fill="url(#ore-rockbase)" stroke="#8b817053" strokeWidth="2" opacity={1-dissolve*.72} filter="url(#ore-shadow)"/>
  </Inspectable>
  <Inspectable id="gold" label="gold particles" active={selected==="gold"} onSelect={onSelect}>
   {golds.map(([x,y,r],i)=><g key={i}>
     <circle cx={x} cy={y} r={r+9} fill="#f6c557" opacity={.08+exposed*.15} filter="url(#ore-glow)"/>
     <Orb x={x} y={y} r={r} fill="url(#ore-gold)" label={r>=17?"Au":undefined} glow={exposed>.65}/>
   </g>)}
  </Inspectable>
  <Inspectable id="matrix" label="mineral grains" active={selected==="matrix"} onSelect={onSelect}>
   {rockCells.map(({x,y,pt,r,i})=>{
    const life=phase(progress,16+(i%6)*5,65+(i%6)*6),dx=(x-430)*life*.35,dy=(y-210)*life*.28;
    const points=pt.map(p=>p.join(",")).join(" ");
    return <g key={i} transform={`translate(${x+dx} ${y+dy}) rotate(${life*(i%2?22:-18)}) scale(${1-life*.6})`} opacity={lerp(.96,.04,life)}>
     <polygon points={points} fill="url(#ore-stone)" stroke="#a09680" strokeWidth="1.3"/>
     <polygon points={`0,0 ${pt[0]} ${pt[1]} ${pt[2]}`} fill="#b7ad93" opacity=".27"/>
     <polygon points={`0,0 ${pt[3]} ${pt[4]} ${pt[5]}`} fill="#16191a" opacity=".47"/>
     <path d={`M0 0L${pt[0]} M0 0L${pt[2]} M0 0L${pt[4]}`} stroke="#d1c8ab" opacity=".21"/>
     <circle cx={Math.cos(i)*r*.35} cy={Math.sin(i)*r*.25} r={2.4} fill="#b7a476" opacity=".6"/>
    </g>
   })}
  </Inspectable>
  <g opacity={micro*(1-dissolve*.55)} pointerEvents="none">
   {microbeSeeds.map(([x,y],i)=><path key={i} d={`M${x} ${y} Q${(x+430)/2} ${(y+200)/2-30} 430 200`} stroke="#5ae5c5" strokeOpacity=".24" fill="none" strokeWidth="1.5" strokeDasharray="5 10"/>)}
  </g>
  <Inspectable id="microbe" label="microorganisms" active={selected==="microbe"} onSelect={onSelect}>
   {microbeSeeds.map(([x,y,a],i)=>{
    const approach=micro*(1-dissolve*.6), wiggle=Math.sin(progress*.13+i)*5;
    return <Microbe key={i} x={lerp(x,x+(430-x)*.25,approach)+wiggle} y={lerp(y,y+(200-y)*.20,approach)} a={a+Math.sin(progress*.085+i)*9} activity={micro}/>
   })}
  </Inspectable>
  <Inspectable id="products" label="oxidation products" active={selected==="products"} onSelect={onSelect}>
   {Array.from({length:29},(_,i)=>{const a=i*2.4,r=50+(i%5)*22,shift=phase(progress,31+i%9,92),x=430+Math.cos(a)*(r+shift*190),y=200+Math.sin(a)*(r*.46+shift*115);return <circle key={i} cx={x} cy={y} r={2+(i%3)} opacity={Math.sin(Math.PI*shift)*.72+dissolve*.15} fill={i%2?"#8bc9df":"#8ea9a3"} stroke="#d6ffef3b"/>})}
  </Inspectable>
  <g pointerEvents="none">
   <path d="M91 59L181 102 214 133" fill="none" stroke="#b1a08c91"/><Tag x={27} y={55} text="SULFIDE MATRIX" color="#c8bba7"/>
   <path d="M737 81L699 99 680 133" fill="none" stroke="#65cfb8a0"/><Tag x={836} y={76} text="MICROBES" align="end" color="#79e0c5"/>
   <path d="M659 350L593 315 535 205" fill="none" stroke="#e6be64" opacity={.38+exposed*.62}/><Tag x={835} y={365} text="GOLD REMAINS SOLID" align="end" color="#f4d281"/>
  </g>
  {exposed>.2&&<g opacity={exposed}><rect x="310" y="361" width="238" height="25" rx="12.5" fill="#29240f" stroke="#d9b85a66"/><Tag x={429} y={378} align="middle" text="ACCESSIBLE Au · SOLID RESIDUE" color="#f7d783"/></g>}
 </svg>
}
function LipidLayer(){
 return <g opacity=".72">{Array.from({length:36},(_,i)=>{const x=10+i*24;return <g key={i}><path d={`M${x-3} 300q-5 13 1 25M${x+3} 300q5 13-1 25M${x-3} 359q-5-13 1-25M${x+3} 359q5-13-1-25`} fill="none" stroke="#497580" strokeWidth="1.4"/><circle cx={x} cy="294" r="5.1" fill="#7b9ba1"/><circle cx={x} cy="365" r="5.1" fill="#7b9ba1"/></g>})}</g>
}
function Bond({x1,y1,x2,y2,color="#819ba5"}:{x1:number;y1:number;x2:number;y2:number;color?:string}){
 return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="7" strokeLinecap="round"/>
}
function Quinone({x,y,reduced}:{x:number;y:number;reduced:boolean}){
 const pts=Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3)*25,Math.sin(i*Math.PI/3)*25]);
 return <g transform={`translate(${x} ${y})`}>
  <polygon points={pts.map(p=>p.join(",")).join(" ")} stroke="#a4d6ff" strokeWidth="3" fill="#213c58"/>
  <polygon points={pts.map(([x,y])=>[x*.74,y*.74].join(",")).join(" ")} stroke="#709dcc" strokeWidth="1" fill="none"/>
  <Bond x1={-24} y1={0} x2={-40} y2={0}/><Bond x1={24} y1={0} x2={40} y2={0}/>
  <Orb x={-43} y={0} r={10} fill="url(#sqr-blue)" label="O"/><Orb x={43} y={0} r={10} fill="url(#sqr-blue)" label="O"/>
  {reduced&&<><Orb x={-50} y={-15} r={6} fill="#e3f3f9"/><Orb x={50} y={-15} r={6} fill="#e3f3f9"/></>}
 </g>
}
function electronPos(t:number){
 // A continuous cubic path from the sulfide oxidation region, via FAD, to quinone.
 const a=clamp(t), b=1-a;
 return [b*b*b*302+3*b*b*a*358+3*b*a*a*483+a*a*a*659,b*b*b*167+3*b*b*a*76+3*b*a*a*287+a*a*a*222]
}
function SqrScene({progress,selected,onSelect}:{progress:number;selected:string;onSelect:(id:string)=>void}){
 const enter=phase(progress,0,36), transfer=phase(progress,29,77), finish=phase(progress,70,100), sulfur=phase(progress,52,96);
 const dx=lerp(100,290,enter),dy=lerp(140,169,enter);
 const qx=lerp(745,650,enter),qy=lerp(244,222,enter);
 const e0=electronPos(transfer),e1=electronPos(clamp(transfer-.13));
 return <svg viewBox="0 0 860 400" className="studio-svg" role="group" aria-label="Interactive schematic SQR mechanism at a microbial membrane">
  <SceneDefs mode="sqr"/>
  <rect width="860" height="400" fill="url(#sqr-field)"/><rect width="860" height="400" fill="url(#sqr-grid)"/>
  <rect x="0" y="287" width="860" height="88" fill="#17303d" opacity=".47"/><LipidLayer/>
  <Tag x={22} y={28} text="MEMBRANE-ASSOCIATED ENZYME" color="#a1d2ce"/><Tag x={837} y={28} align="end" text="CONCEPTUAL MECHANISM" color="#d7c18b"/>
  <text x="26" y="391" fill="#8bafba" className="studio-svg-tag">MICROBIAL MEMBRANE · QUINONE POOL</text>
  <g opacity=".45"><circle cx="430" cy="185" r="157" fill="none" stroke="#82b9b8" strokeDasharray="4 10"/><circle cx="430" cy="185" r="133" fill="none" stroke="#82b9b82e"/></g>
  <Inspectable id="enzyme" label="SQR enzyme" active={selected==="enzyme"} onSelect={onSelect}>
   <g filter="url(#sqr-shadow)">
    <path d="M262 143Q270 87 328 73Q363 37 414 69Q453 48 482 78Q535 66 562 112Q583 150 569 192Q609 214 585 258Q570 299 532 307Q486 342 448 313Q407 341 374 306Q331 311 313 277Q264 268 262 225Q239 190 262 143Z" fill="url(#sqr-enzyme)" stroke="#a0b4bb7d" strokeWidth="2"/>
    {Array.from({length:9},(_,i)=>{const a=i*2.38,x=420+Math.cos(a)*(82+(i%3)*28),y=187+Math.sin(a)*(63+(i%3)*22);return <ellipse key={i} cx={x} cy={y} rx={35+(i%3)*4} ry={22+(i%3)*5} fill="url(#sqr-enzyme)" stroke="#a7d4d22e" transform={`rotate(${i*36} ${x} ${y})`}/>})}
    <path d="M293 166C333 121 354 204 405 178S476 192 506 206 542 184 568 219" stroke="#0b1c25" strokeWidth="30" strokeLinecap="round" fill="none" opacity=".75"/>
    <path d="M292 156C329 105 389 120 412 96 M309 267Q374 251 390 294 M456 99Q515 81 550 146" stroke="#b0cbd16d" strokeWidth="2.1" fill="none" strokeLinecap="round"/>
   </g>
   <rect x="360" y="45" width="140" height="28" rx="14" fill="#1c323c" stroke="#a0c5c45e"/><Tag x={430} y={63} text="SQR ENZYME" align="middle" color="#d4e7e4"/>
  </Inspectable>
  <g opacity={1-sulfur*.88}>
   <Inspectable id="donor" label="sulfide electron donor" active={selected==="donor"} onSelect={onSelect}>
    <g transform={`translate(${dx} ${dy})`}><Bond x1={0} y1={0} x2={-30} y2={24}/><Bond x1={0} y1={0} x2={30} y2={24}/>
     <Orb x={0} y={0} r={23} fill="url(#sqr-gold)" label="S"/><Orb x={-30} y={24} r={11} fill="#e4e9ed" label="H"/><Orb x={30} y={24} r={11} fill="#e4e9ed" label="H"/>
    </g>
   </Inspectable>
  </g>
  <g pointerEvents="none"><path d="M95 206H211" stroke="#8fcbc0" strokeDasharray="4 6" markerEnd="url(#sqr-arrow)" opacity={Math.max(.1,1-enter)}/><Tag x={22} y={82} text="H₂S · ELECTRON DONOR" color="#f4d589"/></g>
  <Inspectable id="fad" label="FAD cofactor" active={selected==="fad"} onSelect={onSelect}>
   <circle cx="430" cy="188" r="62" fill="#f8ca55" opacity={.13+Math.sin(transfer*Math.PI)*.26} filter="url(#sqr-glow)"/>
   <circle cx="430" cy="188" r="49" fill="#9f7729" stroke="#ffe6a4" strokeOpacity=".5" strokeWidth="1.2"/>
   <circle cx="430" cy="188" r="42" fill="url(#sqr-gold)" stroke="#fbeaa0" strokeWidth="1.5"/>
   <text x="430" y="196" textAnchor="middle" className="studio-big-label" fill="#30210b">FAD</text>
   <text x="430" y="245" textAnchor="middle" className="studio-svg-tag" fill="#f5dc9b">COFACTOR</text>
  </Inspectable>
  <Inspectable id="electron" label="electron transfer path" active={selected==="electron"} onSelect={onSelect}>
   <path d="M302 167C358 76 483 287 659 222" stroke="#70e9d4" strokeWidth="7" opacity=".07" fill="none"/>
   <path d="M302 167C358 76 483 287 659 222" stroke="#79edcf" strokeWidth="2" strokeDasharray="5 8" opacity={.28+transfer*.3} fill="none" markerEnd="url(#sqr-arrow)"/>
   {progress>25&&progress<92&&[e0,e1].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`} opacity={i===1&&transfer<.1?.15:1}><circle r="14" fill="#6fffe1" opacity=".48" filter="url(#sqr-glow)"/><circle r="10" fill="#9dffe0" stroke="#e7fff1"/><text y="3.7" textAnchor="middle" fill="#124436" className="studio-orb-label">e⁻</text></g>)}
  </Inspectable>
  <Inspectable id="quinone" label="quinone and quinol" active={selected==="quinone"} onSelect={onSelect}>
   <Quinone x={lerp(qx,754,finish)} y={lerp(qy,291,finish)} reduced={finish>.25}/>
   <Tag x={835} y={194} color="#90c8f7" align="end" text={finish>.2?"QH₂ · QUINOL":"Q · ELECTRON ACCEPTOR"}/>
   <path d="M755 211L745 230" fill="none" stroke="#93b8cb75"/>
  </Inspectable>
  <Inspectable id="sulfur" label="oxidized sulfur products" active={selected==="sulfur"} onSelect={onSelect}>
   <g opacity={Math.max(.07,sulfur)} transform={`translate(${lerp(306,704,sulfur)} ${lerp(165,95,sulfur)})`}>
    {[-29,-9,11,31].map((x,i)=><g key={i}>{i>0&&<Bond x1={x-20} y1={i%2?-5:6} x2={x} y2={i%2?6:-5} color="#d9aa57"/>}<Orb x={x} y={i%2?6:-5} r={12} fill="url(#sqr-gold)" label="S"/></g>)}
   </g>
   <Tag x={837} y={60} text="OXIDIZED SULFUR" align="end" color="#f3c777"/>
  </Inspectable>
  <g pointerEvents="none"><Tag x={23} y={271} text="OXIDATION" color="#b3aa85"/><Tag x={837} y={271} text="REDUCTION" align="end" color="#8cbfd9"/></g>
  {finish>.28&&<g opacity={finish}><path d="M764 318Q793 334 827 328" fill="none" stroke="#79edcf" strokeWidth="2" markerEnd="url(#sqr-arrow)"/><Tag x={837} y={347} text="RESPIRATORY CHAIN" align="end" color="#83e1c8"/></g>}
 </svg>
}

export default function ReactionStudio({mode}:{mode:Mode}){
 const steps=mode==="ore"?ORE_STEPS:SQR_STEPS, hot=mode==="ore"?ORE_HOT:SQR_HOT;
 const [progress,setProgress]=useState(0),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1),[selected,setSelected]=useState(hot[0].id),[expanded,setExpanded]=useState(false);
 const [reduced,setReduced]=useState(false);
 const panel=useRef<HTMLDivElement>(null), pos=useRef(0);
 const activeStep=progress<steps[1].start?0:progress<90?1:2;
 const detail=hot.find(item=>item.id===selected)||hot[0];
 useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");const update=()=>setReduced(media.matches);update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update)},[]);
 useEffect(()=>{
  if(!playing)return;
  let raf=0,last=performance.now(),lastDraw=0;
  const tick=(now:number)=>{
   const elapsed=Math.min(100,now-last);last=now;
   pos.current=Math.min(100,pos.current+elapsed*speed/(mode==="ore"?135:120));
   if(now-lastDraw>30||pos.current===100){lastDraw=now;setProgress(pos.current)}
   if(pos.current>=100){setPlaying(false);return}
   raf=requestAnimationFrame(tick)
  };raf=requestAnimationFrame(tick);
  return()=>cancelAnimationFrame(raf)
 },[playing,speed,mode]);
 useEffect(()=>{const change=()=>setExpanded(document.fullscreenElement===panel.current);document.addEventListener("fullscreenchange",change);return()=>document.removeEventListener("fullscreenchange",change)},[]);
 function seek(value:number){pos.current=value;setProgress(value);setPlaying(false)}
 function toggle(){if(playing){setPlaying(false);return}if(progress>=100){pos.current=0;setProgress(0)}if(reduced){seek(progress>=90?0:steps[activeStep+1].start)}else setPlaying(true)}
 async function fullscreen(){if(document.fullscreenElement===panel.current){await document.exitFullscreen?.();return}if(panel.current?.requestFullscreen){try{await panel.current.requestFullscreen()}catch{setExpanded(v=>!v)}}else setExpanded(v=>!v)}
 return <div ref={panel} className={"reaction-studio "+mode+"-studio"+(expanded?" studio-expanded":"")} role="group" aria-label={mode==="ore"?"Interactive biooxidation animation":"Interactive SQR reaction animation"}>
  <div className="studio-head">
   <div className="studio-head-title"><span className="studio-icon">{mode==="ore"?<FlaskConical size={20}/>:<Zap size={20}/>}</span><div><div className="studio-kicker">AURUMBIO / INTERACTIVE LAB</div><h3>{mode==="ore"?"Biooxidation simulator":"SQR reaction explorer"}</h3></div></div>
   <div className="studio-head-actions"><span className={"studio-status"+(playing?" running":"")}><i/>{playing?"RUNNING":progress>=100?"COMPLETE":"MANUAL MODE"}</span><button onClick={fullscreen} type="button" aria-label={expanded?"Exit full screen":"Full screen"}>{expanded?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button></div>
  </div>
  <div className="studio-stage-nav">{steps.map((s,i)=><button key={s.title} type="button" onClick={()=>seek(s.start)} aria-pressed={i===activeStep}><span className="studio-step-num">0{i+1}</span><span>{s.title}</span></button>)}</div>
  <div className="studio-scene">
   {mode==="ore"?<OreScene progress={progress} selected={selected} onSelect={setSelected}/>:<SqrScene progress={progress} selected={selected} onSelect={setSelected}/>}
   <div className="studio-scene-footer"><MousePointer2 size={14}/><span>Tap or click a component to inspect it</span><span>SCHEMATIC · NOT TO SCALE</span></div>
  </div>
  {mode==="sqr"&&<div className="studio-equation"><span>SIMPLIFIED NET REACTION</span><b>H₂S + Q <i>→</i> S⁰ + QH₂</b><small>Sulfur products may accumulate as polysulfide.</small></div>}
  <div className="studio-timeline">
   <div className="studio-progress-label"><span>REACTION SEQUENCE</span><span>{Math.round(progress)}% through animation</span></div>
   <input type="range" min="0" max="100" step="1" value={Math.round(progress)} aria-label={mode==="ore"?"Biooxidation reaction progress":"SQR reaction progress"} onChange={e=>seek(Number(e.target.value))} style={{"--studio-progress":progress+"%"} as CSSProperties}/>
   <div className="studio-progress-label studio-markers"><span>{mode==="ore"?"Trapped": "Substrates"}</span><span>{mode==="ore"?"Oxidation":"Electron transfer"}</span><span>{mode==="ore"?"Exposed":"Products"}</span></div>
  </div>
  <div className="studio-controls">
   <button className="studio-play" type="button" onClick={toggle}>{playing?<Pause size={19}/>:<Play size={19}/>} {playing?"Pause":progress>=100?"Replay":reduced?"Next stage":mode==="ore"?"Start biooxidation":"Run reaction"}</button>
   <button type="button" aria-label="Previous step" disabled={progress===0} onClick={()=>seek(steps[Math.max(0,activeStep-1)].start)}><ChevronLeft size={18}/></button>
   <button type="button" aria-label="Next step" disabled={progress>=100} onClick={()=>seek(steps[Math.min(2,activeStep+1)].start)}><ChevronRight size={18}/></button>
   <button type="button" onClick={()=>seek(0)}><RotateCcw size={16}/> Reset</button>
   <div className="studio-speed" role="group" aria-label="Playback speed">{[.5,1,2].map(s=><button key={s} type="button" aria-pressed={speed===s} onClick={()=>setSpeed(s)}>{s}×</button>)}</div>
  </div>
  <div className="studio-info">
   <div className="studio-step-copy" aria-live={playing?"off":"polite"}><span className="studio-kicker">STAGE 0{activeStep+1}/03</span><h3>{steps[activeStep].title}</h3><p>{steps[activeStep].caption}</p></div>
   <div className="studio-inspect"><span className="studio-kicker">EXPLORE COMPONENTS</span><div className="studio-chips">{hot.map(x=><button type="button" key={x.id} aria-pressed={selected===x.id} onClick={()=>setSelected(x.id)} style={{"--chip-tone":x.tone} as CSSProperties}><i/>{x.label}</button>)}</div><div className="studio-detail" aria-live="polite" style={{"--detail-tone":detail.tone} as CSSProperties}><strong>{detail.label}</strong><p>{detail.detail}</p></div></div>
  </div>
 </div>
}

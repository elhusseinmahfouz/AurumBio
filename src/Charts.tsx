import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Maximize,
  Minus,
  Plus,
  RotateCcw,
  Download,
} from "lucide-react";
import {
  S,
  sample,
  classification,
  shared,
  labels,
  alignmentLength,
  conservedColumns,
  colorAt,
  matrix,
  fixed,
  parseTree,
  tree,
  type Sample,
} from "./data";
type Props = { s: Sample };
function Table({
  headers,
  rows,
}: {
  headers: ReactNode[];
  rows: ReactNode[][];
}) {
  return (
    <div className="scroll" tabIndex={0}>
      <table>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th scope="col" key={i}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Files({
  s,
  keys = Object.keys(labels).join(" "),
}: Props & { keys?: string }) {
  return (
    <div className="links" key={s.id}>
      {keys.split(" ").map(
        (k) =>
          s.files[k] && (
            <a key={k} href={s.files[k]} download>
              <Download size={14} />
              {labels[k]}
            </a>
          ),
      )}
    </div>
  );
}
export function Shared() {
  return (
    <div className="links">
      {Object.entries(shared).map(([k, url], i) => (
        <a key={k} download href={url}>
          <Download size={14} />
          {
            [
              "Protein alignment",
              "Protein identity matrix",
              "Protein Newick tree",
              "Protein tree screenshot",
              "Restriction summary CSV",
              "Model quality CSV",
              "Secondary structure CSV",
            ][i]
          }
        </a>
      ))}
      <a href="assets/phylogeny-comparison/SQR_CDS_coding_strand.fasta" download><Download size={14} /> CDS coding FASTA</a>
      <a href="assets/phylogeny-comparison/SQR_CDS_ClustalOmega.aln" download><Download size={14} /> CDS alignment</a>
      <a href="assets/phylogeny-comparison/SQR_CDS_ClustalOmega.phylotree" download><Download size={14} /> CDS Newick tree</a>
      <a href="assets/evidence/SQR-CDS-clustal-omega-tree.jpg" download><Download size={14} /> CDS tree screenshot</a>
      <a href="assets/phylogeny-comparison/SQR_matched_pairwise_identity.csv" download><Download size={14} /> DNA / protein matched-site results</a>
      <a href="assets/validation/AurumBio_Validation_Report.pdf" download><Download size={14} /> Latest validation report</a>
      <a href="assets/validation/validation_results.json" download><Download size={14} /> Validation results JSON</a>
    </div>
  );
}
const stages = [
  [
    "dataset",
    "NCBI",
    "Retrieve records",
    "Protein accessions → protein and coding sequences",
  ],
  [
    "sequence",
    "BLASTp",
    "Search for similar proteins",
    "Protein sequences → Swiss-Prot and NR hits",
  ],
  [
    "alignment",
    "Clustal Omega",
    "Compare sequences",
    "Five proteins → multiple alignment and pairwise identities",
  ],
  [
    "phylogeny",
    "Clustal Omega",
    "Explore relationships",
    "Aligned proteins and CDS → Newick distance trees",
  ],
  [
    "properties",
    "ProtParam",
    "Compare properties",
    "Protein sequences → physicochemical indices",
  ],
  [
    "domains",
    "InterProScan",
    "Identify domains",
    "Protein sequences → family and domain matches",
  ],
  [
    "pathway",
    "KEGG",
    "Examine sulfur metabolism",
    "Organism records → available sulfur pathway maps",
  ],
  [
    "secondary",
    "NovoPro ProtSS",
    "Predict secondary structure",
    "Protein sequences → helix, strand and coil predictions",
  ],
  [
    "structure",
    "SWISS-MODEL",
    "Model structures",
    "Target sequences → coordinates and quality estimates",
  ],
  [
    "residues",
    "PyMOL",
    "Inspect equivalent sites",
    "Models and reference sites → functional residue maps",
  ],
  [
    "restriction",
    "NEBcutter",
    "Locate restriction sites",
    "Coding sequences → maps and enzyme lists",
  ],
];
export function Workflow() {
  return (
    <section id="methods">
      <p className="eyebrow">Research methodology</p>
      <h2>From sequence to structure</h2>
      <div className="timeline">
        {stages.map(([id, tool, name, path], i) => (
          <a key={id} href={"#" + id}>
            <small>{String(i + 1).padStart(2, "0")}</small>
            <b>{tool}</b>
            <span>
              {name}
              <small>{path}</small>
            </span>
            <ArrowUpRight />
          </a>
        ))}
      </div>
    </section>
  );
}
export function Dataset({ choose }) {
  const [domain, filter] = useState("All"),
    [s, set] = useState(S[0]),
    [dna, toggle] = useState(false);
  function select(x) {
    set(x);
    choose(x.id);
  }
  return (
    <>
      <div className="row">
        {["All", "Bacteria", "Archaea"].map((d) => (
          <button
            key={d}
            aria-pressed={domain === d}
            onClick={() => {
              filter(d);
              if (d !== "All" && s.domain !== d)
                select(S.find((x) => x.domain === d));
            }}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="explorer">
        <div>
          {S.filter((x) => domain === "All" || x.domain === domain).map((x) => (
            <button
              className="org"
              key={x.id}
              aria-pressed={s === x}
              onClick={() => select(x)}
            >
              <b>{x.id}</b>
              <i>{x.name}</i>
            </button>
          ))}
        </div>
        <div key={s.id} className="record">
          <p className="eyebrow">
            {s.domain} · {s.accession}
          </p>
          <h3>
            <i>{s.name}</i>
          </h3>
          <p>{classification[s.id]}</p>
          <div className="row">
            <button aria-pressed={!dna} onClick={() => toggle(false)}>
              Protein · {s.sequence.length} aa
            </button>
            <button aria-pressed={dna} onClick={() => toggle(true)}>
              CDS · {s.dna.length} bp
            </button>
          </div>
          <code tabIndex={0}>{dna ? s.dna : s.sequence}</code>
          {dna && <p className="muted">{s.id === "B01" ? "Original genomic strand shown. B01 is on the reverse strand; the CDS tree uses its reverse complement." : "Original coding-strand sequence shown."} The DNA region includes the terminal stop codon.</p>}
          <Files s={s} keys="protein dna" />
          <div className="row">
            <a href="#sequence">Analyze {s.id} ↗</a>
            <a href="#references">All files ↗</a>
          </div>
        </div>
      </div>
    </>
  );
}
export function DatasetTable() {
  return (
    <Table
      headers={[
        "Sample",
        "Organism",
        "Protein accession",
        "DNA (bp)",
        "Protein (aa)",
        "Subtype evidence",
      ]}
      rows={S.map((s) => [
        s.id,
        <i>{s.name}</i>,
        <a href={"https://www.ncbi.nlm.nih.gov/protein/" + s.accession}>
          {s.accession}
        </a>,
        s.dna.length,
        s.sequence.length,
        classification[s.id],
      ])}
    />
  );
}
export function Blast({ s }: Props) {
  const [db, set] = useState("SwissProt"),
    [query, search] = useState(""),
    [sort, order] = useState(0);
  const fields = ["subject", "identity", "length", "evalue", "bits"],
    key = fields[Math.abs(sort) - 1];
  const hits = (s.files[db + "Hits"] || []).map(h => ({
    ...h,
    subject: h.subject.match(/^=HYPERLINK\(.*,"([^"]+)"\)$/)?.[1] || h.subject
  }));
  const rows = hits
    .filter((h) => h.subject.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) =>
      sort
        ? Math.sign(sort) *
          (key === "subject"
            ? a[key].localeCompare(b[key])
            : Number(a[key]) - Number(b[key]))
        : 0,
    );
  return (
    <>
      <div className="row">
        {["SwissProt", "NR"].map((k) => (
          <button
            key={k}
            aria-pressed={db === k}
            onClick={() => {
              set(k);
              search("");
            }}
          >
            {k === "NR" ? k : "Swiss-Prot"}
          </button>
        ))}
        <a href={s.files[db]} download>
          Original results ↓
        </a>
      </div>
      {hits.length ? (
        <>
          <input
            type="search"
            placeholder="Filter by subject"
            aria-label="Filter by subject"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <Table
            headers={[
              "Subject",
              "Identity (%)",
              "Alignment length",
              "E-value",
              "Bit score",
            ].map((name, i) => (
              <button onClick={() => order(sort === i + 1 ? -sort : i + 1)}>
                {name} {fields[i] === key ? (sort > 0 ? "↑" : "↓") : "↕"}
              </button>
            ))}
            rows={rows.map((h) => fields.map((k) => h[k]))}
          />
          {!rows.length && <p>No matching hits</p>}
        </>
      ) : (
        <p>
          The saved {db} results are available as a PDF/source file rather than
          parsed tabular hits.
        </p>
      )}
    </>
  );
}
export function Heat() {
  const [[a, b], set] = useState([2, 4]);
  return (
    <>
      <div className="heat">
        <span />
        {S.map((s) => (
          <span key={s.id}>{s.id}</span>
        ))}
        {S.map((s, i) => (
          <div key={s.id} className="contents">
            <span>{s.id}</span>
            {matrix[i].map((v, j) => (
              <button
                key={j}
                title={s.name + " × " + S[j].name + " · " + v + "%"}
                onClick={() => set([i, j])}
                onFocus={() => set([i, j])}
                onMouseEnter={() => set([i, j])}
                style={{
                  background: colorAt(v),
                  color: v > 65 ? "#161616" : "white",
                  opacity: a === i || b === j ? 1 : 0.68,
                }}
                aria-pressed={i === a && j === b}
              >
                {fixed(v, 1)}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p>
        {S[a].id} × {S[b].id} · <b>{fixed(matrix[a][b])}%</b>
      </p>
    </>
  );
}
const conserved = new Set(conservedColumns);
export function Alignment() {
  const [only, set] = useState(false);
  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={only}
          onChange={(e) => set(e.target.checked)}
        />{" "}
        Highlight only fully conserved columns
      </label>
      <div className="scroll msa" tabIndex={0}>
        {Array.from(
          { length: Math.ceil(alignmentLength / 60) },
          (_, j) => j * 60,
        ).map((start) => (
          <div key={start}>
            <small>
              Columns {start + 1}–{Math.min(start + 60, alignmentLength)}
            </small>
            {S.map((s) => (
              <div key={s.id}>
                <b title={s.name}>{s.id}</b>
                {[...s.alignment.slice(start, start + 60)].map((aa, i) => (
                  <span
                    key={i}
                    title={"Alignment column " + (start + i + 1)}
                    className={
                      conserved.has(start + i) ? "gold" : only ? "fade" : ""
                    }
                  >
                    {aa}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
function Zoom({ children }) {
  const box = useRef<HTMLDivElement>(null),
    drag = useRef<number[]>([]);
  const [z, set] = useState(1),
    [[x, y], move] = useState([0, 0]);
  function reset() {
    set(1);
    move([0, 0]);
  }
  return (
    <div ref={box} className="zoom">
      <div className="row">
        <button
          aria-label="Zoom out"
          onClick={() => (z <= 1.5 ? reset() : set(z - 0.5))}
        >
          <Minus />
        </button>
        <button aria-label="Zoom in" onClick={() => set(Math.min(10, z + 0.5))}>
          <Plus />
        </button>
        <button aria-label="Reset" onClick={reset}>
          <RotateCcw />
        </button>
        <button
          aria-label="Fullscreen"
          onClick={() =>
            document.fullscreenElement === box.current
              ? document.exitFullscreen()
              : box.current.requestFullscreen()
          }
        >
          <Maximize />
        </button>
      </div>
      <div
        className="viewport"
        style={{ touchAction: z > 1 ? "none" : "pan-y" }}
        onPointerDown={(e) => {
          if (z > 1) {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = [e.clientX - x, e.clientY - y];
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId) && z > 1)
            move([e.clientX - drag.current[0], e.clientY - drag.current[1]]);
        }}
      >
        <div
          style={{
            transform: "translate(" + x + "px," + y + "px) scale(" + z + ")",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
export function Figure({ src, alt }) {
  return (
    <Zoom key={src}>
      <img loading="lazy" draggable={false} src={src} alt={alt} />
    </Zoom>
  );
}
export function Tree({ newick = tree, level = "protein", dnaSamples = {} }: { newick?: string; level?: "protein" | "dna"; dnaSamples?: Record<string, { dnaAccession: string; cdsLength: number; strand: string }> } = {}) {
  const [id, set] = useState("");
  const [activeBranch, setActiveBranch] = useState<string | null>(null);
  const [tip, setTip] = useState<{
    key: string;
    x: number;
    y: number;
    value: string;
  } | null>(null);

  const { root, scale } = useMemo(() => {
    const parsed = parseTree(newick);
    let leaves = 0,
      max = 0;
    function place(n: any, d: number) {
      n.d = d + n.len;
      if (!n.children.length) {
        n.y = 50 + leaves++ * 60;
        max = Math.max(max, n.d);
      } else {
        n.children.forEach((c: any) => place(c, n.d));
        n.y =
          n.children.reduce((a: number, b: any) => a + b.y, 0) /
          n.children.length;
      }
    }
    place(parsed, 0);
    return { root: parsed, scale: 380 / (max || 1) };
  }, [newick]);

  const X = (n: any) => 32 + n.d * scale;

  function showBranch(key: string, x: number, y: number, len: number) {
    setActiveBranch(key);
    setTip({ key, x, y, value: len.toFixed(5) });
  }

  function hideBranch(key?: string) {
    setActiveBranch((cur) => (!key || cur === key ? null : cur));
  }

  useEffect(() => {
    if (!activeBranch) return;
    function onDocPointerDown(e: PointerEvent) {
      if (!(e.target as Element | null)?.closest?.(".tree-branch-hit")) {
        setActiveBranch(null);
      }
    }
    document.addEventListener("pointerdown", onDocPointerDown);
    return () => document.removeEventListener("pointerdown", onDocPointerDown);
  }, [activeBranch]);

  function draw(n: any, path = "0") {
    if (n.children.length) {
      const ys = n.children.map((c: any) => c.y);
      return (
        <g key={path}>
          <line
            className="tree-vbranch"
            x1={X(n)}
            x2={X(n)}
            y1={Math.min(...ys)}
            y2={Math.max(...ys)}
          />
          {n.children.map((c: any, i: number) => {
            const branchKey = `${path}-${i}`;
            const x1 = X(n);
            const x2 = X(c);
            const mx = (x1 + x2) / 2;
            const isActive = activeBranch === branchKey;
            return (
              <g key={branchKey}>
                <g className={`tree-branch${isActive ? " is-active" : ""}`}>
                  <line
                    className="tree-hbranch"
                    x1={x1}
                    x2={x2}
                    y1={c.y}
                    y2={c.y}
                  />
                  <line
                    className="tree-branch-hit"
                    x1={x1}
                    x2={x2}
                    y1={c.y}
                    y2={c.y}
                    tabIndex={0}
                    role="button"
                    aria-label={`Branch length ${c.len.toFixed(5)}`}
                    onMouseEnter={() => showBranch(branchKey, mx, c.y, c.len)}
                    onMouseLeave={() => hideBranch(branchKey)}
                    onFocus={() => showBranch(branchKey, mx, c.y, c.len)}
                    onBlur={() => hideBranch(branchKey)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isActive) hideBranch(branchKey);
                      else showBranch(branchKey, mx, c.y, c.len);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        hideBranch();
                      } else if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (isActive) hideBranch(branchKey);
                        else showBranch(branchKey, mx, c.y, c.len);
                      }
                    }}
                  />
                </g>
                {draw(c, branchKey)}
              </g>
            );
          })}
        </g>
      );
    }
    const s = sample(n.name.slice(0, 3));
    return (
      <g
        transform={"translate(" + X(n) + " " + n.y + ")"}
        tabIndex={0}
        role="button"
        onFocus={() => set(s.id)}
        onClick={() => set(s.id)}
        onMouseEnter={() => set(s.id)}
        onKeyDown={(e) => {
          if (["Enter", " "].includes(e.key)) set(s.id);
        }}
      >
        <title>
          {s.name} · {level === "dna" ? dnaSamples[s.id]?.dnaAccession : s.accession}
        </title>
        <circle r="6" fill={s.domain === "Bacteria" ? "#d8af61" : "#79aabd"} />
        <text x="13" y="4">
          {s.id}
        </text>
        <text x="13" y="25" fontStyle="italic">
          {s.name[0]}. {s.name.split(" ")[1]}
        </text>
      </g>
    );
  }
  const s = sample(id);
  return (
    <>
      <Zoom>
        <svg
          viewBox="0 0 610 390"
          aria-label={level === "dna" ? "SQR coding DNA distance tree" : "SQR protein distance tree"}
          onClick={() => hideBranch()}
        >
          {draw(root)}
          <path d={"M32 350h" + scale * 0.1} />
          <text x="32" y="378">
            0.1 branch length
          </text>
          {tip && (
            <g
              className={`tree-tooltip${activeBranch ? " is-visible" : ""}`}
              transform={`translate(${tip.x} ${tip.y - 10})`}
              aria-hidden={!activeBranch}
            >
              <rect x={-38} y={-24} width={76} height={24} rx={6} ry={6} />
              <text x={0} y={-12} textAnchor="middle" dominantBaseline="central">
                {tip.value}
              </text>
            </g>
          )}
        </svg>
      </Zoom>
      <div className="notice">
        {s ? (
          <>
            {s.id} · <i>{s.name}</i> · {level === "dna" && dnaSamples[s.id] ? (
              <>{dnaSamples[s.id].dnaAccession} · {dnaSamples[s.id].cdsLength} nt (including stop) · coding strand {dnaSamples[s.id].strand}</>
            ) : <>{s.accession} · {s.sequence.length} aa · {classification[s.id]}</>}
          </>
        ) : (
          level === "dna" ? "Select an organism to inspect its CDS." : "Select a terminal label to inspect a protein."
        )}
      </div>
    </>
  );
}
export function Properties({ index: i }) {
  const values = S.map((s) => (i === 0 ? s.props[i] / 1000 : s.props[i])),
    max = Math.max(...values.map(Math.abs));
  return (
    <>
      {S.map((s, j) => (
        <div className="bar" key={s.id} title={s.name + " · " + values[j]}>
          <b>{s.id}</b>
          <div>
            <div
              style={{
                width: (Math.abs(values[j]) / max) * 100 + "%",
                background: s.domain === "Bacteria" ? "#d8af61" : "#79aabd",
              }}
            />
          </div>
          <span>{fixed(values[j], i === 4 ? 3 : 2)}</span>
        </div>
      ))}
      {values.some((x) => x < 0) && (
        <small>Bar length shows magnitude. Values retain their sign.</small>
      )}
    </>
  );
}
export function PropertyTable() {
  return (
    <Table
      headers={[
        "Sample",
        "MW (kDa)",
        "pI",
        "Instability",
        "Aliphatic",
        "GRAVY",
        "Source",
      ]}
      rows={S.map((s) => [
        s.id,
        fixed(s.props[0] / 1000),
        fixed(s.props[1]),
        fixed(s.props[2]),
        fixed(s.props[3]),
        fixed(s.props[4], 3),
        <a href={s.files.protparam}>PDF</a>,
      ])}
    />
  );
}
export function Domains({ s }: Props) {
  return (
    <div key={s.id}>
      <p>
        {s.id} · {s.sequence.length} aa · SQR family match
      </p>
      {s.interpro.map((m, i) => (
        <details key={i}>
          <summary title={m.name + " · " + m.start + "–" + m.end}>
            {m.source} · {m.ipr} · {m.name}{" "}
            <b>
              {m.start}–{m.end}
            </b>
            <div className="track">
              <div
                style={{
                  marginLeft: (100 * (m.start - 1)) / s.sequence.length + "%",
                  width:
                    (100 * (m.end - m.start + 1)) / s.sequence.length + "%",
                  background:
                    { IPR023753: "#79aabd", IPR036188: "#93ad92" }[m.ipr] ||
                    "#d8af61",
                }}
              />
            </div>
          </summary>
          <code>{s.sequence.slice(m.start - 1, m.end)}</code>
        </details>
      ))}
      <Files s={s} keys="interpro" />
    </div>
  );
}
export function Pathway({ s }: Props) {
  return s.kegg ? (
    <>
      <p>
        <b>{s.kegg.pathway}</b> · {s.kegg.note}
      </p>
      <p>{s.kegg.gene}</p>
      <Figure src={s.files.kegg} alt={s.id + " KEGG sulfur pathway"} />
      <Files s={s} keys="kegg keggEntry" />
      <a href={"https://www.kegg.jp/pathway/" + s.kegg.pathway}>
        KEGG pathway ↗
      </a>
    </>
  ) : (
    <div className="notice">
      A01: no organism-specific KEGG result was saved. Family-level sulfur
      oxidation evidence comes from the experimental SQR reference, not a
      retrieved pathway for this organism.
    </div>
  );
}
const colors = { H: "#c4a053", E: "#5f9bbf", C: "#777b80" };
export function Secondary() {
  return (
    <>
      {S.map((s) => (
        <div className="stack" key={s.id}>
          <b>{s.id}</b>
          {Object.entries(colors).map(([k, background]) => {
            const v = s.secondary["Q3_" + k + "_percent"];
            return (
              <span
                key={k}
                title={k + " " + v + "%"}
                style={{ width: v + "%", background }}
              >
                {fixed(v, 1)}%
              </span>
            );
          })}
        </div>
      ))}
    </>
  );
}
export function Track({ s }: Props) {
  const [i, set] = useState(0),
    pos = Math.min(i, s.q3.length - 1);
  return (
    <>
      <div className="stripes">
        {[...s.q3].map((k, j) => (
          <span
            key={j}
            onPointerEnter={() => set(j)}
            style={{ background: colors[k] }}
          />
        ))}
      </div>
      <input
        aria-label="Inspect residue"
        type="range"
        min="0"
        max={s.q3.length - 1}
        value={pos}
        onChange={(e) => set(+e.target.value)}
      />
      <p>
        Residue 1 to {s.sequence.length} · {s.sequence[pos]}
        {pos + 1} · {s.q3[pos]}
      </p>
      <Files s={s} keys="secondary" />
      <a download href={shared.secondarySummary}>
        All prediction results CSV ↓
      </a>
    </>
  );
}
export function Info({ s }: Props) {
  const m = s.model;
  return (
    <div className="info">
      {[
        ["Template", m.template],
        ["Template method", m.method],
        ["GMQE", fixed(m.GMQE, 3)],
        [
          "QMEANDisCo",
          m.QMEANDisCo_global === "Not provided"
            ? "Not provided"
            : fixed(m.QMEANDisCo_global, 3),
        ],
        [
          "Coordinate residues",
          m.coordinate_residues_by_chain + " / target " + m.target_length,
        ],
        ["Conserved sites in chain A", s.conservedShown + " / 80"],
      ].map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          {v}
        </div>
      ))}
    </div>
  );
}
export function Models() {
  return (
    <Table
      headers={[
        "Sample",
        "Template",
        "GMQE",
        "Identity (%)",
        "QMEANDisCo",
        "Target aa",
        "Coordinates",
      ]}
      rows={S.map((s) => {
        const m = s.model;
        return [
          s.id,
          m.template,
          fixed(m.GMQE, 3),
          fixed(m.sequence_identity_percent, 2),
          m.QMEANDisCo_global === "Not provided"
            ? "—"
            : fixed(m.QMEANDisCo_global, 3),
          m.target_length,
          m.coordinate_residues_by_chain,
        ];
      })}
    />
  );
}
const names = { C: "Cys", D: "Asp", S: "Ser", T: "Thr" };
export function Sites({ s }: Props) {
  return (
    <div>
      <Table
        headers={["Reference", "Mapped residue", "Interpretation"]}
        rows={s.sites.map((r) => [
          names[sample("A01").sequence[r.ref - 1]] + r.ref,
          <b
            style={{
              color: { fad: "#4196ff", cys: "#f05261", asp: "#68c68b" }[r.type],
            }}
          >
            {names[r.aa]}
            {r.n}
          </b>,
          r.type === "fad"
            ? r.aa === "C"
              ? "FAD attachment equivalent"
              : "Non-Cys site equivalent"
            : r.type === "cys"
              ? "Catalytic Cys equivalent"
              : "Proposed catalytic Asp equivalent",
        ])}
      />
    </div>
  );
}
export function Caveat({ s }: Props) {
  return (
    <div className="notice">
      {s.id.startsWith("B")
        ? "The FAD-site equivalent is " +
          names[s.sites[0].aa] +
          s.sites[0].n +
          ", not cysteine. Do not infer covalent FAD binding."
        : s.coords.A.length < s.sequence.length
          ? "Only " +
            s.coords.A.length +
            " of " +
            s.sequence.length +
            " target residues have chain A coordinates."
          : "Mapped site roles are predictions by homology."}
    </div>
  );
}
export function Restriction({ s }: Props) {
  const n = s.neb;
  return (
    <>
      <p>
        {s.id} · {n.DNA_bp} bp · GC {n.GC_percent}% · {n.Zero_cutters} zero
        cutters · {n.Single_site_enzymes} single-site enzymes
      </p>
      <Figure src={s.files.restriction} alt="NEBcutter restriction map" />
      <Files s={s} keys="restriction enzymes zero sites" />
      <a download href={shared.nebSummary}>
        All samples CSV ↓
      </a>
    </>
  );
}
export function Restrictions() {
  return (
    <Table
      headers={[
        "Sample",
        "DNA (bp)",
        "GC (%)",
        "AT (%)",
        "Zero cutters",
        "Single-site enzymes",
        "Catalog enzymes",
      ]}
      rows={S.map((s) => {
        const n = s.neb;
        return [
          s.id,
          n.DNA_bp,
          n.GC_percent,
          n.AT_percent,
          n.Zero_cutters,
          n.Single_site_enzymes,
          n.NEB_enzymes,
        ];
      })}
    />
  );
}

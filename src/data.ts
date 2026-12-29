export type Site = { n: number; ref: number; type: string; aa: string };
export type Sample = {
  id: string;
  name: string;
  domain: string;
  accession: string;
  dna: string;
  sequence: string;
  alignment: string;
  files: Record<string, any>;
  props: number[];
  interpro: any[];
  kegg: any;
  q3: string;
  secondary: any;
  model: any;
  sites: Site[];
  coords: Record<string, number[][]>;
  conserved: number[];
  conservedShown: number;
  neb: any;
};
declare const DATA: {
  samples: Sample[];
  tree: string;
  shared: Record<string, string>;
  matrix: number[][];
  conservedColumns: number[];
  alignmentLength: number;
};
export const {
  samples: S,
  tree,
  shared,
  matrix,
  conservedColumns,
  alignmentLength,
} = DATA;
export const fixed = (n: number, p = 2) => Number(n).toFixed(p);
export const sample = (id: string) => S.find((s) => s.id === id)!;
export const classification = {
  B01: "Type V locus supported",
  B02: "Type V literature sequence match",
  A01: "Characterized Type V reference match",
  A02: "SQR homolog; subtype provisional",
  A03: "SQR homolog; subtype provisional",
};
export const colorAt = (v) => {
  const t = Math.max(0, Math.min(1, (v - 25) / 75)),
    a = [49, 62, 53],
    b = [225, 191, 112];
  return (
    "rgb(" + a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(",") + ")"
  );
};
export function parseTree(str) {
  let t = str.replace(/\s/g, "").match(/[^(),:;]+|[(),:;]/g),
    p = 0;
  function inner() {
    let n = { children: [], len: 0, name: "" };
    if (t[p] === "(") {
      p++;
      do {
        n.children.push(inner());
        if (t[p] === ",") p++;
        else break;
      } while (true);
      if (t[p++] !== ")") throw Error("Invalid tree");
    } else n.name = t[p++];
    if (t[p] === ":") {
      p++;
      n.len = +t[p++];
    }
    return n;
  }
  return inner();
}
export const labels = {
  protein: "Protein FASTA",
  dna: "CDS FASTA",
  protparam: "ProtParam PDF",
  interpro: "InterPro TSV",
  pdb: "PDB",
  modelReport: "Model report ZIP",
  pymol: "PyMOL PNG",
  session: "PyMOL PSE",
  secondary: "2D prediction PDF",
  restriction: "Restriction map SVG",
  zero: "Zero cutters CSV",
  enzymes: "Enzyme list CSV",
  sites: "Restriction sites CSV",
  SwissProt: "Swiss-Prot result",
  NR: "NR result",
  kegg: "KEGG pathway",
  keggEntry: "KEGG entry",
};

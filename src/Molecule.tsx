import { useEffect, useRef, useState } from "react";
import { Pause, Play, Maximize, RotateCcw, Plus, Minus } from "lucide-react";
import library from "3dmol/build/3Dmol.es6-min.js?url";
import type { Sample } from "./data";

let supported: boolean | undefined;
function hasWebGL() {
  if (supported === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    supported = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return supported;
}
export function Molecule({ s, hero = false }: { s: Sample; hero?: boolean }) {
  const host = useRef<HTMLDivElement>(null),
    box = useRef<HTMLDivElement>(null),
    viewer = useRef<any>(null),
    drag = useRef<number[]>([]);
  const [chain, pick] = useState("A"),
    [style, styleTo] = useState("Cartoon"),
    [labels, label] = useState(true),
    [conserved, mark] = useState(true),
    [spin, turn] = useState(
      hero && !matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [pan, shift] = useState(false);
  const [visible, show] = useState(false),
    [loaded, load] = useState(false),
    [failed, fail] = useState(false),
    [init, start] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      show(e.isIntersecting);
      if (e.isIntersecting) start(true);
    });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!init) return;
    let dead = false,
      observer: ResizeObserver;
    Promise.all([
      import(/* @vite-ignore */ library),
      fetch(s.files.pdb).then((r) => {
        if (!r.ok) throw Error();
        return r.text();
      }),
    ])
      .then(([lib, pdb]) => {
        if (dead) return;
        const el = host.current;
        if (!hasWebGL()) throw Error();
        // A one-cell grid isolates the GL context from the other protein viewer.
        const v = (viewer.current = lib.createViewer(el, {
          rows: 1,
          cols: 1,
          row: 0,
          col: 0,
          backgroundAlpha: 0,
          nomouse: true,
          disableFog: true,
        }));
        v.addModel(pdb, "pdb");
        observer = new ResizeObserver(() => v.resize());
        observer.observe(el);
        v.getCanvas().addEventListener("webglcontextlost", () => {
          if (!dead) fail(true);
        });
        load(true);
      })
      .catch(() => {
        if (!dead) fail(true);
      });
    return () => {
      dead = true;
      observer?.disconnect();
      const canvas = viewer.current?.getCanvas();
      viewer.current?.destroy();
      canvas
        ?.getContext("webgl2")
        ?.getExtension("WEBGL_lose_context")
        ?.loseContext();
      viewer.current = null;
    };
  }, [init, s]);
  function reset() {
    const v = viewer.current;
    if (!v) return;
    v.setView([0, 0, 0, 0, 0, 0, 0, 1]);
    v.zoomTo({ chain });
    if (hero) {
      v.rotate(48, "z");
      v.zoom(1.01);
    }
    v.render();
  }
  useEffect(() => {
    if (loaded) reset();
  }, [loaded, chain]);
  useEffect(() => {
    if (!loaded || failed) return;
    const v = viewer.current;
    try {
      v.removeAllLabels();
      v.removeAllSurfaces();
      v.setStyle({}, {});
      if (hero)
        v.setStyle(
          { chain },
          {
            cartoon: {
              colorfunc: (a) =>
                a.ss === "h" ? "#edb94d" : a.ss === "s" ? "#fff0bd" : "#b88a3b",
              arrows: true,
            },
          },
        );
      else {
        const paint = (a) => {
          const r = s.sites.find((r) => r.n === a.resi);
          return r
            ? { fad: "#4196ff", cys: "#f05261", asp: "#68c68b" }[r.type]
            : conserved && s.conserved.includes(a.resi)
              ? "#d5ad48"
              : "#a0a5ab";
        };
        v.setStyle(
          { chain },
          style === "Sticks"
            ? { stick: { radius: 0.16, colorfunc: paint } }
            : {
                cartoon: {
                  colorfunc: paint,
                  arrows: true,
                  style: style === "Trace" ? "trace" : "rectangle",
                },
              },
        );
        if (style === "Surface")
          v.addSurface(
            "VDW",
            { opacity: 0.75, colorfunc: paint },
            { chain },
          ).catch(() => styleTo("Cartoon"));
        for (const r of s.sites) {
          const sel = { chain, resi: r.n, atom: "CA" };
          v.addStyle(sel, {
            sphere: { radius: 1.1, color: paint({ resi: r.n }) },
          });
          if (labels)
            v.addLabel(
              { C: "Cys", D: "Asp", S: "Ser", T: "Thr" }[r.aa] + r.n,
              {
                fontSize: 13,
                backgroundColor: "black",
                backgroundOpacity: 0.7,
                inFront: true,
              },
              sel,
            );
        }
      }
      v.render();
    } catch {
      fail(true);
    }
  }, [loaded, chain, style, labels, conserved, failed]);
  useEffect(() => {
    if (loaded)
      viewer.current?.spin(spin && visible && !failed ? "y" : false, 0.22);
  }, [spin, visible, loaded, failed]);
  const play = (
    <button
      aria-label={spin ? "Pause rotation" : "Rotate model"}
      onClick={() => turn(!spin)}
    >
      {spin ? <Pause /> : <Play />}
    </button>
  );
  return (
    <div ref={box} className={hero ? "specimen" : "viewer"}>
      <div
        className="stage"
        aria-label={s.id + " interactive protein"}
        ref={host}
        onPointerDown={(e) => {
          turn(false);
          drag.current = [e.clientX, e.clientY];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId) || !loaded)
            return;
          const dx = e.clientX - drag.current[0],
            dy = e.clientY - drag.current[1],
            v = viewer.current;
          if (pan || e.shiftKey) v.translateScene(dx, dy);
          else {
            v.rotate(dx * 0.55, "y");
            v.rotate(dy * 0.55, "x");
          }
          drag.current = [e.clientX, e.clientY];
        }}
      />
      {failed ? (
        <img
          className="fallback"
          src={s.files.pymol}
          alt="WebGL unavailable. Original PyMOL figure"
        />
      ) : !loaded ? (
        <small className="loading">Loading {s.id} structure…</small>
      ) : null}
      {hero ? (
        <div className="caption">
          {!failed && play}
          <div>
            <small>{failed ? "PyMOL" : "A01  /  CHAIN A"} · SQR MODEL</small>
            <i>{s.name}</i>
          </div>
        </div>
      ) : failed ? (
        <p>Original PyMOL figure · Enable WebGL 2 for interactive controls.</p>
      ) : (
        <>
          <div className="row">
            {play}
            <button aria-label="Reset model" onClick={reset}>
              <RotateCcw />
            </button>
            <button
              aria-label="Zoom model in"
              onClick={() => viewer.current?.zoom(1.2)}
            >
              <Plus />
            </button>
            <button
              aria-label="Zoom model out"
              onClick={() => viewer.current?.zoom(1 / 1.2)}
            >
              <Minus />
            </button>
            <button aria-pressed={pan} onClick={() => shift(!pan)}>
              Pan
            </button>
            <button
              aria-label="Fullscreen model"
              onClick={() =>
                document.fullscreenElement === box.current
                  ? document.exitFullscreen()
                  : box.current.requestFullscreen()
              }
            >
              <Maximize />
            </button>
            <select
              aria-label="Chain"
              value={chain}
              onChange={(e) => pick(e.target.value)}
            >
              {Object.keys(s.coords).map((c) => (
                <option key={c} value={c}>
                  Chain {c}
                </option>
              ))}
            </select>
            <select
              aria-label="Representation"
              value={style}
              onChange={(e) => styleTo(e.target.value)}
            >
              {["Cartoon", "Sticks", "Surface", "Trace"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="row">
            <label>
              <input
                type="checkbox"
                checked={labels}
                onChange={() => label(!labels)}
              />{" "}
              Residue labels
            </label>
            <label>
              <input
                type="checkbox"
                checked={conserved}
                onChange={() => mark(!conserved)}
              />{" "}
              Conserved sites
            </label>
          </div>
          <small>Drag to {pan ? "pan" : "rotate"} · Shift + drag to pan</small>
        </>
      )}
    </div>
  );
}

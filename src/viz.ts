/* Small SVG drawing kit for algorithm visuals: arrays with pointers, windows,
   linked lists, trees, graphs, grids, stacks, intervals, tries. Same ink + accent palette. */

type Cell = string | number;
/** Fill colors keyed by index (arrays, lists, trees), node id (graphs) or "r,c" (grids) */
type Fills = Record<string | number, string>;
interface NoteOpts { size?: number; bold?: boolean; fill?: string; anchor?: "start" | "middle" | "end" }
/** [x, y, text, bold?] */
type Note = [number, number, string, boolean?];
/** [text, bold?] */
type SideNote = [string, boolean?];

interface Base { label?: string; caption?: string }
export interface ArrayOpts extends Base { vals: Cell[]; pointers?: Record<number, string>; window?: [number, number]; hi?: number[]; fill?: Fills; cw?: number; minW?: number; idx?: boolean }
export interface ListOpts extends Base { vals: Cell[]; pointers?: Record<number, string>; cycleTo?: number; fill?: Fills }
/** Level-order values; null marks a missing node. */
export interface TreeOpts extends Base { vals: (Cell | null)[]; hi?: number[]; fill?: Fills; order?: Record<number, Cell>; w?: number }
export interface GraphOpts extends Base { nodes: [string, number, number][]; edges: [string, string][]; directed?: boolean; fill?: Fills; levels?: Record<string, Cell>; notes?: Note[]; w?: number; h?: number }
export interface GridOpts extends Base { rows: Cell[][]; fill?: Fills; rowLabels?: Cell[]; colLabels?: Cell[]; arrows?: [number, number, number, number][]; side?: SideNote[]; cw?: number }
export interface StackOpts extends Base { items: Cell[]; incoming?: Cell; side?: SideNote[] }
export interface IntervalsOpts extends Base { items: [number, number, string?][]; max: number; merged?: [number, number][]; step?: number }
export interface HeapOpts extends Base { vals: Cell[] }
export interface TrieOpts extends Base { words: string[] }
export interface ChoicesOpts extends Base { levels: string[][]; pruned?: string[]; good?: string[] }
/** rows: [label, bit string, highlight?] */
export interface BitsOpts extends Base { rows: [string, string, boolean?][] }

interface TrieNode { [ch: string]: TrieNode | boolean | undefined; $?: boolean }

/** A diagram as data: its kind and options, e.g. ["array", { vals: [1, 2, 3] }]. */
export type VizSpec =
  | ["array", ArrayOpts]
  | ["list", ListOpts]
  | ["tree", TreeOpts]
  | ["graph", GraphOpts]
  | ["grid", GridOpts]
  | ["stack", StackOpts]
  | ["intervals", IntervalsOpts]
  | ["heap", HeapOpts]
  | ["trie", TrieOpts]
  | ["choices", ChoicesOpts]
  | ["bits", BitsOpts];

const INK = "#0a0a0a", ORANGE = "#ff6a00", PINK = "#f6d5f0", YELLOW = "#ffe600", MINT = "#5ef2c4", LILAC = "#d9d2ff";
const esc = (s: unknown): string => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const mono = 'font-family="IBM Plex Mono,monospace"';
const sans = 'font-family="Inter,sans-serif"';
let uid = 0, reach = 0;   // reach = rightmost x any start-anchored note needs, so captions never clip

function frame(w: number, h: number, body: string, label?: string): string {
  const id = ++uid;
  w = Math.ceil(Math.max(w, reach + 14)); reach = 0;
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(label || "diagram")}">
    <defs><pattern id="g${id}" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#efefef"/></pattern>
    <marker id="a${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker></defs>
    <rect width="${w}" height="${h}" fill="url(#g${id})"/>${body.replace(/ARROW/g, `url(#a${id})`)}</svg>`;
}
const note = (x: number, y: number, t: unknown, o: NoteOpts = {}): string => { if ((o.anchor || "start") === "start") reach = Math.max(reach, x + String(t).length * (o.size || 13) * 0.56); return noteSvg(x, y, t, o); };
const noteSvg = (x: number, y: number, t: unknown, o: NoteOpts): string => `<text x="${x}" y="${y}" ${sans} font-size="${o.size || 13}" ${o.bold ? 'font-weight="700"' : ""} text-anchor="${o.anchor || "start"}" fill="${o.fill || INK}">${esc(t)}</text>`;
const box = (x: number, y: number, w: number, h: number, fill: string, extra = ""): string => `<rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" fill="${INK}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${INK}" stroke-width="1.5" ${extra}/>`;

/* Array: { vals, pointers: {index: "L"}, window: [a,b], hi: [indices], fill: {i: color}, caption } */
export function array(o: ArrayOpts): string {
  const n = o.vals.length, cw = o.cw || 46, x0 = 30, y0 = 50;
  const w = Math.max(x0 * 2 + n * cw, o.minW || 0), h = o.caption ? 170 : 150;
  let s = "";
  if (o.window) {
    const [a, b] = o.window;
    s += `<rect x="${x0 + a * cw - 6}" y="${y0 - 10}" width="${(b - a + 1) * cw + 12}" height="${cw + 20}" rx="8" fill="${YELLOW}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  }
  o.vals.forEach((v, i) => {
    const f = (o.fill && o.fill[i]) || (o.hi && o.hi.includes(i) ? ORANGE : "#fff");
    s += `<rect x="${x0 + i * cw}" y="${y0}" width="${cw}" height="${cw}" fill="${f}" stroke="${INK}" stroke-width="1.5"/>`;
    s += `<text x="${x0 + i * cw + cw / 2}" y="${y0 + cw / 2 + 5}" ${mono} font-size="15" font-weight="600" text-anchor="middle" fill="${f === ORANGE ? "#fff" : INK}">${esc(v)}</text>`;
    if (o.idx !== false) s += `<text x="${x0 + i * cw + cw / 2}" y="${y0 - 16}" ${mono} font-size="10" text-anchor="middle" fill="#8a8a8a">${i}</text>`;
  });
  Object.entries(o.pointers || {}).forEach(([i, lab]) => {
    const cx = x0 + Number(i) * cw + cw / 2, py = y0 + cw + 14;
    s += `<path d="M${cx} ${py + 18} V${py + 2}" stroke="${INK}" stroke-width="2" marker-end="ARROW"/>`;
    s += `<rect x="${cx - 16}" y="${py + 18}" width="32" height="20" fill="${INK}"/><text x="${cx}" y="${py + 32}" ${mono} font-size="11" font-weight="600" text-anchor="middle" fill="#fff">${esc(lab)}</text>`;
  });
  if (o.caption) s += note(x0, h - 12, o.caption, { size: 12.5, fill: "#5f5f5f" });
  return frame(w, h, s, o.label);
}

/* Linked list: { vals, pointers: {i: "slow"}, cycleTo } */
export function list(o: ListOpts): string {
  const n = o.vals.length, gap = 78, x0 = 34, y = 60;
  const w = x0 * 2 + n * gap, h = o.cycleTo !== undefined ? 190 : 160;
  let s = "";
  o.vals.forEach((v, i) => {
    const x = x0 + i * gap;
    s += box(x, y, 46, 40, (o.fill && o.fill[i]) || "#fff");
    s += `<text x="${x + 23}" y="${y + 25}" ${mono} font-size="14" font-weight="600" text-anchor="middle">${esc(v)}</text>`;
    if (i < n - 1) s += `<path d="M${x + 49} ${y + 20} H${x + gap - 4}" stroke="${INK}" stroke-width="1.6" marker-end="ARROW"/>`;
  });
  if (o.cycleTo !== undefined) {
    const xa = x0 + (n - 1) * gap + 23, xb = x0 + o.cycleTo * gap + 23;
    s += `<path d="M${xa} ${y + 46} V${y + 86} H${xb} V${y + 50}" fill="none" stroke="${ORANGE}" stroke-width="2.2" marker-end="ARROW"/>`;
  } else {
    s += note(x0 + n * gap - 30, y + 25, "null", { size: 12, fill: "#8a8a8a" });
  }
  Object.entries(o.pointers || {}).forEach(([i, lab], k) => {
    const cx = x0 + Number(i) * gap + 23;
    s += `<rect x="${cx - 24}" y="${y - 40 - k * 0}" width="48" height="20" fill="${k ? PINK : INK}" stroke="${INK}"/><text x="${cx}" y="${y - 26}" ${mono} font-size="10.5" font-weight="600" text-anchor="middle" fill="${k ? INK : "#fff"}">${esc(lab)}</text>`;
    s += `<path d="M${cx} ${y - 18} V${y - 4}" stroke="${INK}" stroke-width="1.6" marker-end="ARROW"/>`;
  });
  if (o.caption) s += note(x0, h - 14, o.caption, { size: 12.5, fill: "#5f5f5f" });
  return frame(w, h, s, o.label);
}

/* Tree from level-order array (null = gap). { vals, hi: [indices], order: {i: n} } */
export function tree(o: TreeOpts): string {
  const vals = o.vals, depth = Math.ceil(Math.log2(vals.length + 1));
  const w = o.w || 460, h = 50 + depth * 72 + (o.caption ? 26 : 0);
  const pos = (i: number): [number, number] => { const d = Math.floor(Math.log2(i + 1)), k = i - (2 ** d - 1), slots = 2 ** d; return [w * (k + 0.5) / slots, 44 + d * 72]; };
  let s = "";
  vals.forEach((v, i) => { if (v === null || i === 0) return; const p = Math.floor((i - 1) / 2); if (vals[p] === null) return; const [x1, y1] = pos(p), [x2, y2] = pos(i); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.6"/>`; });
  vals.forEach((v, i) => {
    if (v === null) return;
    const [x, y] = pos(i), f = (o.fill && o.fill[i]) || (o.hi && o.hi.includes(i) ? ORANGE : "#fff");
    s += `<circle cx="${x + 3}" cy="${y + 4}" r="20" fill="${INK}"/><circle cx="${x}" cy="${y}" r="20" fill="${f}" stroke="${INK}" stroke-width="1.6"/>`;
    s += `<text x="${x}" y="${y + 5}" ${mono} font-size="14" font-weight="600" text-anchor="middle" fill="${f === ORANGE ? "#fff" : INK}">${esc(v)}</text>`;
    if (o.order && o.order[i] !== undefined) s += `<circle cx="${x + 20}" cy="${y - 18}" r="10" fill="${YELLOW}" stroke="${INK}"/><text x="${x + 20}" y="${y - 14}" ${mono} font-size="10.5" font-weight="600" text-anchor="middle">${o.order[i]}</text>`;
  });
  if (o.caption) s += note(20, h - 12, o.caption, { size: 12.5, fill: "#5f5f5f" });
  return frame(w, h, s, o.label);
}

/* Graph: { nodes: [[id, x, y]], edges: [[a, b]], directed, fill: {id: color}, levels: {id: n} } */
export function graph(o: GraphOpts): string {
  const w = o.w || 460, h = o.h || 220, map: Record<string, [number, number]> = {};
  o.nodes.forEach(([id, x, y]) => (map[id] = [x, y]));
  let s = "";
  o.edges.forEach(([a, b]) => {
    const [x1, y1] = map[a], [x2, y2] = map[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    s += `<line x1="${x1 + ux * 20}" y1="${y1 + uy * 20}" x2="${x2 - ux * 24}" y2="${y2 - uy * 24}" stroke="${INK}" stroke-width="1.6" ${o.directed ? 'marker-end="ARROW"' : ""}/>`;
  });
  o.nodes.forEach(([id, x, y]) => {
    const f = (o.fill && o.fill[id]) || "#fff";
    s += `<circle cx="${x + 3}" cy="${y + 4}" r="19" fill="${INK}"/><circle cx="${x}" cy="${y}" r="19" fill="${f}" stroke="${INK}" stroke-width="1.6"/><text x="${x}" y="${y + 5}" ${mono} font-size="13.5" font-weight="600" text-anchor="middle" fill="${f === ORANGE ? "#fff" : INK}">${esc(id)}</text>`;
    if (o.levels && o.levels[id] !== undefined) s += `<circle cx="${x + 19}" cy="${y - 17}" r="10" fill="${YELLOW}" stroke="${INK}"/><text x="${x + 19}" y="${y - 13}" ${mono} font-size="10.5" font-weight="600" text-anchor="middle">${o.levels[id]}</text>`;
  });
  (o.notes || []).forEach(([x, y, t, b]) => (s += note(x, y, t, { bold: b, size: 12.5 })));
  return frame(w, h, s, o.label);
}

/* Grid: { rows: [[...]], fill: {"r,c": color}, rowLabels, colLabels, arrows: [[r1,c1,r2,c2]] } */
export function grid(o: GridOpts): string {
  const R = o.rows.length, C = o.rows[0].length, cw = o.cw || 40, x0 = o.rowLabels ? 60 : 30, y0 = o.colLabels ? 54 : 30;
  const w = x0 + C * cw + 30 + (o.side ? 200 : 0), h = y0 + R * cw + 30 + (o.caption ? 22 : 0);
  let s = "";
  (o.colLabels || []).forEach((l, c) => (s += `<text x="${x0 + c * cw + cw / 2}" y="${y0 - 12}" ${mono} font-size="12" text-anchor="middle" fill="#5f5f5f">${esc(l)}</text>`));
  (o.rowLabels || []).forEach((l, r) => (s += `<text x="${x0 - 14}" y="${y0 + r * cw + cw / 2 + 4}" ${mono} font-size="12" text-anchor="end" fill="#5f5f5f">${esc(l)}</text>`));
  o.rows.forEach((row, r) => row.forEach((v, c) => {
    const f = (o.fill && o.fill[r + "," + c]) || "#fff";
    s += `<rect x="${x0 + c * cw}" y="${y0 + r * cw}" width="${cw}" height="${cw}" fill="${f}" stroke="${INK}" stroke-width="1.3"/>`;
    if (v !== "") s += `<text x="${x0 + c * cw + cw / 2}" y="${y0 + r * cw + cw / 2 + 5}" ${mono} font-size="13" font-weight="600" text-anchor="middle" fill="${f === ORANGE ? "#fff" : INK}">${esc(v)}</text>`;
  }));
  (o.arrows || []).forEach(([r1, c1, r2, c2]) => {
    s += `<path d="M${x0 + c1 * cw + cw / 2} ${y0 + r1 * cw + cw / 2} L${x0 + c2 * cw + cw / 2 + (c2 > c1 ? -10 : c2 < c1 ? 10 : 0)} ${y0 + r2 * cw + cw / 2 + (r2 > r1 ? -10 : r2 < r1 ? 10 : 0)}" stroke="${ORANGE}" stroke-width="2.4" marker-end="ARROW"/>`;
  });
  (o.side || []).forEach(([t, b], i) => (s += note(x0 + C * cw + 28, y0 + 18 + i * 20, t, { bold: b, size: 12.5 })));
  if (o.caption) s += note(x0, h - 10, o.caption, { size: 12.5, fill: "#5f5f5f" });
  return frame(w, h, s, o.label);
}

/* Stack: { items (bottom→top), incoming, popped: [..], caption } */
export function stack(o: StackOpts): string {
  const n = o.items.length, w = 460, h = 60 + Math.max(n, 3) * 38 + 30;
  const x = 60, bw = 110, base = h - 40;
  let s = `<path d="M${x - 8} 40 V${base + 6} H${x + bw + 8} V40" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  o.items.forEach((v, i) => {
    const y = base - (i + 1) * 38;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="34" fill="${i === n - 1 ? PINK : "#fff"}" stroke="${INK}" stroke-width="1.5"/><text x="${x + bw / 2}" y="${y + 22}" ${mono} font-size="14" font-weight="600" text-anchor="middle">${esc(v)}</text>`;
  });
  if (o.incoming !== undefined) {
    s += box(x + bw + 70, 46, 60, 34, ORANGE) + `<text x="${x + bw + 100}" y="${68}" ${mono} font-size="14" font-weight="600" text-anchor="middle" fill="#fff">${esc(o.incoming)}</text>`;
    s += `<path d="M${x + bw + 66} 63 Q${x + bw / 2 + 20} 20 ${x + bw / 2} ${base - n * 38 - 10}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="ARROW"/>`;
  }
  (o.side || []).forEach(([t, b], i) => (s += note(250, 110 + i * 20, t, { bold: b, size: 12.5 })));
  return frame(w, h, s, o.label);
}

/* Intervals on a number line: { items: [[a,b,label?]], max, merged: [[a,b]] } */
export function intervals(o: IntervalsOpts): string {
  const max = o.max, w = 480, x0 = 30, sc = (w - 60) / max, rows = o.items.length;
  const h = 60 + rows * 30 + (o.merged ? 50 : 0) + 30;
  let s = `<line x1="${x0}" y1="${h - 30}" x2="${x0 + max * sc}" y2="${h - 30}" stroke="${INK}" stroke-width="1.5"/>`;
  for (let i = 0; i <= max; i += o.step || 1) s += `<line x1="${x0 + i * sc}" y1="${h - 34}" x2="${x0 + i * sc}" y2="${h - 26}" stroke="${INK}"/><text x="${x0 + i * sc}" y="${h - 12}" ${mono} font-size="10" text-anchor="middle" fill="#5f5f5f">${i}</text>`;
  o.items.forEach(([a, b, l], r) => {
    const y = 30 + r * 30;
    s += `<rect x="${x0 + a * sc}" y="${y}" width="${(b - a) * sc}" height="20" fill="${[PINK, MINT, YELLOW, LILAC][r % 4]}" stroke="${INK}" stroke-width="1.5"/>`;
    s += `<text x="${x0 + a * sc + 6}" y="${y + 14}" ${mono} font-size="10.5">${esc(l || `[${a},${b}]`)}</text>`;
  });
  if (o.merged) {
    const y = 30 + rows * 30 + 14;
    s += note(x0, y - 2, "merged", { size: 11, fill: "#5f5f5f" });
    o.merged.forEach(([a, b]) => (s += `<rect x="${x0 + a * sc}" y="${y + 4}" width="${(b - a) * sc}" height="20" fill="${ORANGE}" stroke="${INK}" stroke-width="1.5"/><text x="${x0 + a * sc + 6}" y="${y + 18}" ${mono} font-size="10.5" fill="#fff">[${a},${b}]</text>`));
  }
  return frame(w, h, s, o.label);
}

/* Heap shown as tree + array. { vals } (min-heap order) */
export function heap(o: HeapOpts): string {
  const t = tree({ vals: o.vals, w: 300, hi: [0] });
  const arr = array({ vals: o.vals, cw: 34, hi: [0], idx: true });
  return `<div style="display:grid;grid-template-columns:1fr 1fr;align-items:center">${t}${arr}</div>`;
}

/* Trie: { words } draws prefix tree for a few short words */
export function trie(o: TrieOpts): string {
  const root: TrieNode = {};
  o.words.forEach((wd) => { let n = root; for (const ch of wd) n = n[ch] = (n[ch] as TrieNode | undefined) || {}; n.$ = true; });
  const nodes: { id: number; label: string; depth: number; end: boolean; x: number }[] = [], edges: [number, number][] = [];
  let leaf = 0;
  (function walk(n: TrieNode, depth: number, label: string, parent: number | null): number {
    const kids = Object.keys(n).filter((k) => k !== "$");
    const id = nodes.length;
    nodes.push({ id, label, depth, end: !!n.$, x: 0 });
    if (parent !== null) edges.push([parent, id]);
    if (!kids.length) { nodes[id].x = leaf++; return nodes[id].x; }
    const xs = kids.map((k) => walk(n[k] as TrieNode, depth + 1, k, id));
    nodes[id].x = (xs[0] + xs[xs.length - 1]) / 2;
    return nodes[id].x;
  })(root, 0, "·", null);
  const w = 460, sx = (w - 60) / Math.max(leaf - 1, 1), maxD = Math.max(...nodes.map((n) => n.depth));
  const h = 50 + maxD * 52 + 30;
  const P = (n: { x: number; depth: number }): [number, number] => [30 + n.x * sx, 30 + n.depth * 52];
  let s = edges.map(([a, b]) => { const [x1, y1] = P(nodes[a]), [x2, y2] = P(nodes[b]); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.5"/>`; }).join("");
  nodes.forEach((n) => { const [x, y] = P(n); s += `<circle cx="${x}" cy="${y}" r="15" fill="${n.end ? ORANGE : "#fff"}" stroke="${INK}" stroke-width="1.5"/><text x="${x}" y="${y + 5}" ${mono} font-size="13" font-weight="600" text-anchor="middle" fill="${n.end ? "#fff" : INK}">${esc(n.label)}</text>`; });
  s += note(w - 20, h - 10, "orange = end of a word", { size: 11.5, fill: "#5f5f5f", anchor: "end" });
  return frame(w, h, s, o.label);
}

/* Decision tree for backtracking: { levels: [["[]"], ["[1]","[2]"], ...], pruned: ["label"] } */
export function choices(o: ChoicesOpts): string {
  const w = 480, h = 40 + o.levels.length * 62;
  let s = "";
  const pos = o.levels.map((lv, d) => lv.map((_, i) => [w * (i + 0.5) / lv.length, 30 + d * 62]));
  o.levels.forEach((lv, d) => {
    if (!d) return;
    lv.forEach((_, i) => { const p = Math.floor(i * o.levels[d - 1].length / lv.length); const [x1, y1] = pos[d - 1][p], [x2, y2] = pos[d][i]; s += `<line x1="${x1}" y1="${y1 + 13}" x2="${x2}" y2="${y2 - 13}" stroke="${INK}" stroke-width="1.4"/>`; });
  });
  o.levels.forEach((lv, d) => lv.forEach((l, i) => {
    const [x, y] = pos[d][i], tw = Math.max(34, l.length * 7.6 + 12), pr = (o.pruned || []).includes(l), good = (o.good || []).includes(l);
    s += `<rect x="${x - tw / 2}" y="${y - 13}" width="${tw}" height="26" rx="13" fill="${pr ? "#ededed" : good ? ORANGE : "#fff"}" stroke="${INK}" stroke-width="1.4" ${pr ? 'stroke-dasharray="4 3"' : ""}/>`;
    s += `<text x="${x}" y="${y + 4.5}" ${mono} font-size="11.5" text-anchor="middle" fill="${good ? "#fff" : pr ? "#8a8a8a" : INK}">${esc(l)}</text>`;
  }));
  return frame(w, h, s, o.label);
}

/* Bits: { rows: [[label, "0101"]], caption } */
export function bits(o: BitsOpts): string {
  const len = o.rows[0][1].length, cw = 34, x0 = 120, w = x0 + len * cw + 40, h = 30 + o.rows.length * 44 + (o.caption ? 26 : 0);
  let s = "";
  o.rows.forEach(([lab, b, hl], r) => {
    const y = 22 + r * 44;
    s += note(x0 - 14, y + 22, lab, { anchor: "end", size: 13, bold: true });
    [...b].forEach((ch, i) => (s += `<rect x="${x0 + i * cw}" y="${y}" width="${cw}" height="34" fill="${ch === "1" ? (hl ? ORANGE : PINK) : "#fff"}" stroke="${INK}" stroke-width="1.3"/><text x="${x0 + i * cw + cw / 2}" y="${y + 22}" ${mono} font-size="14" font-weight="600" text-anchor="middle" fill="${ch === "1" && hl ? "#fff" : INK}">${ch}</text>`));
  });
  if (o.caption) s += note(20, h - 10, o.caption, { size: 12.5, fill: "#5f5f5f" });
  return frame(w, h, s, o.label);
}

/** Draw a diagram from its spec. */
export function render(v: VizSpec): string {
  switch (v[0]) {
    case "array": return array(v[1]);
    case "list": return list(v[1]);
    case "tree": return tree(v[1]);
    case "graph": return graph(v[1]);
    case "grid": return grid(v[1]);
    case "stack": return stack(v[1]);
    case "intervals": return intervals(v[1]);
    case "heap": return heap(v[1]);
    case "trie": return trie(v[1]);
    case "choices": return choices(v[1]);
    case "bits": return bits(v[1]);
  }
}

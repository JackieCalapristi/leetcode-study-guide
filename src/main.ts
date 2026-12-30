/* LeetCode Study Guide: coding interview study app. Hash router, progressive reveal, weakness scoring. */
import { LC } from "./data";
import type { Pattern, Problem } from "./types";
import { render as drawViz, type VizSpec } from "./viz";
/** Look up an element that the page is known to have. */
function $<T extends HTMLElement = HTMLElement>(sel: string): T {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`Missing element: ${sel}`);
  return el;
}
const esc = (s: unknown): string => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const DAY = 86400000;

const patById: Record<string, Pattern> = Object.fromEntries(LC.patterns.map((p) => [p.id, p]));
const probById: Record<string, Problem> = Object.fromEntries(LC.problems.map((p) => [p.id, p]));
const probsOf = (pid: string): Problem[] => LC.problems.filter((p) => p.pattern === pid).sort((a, b) => diffRank(a) - diffRank(b));
const DIFF_RANK = { Easy: 0, Medium: 1, Hard: 2 } as const;
const diffRank = (p: Problem): number => DIFF_RANK[p.diff];
const ordered = (): Problem[] => LC.patterns.flatMap((pt) => probsOf(pt.id));

/* ---------- State ---------- */
const KEY = "pattern-match:v1";
type RatingKey = "cold" | "hints" | "solution" | "stuck";
interface Rating { label: string; score: number; days: number; color: string; note: string }
interface Attempt { t: number; rating: RatingKey; depth: number }
interface QuizAnswer { t: number; ok: boolean }
interface Mock {
  id: string;
  start: number;
  /** Seconds */
  limit: number;
  depth: number;
  done?: boolean;
  solved?: boolean;
  /** Seconds */
  used?: number;
}
interface State {
  attempts: Record<string, Attempt[]>;
  /** How many layers are revealed, by problem id */
  reveal: Record<string, number>;
  quiz: Record<string, QuizAnswer[]>;
  mock: Mock | null;
}
const state: State = Object.assign({ attempts: {}, reveal: {}, quiz: {}, mock: null }, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

const RATINGS: Record<RatingKey, Rating> = {
  cold: { label: "Solved it cold", score: 1, days: 7, color: "mint", note: "No hints, working code" },
  hints: { label: "Needed hints", score: 0.6, days: 3, color: "yellow", note: "Got there with a nudge" },
  solution: { label: "Read the solution", score: 0.25, days: 1, color: "pink", note: "Understood it after reading" },
  stuck: { label: "Still lost", score: 0, days: 0, color: "orange", note: "Come back to it tomorrow" },
};
const STEPS = ["Hint 1", "Pattern", "Hint 2", "Approach", "Solution"];
let freshLayer = false;

const attemptsOf = (id: string): Attempt[] => state.attempts[id] || [];
const lastAttempt = (id: string): Attempt | undefined => attemptsOf(id).slice(-1)[0];
function mastery(id: string): number | null {
  const a = attemptsOf(id);
  if (!a.length) return null;
  const last = RATINGS[a[a.length - 1].rating].score;
  if (a.length === 1) return last;
  return 0.7 * last + 0.3 * RATINGS[a[a.length - 2].rating].score;
}
function dueAt(id: string): number | null {
  const a = attemptsOf(id);
  if (!a.length) return null;
  const last = a[a.length - 1];
  let days = RATINGS[last.rating].days;
  if (last.rating === "cold") { let streak = 0; for (let i = a.length - 1; i >= 0 && a[i].rating === "cold"; i--) streak++; days = 7 * 2 ** (streak - 1); }
  return last.t + days * DAY;
}
const isDue = (id: string): boolean => { const d = dueAt(id); return d !== null && d <= Date.now(); };
const dueList = (): Problem[] => LC.problems.filter((p) => isDue(p.id)).sort((a, b) => dueAt(a.id)! - dueAt(b.id)!);

function rate(id: string, rating: RatingKey): void {
  state.attempts[id] = [...attemptsOf(id), { t: Date.now(), rating, depth: state.reveal[id] || 0 }];
  delete state.reveal[id];
  save();
}

/* Pattern skill: execution from problem ratings (70%) + recognition from the quiz (30%). */
interface PatternStats {
  /** Average mastery over the problems you've rated */
  exec: number | null;
  /** Share of recent quiz answers that were right */
  recog: number | null;
  skill: number | null;
  coverage: number;
  attempted: number;
  total: number;
  cold: number;
}
function patternStats(pid: string): PatternStats {
  const ps = probsOf(pid);
  const ms = ps.map((p) => mastery(p.id)).filter((m): m is number => m !== null);
  const exec = ms.length ? ms.reduce((a, b) => a + b, 0) / ms.length : null;
  const q = ps.flatMap((p) => state.quiz[p.id] || []).slice(-6);
  const recog = q.length ? q.filter((x) => x.ok).length / q.length : null;
  let skill: number | null = null;
  if (exec !== null && recog !== null) skill = 0.7 * exec + 0.3 * recog;
  else if (exec !== null) skill = exec;
  else if (recog !== null) skill = recog * 0.5;   // recognizing it isn't solving it
  const coverage = ms.length / ps.length;
  const cold = ps.filter((p) => lastAttempt(p.id)?.rating === "cold").length;
  return { exec, recog, skill, coverage, attempted: ms.length, total: ps.length, cold };
}
function currentTier(): number {
  for (const t of LC.tiers) {
    const pats = LC.patterns.filter((p) => p.tier === t.n);
    const avg = pats.reduce((a, p) => a + (patternStats(p.id).skill ?? 0), 0) / pats.length;
    if (avg < 0.7) return t.n;
  }
  return 3;
}
interface Priority { p: Pattern; st: PatternStats; score: number; why: string }
function priorities(): Priority[] {
  const cur = currentTier();
  return LC.patterns.map((p) => {
    const st = patternStats(p.id);
    const tierFactor = p.tier < cur ? 1.25 : p.tier === cur ? 1 : 0.35;
    const gap = 1 - (st.skill ?? 0);
    const score = (p.freq / 3) * gap * tierFactor;
    let why: string;
    if (st.skill === null) why = p.tier <= cur ? "Not started, and it's in your current tier" : "Not started yet (later tier)";
    else if (st.skill < 0.4) why = "You're mostly reading solutions here";
    else if (st.skill < 0.7) why = "You can do these with hints: push to solving cold";
    else why = "Strong: keep it fresh with reviews";
    if (st.recog !== null && st.recog < 0.5) why = "You're missing this pattern in the quiz: practice spotting it";
    return { p, st, score, why };
  }).sort((a, b) => b.score - a.score);
}
interface NextUp { p: Problem; reason: string }
function nextUp(n = 5): NextUp[] {
  const out: NextUp[] = [];
  const push = (p: Problem, reason: string) => { if (out.length < n && !out.find((x) => x.p.id === p.id)) out.push({ p, reason }); };
  dueList().forEach((p) => push(p, "Due for review"));
  for (const { p: pat } of priorities()) {
    for (const pr of probsOf(pat.id)) {
      if (!lastAttempt(pr.id)) push(pr, `Next in ${pat.name}`);
    }
    if (out.length >= n) break;
  }
  return out;
}

/* ---------- Bits ---------- */
const STAR = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0Z"/></svg>`;
const eyebrow = (t: string): string => `<div class="eyebrow"><span class="star">${STAR}</span><span>${esc(t)}</span></div>`;
const spikes = `<svg class="spike up" viewBox="0 0 56 26" style="left:calc(25% - 28px)"><path d="M0 26 Q28 26 28 0 Q28 26 56 26Z"/></svg><svg class="spike down" viewBox="0 0 56 26" style="left:calc(75% - 28px)"><path d="M0 26 Q28 26 28 0 Q28 26 56 26Z"/></svg>`;
/** [number, label, subtitle] */
type Stat = [string | number, string, string?];
const stats = (items: Stat[]): string => `<div class="stats">${items.map(([n, l, s]) => `<div class="stat"><div class="n">${esc(n)}</div><div class="l">${esc(l)}</div>${s ? `<div class="s">${esc(s)}</div>` : ""}</div>`).join("")}${spikes}</div>`;
const sectionHead = (title: string, num?: string): string => `<div class="section-head">${num ? `<span class="num">${num}</span>` : ""}<h2>${esc(title)}</h2><div class="rule"></div></div>`;
const ticks = (items: string[], color = ""): string => `<ul class="ticks ${color}">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const diffChip = (d: string): string => `<span class="chip ${d === "Easy" ? "mint" : d === "Medium" ? "yellow" : "orange"}">${d}</span>`;
const statusChip = (id: string): string => { const r = lastAttempt(id)?.rating; if (!r) return `<span class="chip">Not tried</span>`; return `<span class="chip ${RATINGS[r].color}">${RATINGS[r].label}</span>`; };
const pct = (x: number | null): string => (x === null ? "—" : Math.round(x * 100) + "%");
const skillWord = (s: number | null): string => (s === null ? "Not started" : s < 0.4 ? "Weak" : s < 0.7 ? "Shaky" : "Strong");
const bar = (x: number | null, color = "var(--orange)"): string => `<div class="skillbar"><i style="width:${x === null ? 0 : Math.max(3, x * 100)}%;background:${color}"></i></div>`;
const viz = (v: VizSpec): string => drawViz(v);
const vizCard = (title: string, v: VizSpec, extra = ""): string => `<div class="diagram"><div class="diagram-bar"><span>${esc(title)}</span>${extra}</div><div class="custom">${viz(v)}</div></div>`;

function highlight(code: string): string {
  const re = /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(\d+)\b|\b(def|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|class|import|from|as|lambda|nonlocal|break|continue|yield|with|try|except|pass)\b/g;
  let out = "", last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "n" : "k";
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}
const codeBlock = (code: string): string => `<pre class="code"><code>${highlight(code)}</code><button class="copy" data-copy>Copy</button></pre>`;

/* ---------- Nav ---------- */
const ic = (d: string): string => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS: Record<string, string> = {
  home: ic('<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>'),
  skills: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  path: ic('<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7.5"/>'),
  list: ic('<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
  quiz: ic('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>'),
  mock: ic('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>'),
  review: ic('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  frame: ic('<rect x="4" y="3" width="16" height="18"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  signal: ic('<path d="M2 12h4l3-8 6 16 3-8h4"/>'),
  bigo: ic('<path d="M3 20c4 0 6-16 18-16"/><path d="M3 20h18"/>'),
  py: ic('<path d="M8 6 2 12l6 6M16 6l6 6-6 6"/>'),
  resources: ic('<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M4 16a4 4 0 0 1 4-4h12"/>'),
};
function navHtml(active: string): string {
  const link = (href: string, key: string, label: string, icon: string, count?: number) => `<a href="${href}" class="${active === key ? "active" : ""}">${ICONS[icon]}<span>${label}</span>${count !== undefined ? `<span class="count">${count}</span>` : ""}</a>`;
  const due = dueList().length;
  return `
    <div class="nav-label">Study</div>
    ${link("#/", "home", "Home", "home")}
    ${link("#/skills", "skills", "Skill map", "skills")}
    ${link("#/patterns", "patterns", "Pattern path", "path", LC.patterns.length)}
    ${link("#/problems", "problems", "Problems", "list", LC.problems.length)}
    <div class="nav-label">Practice</div>
    ${link("#/quiz", "quiz", "Spot the pattern", "quiz")}
    ${link("#/mock", "mock", "Mock screen", "mock")}
    ${link("#/review", "review", "Review queue", "review", due || undefined)}
    <div class="nav-label">Cheat sheets</div>
    ${link("#/framework", "framework", "Screen framework", "frame")}
    ${link("#/signals", "signals", "Pattern signals", "signal")}
    ${link("#/bigo", "bigo", "Big-O", "bigo")}
    ${link("#/python", "python", "Python toolkit", "py")}
    <div class="nav-label">More</div>
    ${link("#/resources", "resources", "Resources", "resources")}`;
}
function meHtml(): string {
  const cold = LC.problems.filter((p) => lastAttempt(p.id)?.rating === "cold").length;
  return `<div class="avatar">J</div><div class="who"><b>${cold} of ${LC.problems.length} solved cold</b><span class="muted">saved in this browser</span><div class="meter"><i style="width:${(cold / LC.problems.length) * 100}%"></i></div></div>`;
}

/* ---------- Hero art ---------- */
function heroArt(): string {
  const sq = (x: number, y: number, f = "#fff") => `<rect x="${x}" y="${y}" width="80" height="80" fill="${f}" stroke="#0a0a0a" stroke-width="1.5"/>`;
  const star = (x: number, y: number, s: number) => `<path transform="translate(${x - s / 2},${y - s / 2}) scale(${s / 100})" d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0Z" fill="#0a0a0a"/>`;
  const cells = [2, 7, 1, 8, 2, 8];
  return `<svg viewBox="0 0 640 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Array with two pointers illustration">
    <defs><path id="rp" d="M520 130 m-62 0 a62 62 0 1 1 124 0 a62 62 0 1 1 -124 0"/></defs>
    ${[[120, 180], [200, 180], [280, 180], [360, 180], [440, 180], [40, 260], [520, 260], [40, 340], [520, 340], [200, 420], [280, 420], [520, 420]].map(([x, y]) => sq(x, y)).join("")}
    <circle cx="520" cy="130" r="80" fill="#fff" stroke="#0a0a0a" stroke-width="1.5"/>
    <text font-family="IBM Plex Mono,monospace" font-size="12.5" letter-spacing="3.2"><textPath href="#rp">SPOT · PLAN · CODE · TEST · </textPath></text>
    ${star(520, 130, 70)}
    <rect x="92" y="252" width="472" height="150" rx="75" fill="#0a0a0a" transform="translate(10,14)"/>
    <rect x="92" y="252" width="472" height="150" rx="75" fill="#f6d5f0" stroke="#0a0a0a" stroke-width="2"/>
    ${cells.map((v, i) => `<rect x="${150 + i * 60}" y="${298}" width="56" height="56" fill="${i === 1 || i === 3 ? "#ff6a00" : "#fff"}" stroke="#0a0a0a" stroke-width="2"/><text x="${178 + i * 60}" y="${334}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="22" font-weight="600" fill="${i === 1 || i === 3 ? "#fff" : "#0a0a0a"}">${v}</text>`).join("")}
    <g font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">
      <rect x="222" y="236" width="32" height="22" fill="#0a0a0a"/><text x="238" y="252" text-anchor="middle" fill="#fff">L</text>
      <rect x="342" y="236" width="32" height="22" fill="#0a0a0a"/><text x="358" y="252" text-anchor="middle" fill="#fff">R</text>
    </g>
    <path d="M238 260 v34 M358 260 v34" stroke="#0a0a0a" stroke-width="2.5"/>
    ${star(600, 470, 80)}${star(240, 510, 80)}
  </svg>`;
}

/* ---------- Views ---------- */
type Views = {
  [name in "home" | "skills" | "patterns" | "quiz" | "mock" | "review" | "framework" | "signals" | "bigo" | "python" | "resources" | "notFound"]: () => string;
} & {
  pattern: (id: string) => string;
  problem: (id: string) => string;
  problems: (params: URLSearchParams) => string;
  search: (q: string) => string;
};
const views = {} as Views;

views.home = () => {
  const tried = LC.problems.filter((p) => lastAttempt(p.id)).length;
  const cold = LC.problems.filter((p) => lastAttempt(p.id)?.rating === "cold").length;
  const strong = LC.patterns.filter((p) => (patternStats(p.id).skill ?? 0) >= 0.7).length;
  const pri = priorities().slice(0, 3);
  const next = nextUp(5);
  const fresh = tried === 0 && !Object.keys(state.quiz).length;
  return `
    <section class="hero">
      <div>
        ${eyebrow("Coding interview study guide")}
        <h1>SPOT IT.<br>SOLVE IT.</h1>
        <p class="lede">${LC.problems.length} classic interview problems grouped into ${LC.patterns.length} patterns. Each one reveals hints a step at a time, so you only see what you need. Rate how it went, and the app works out which patterns to practice next.</p>
        <div class="cta">${fresh ? `<a class="btn" href="#/quiz">Take the 5-minute diagnostic</a><a class="btn ghost" href="#/patterns">Start at tier 1</a>` : `<a class="btn" href="#/p/${next[0]?.p.id || "two-sum"}">Continue: ${esc(next[0]?.p.name || "Two Sum")}</a><a class="btn ghost" href="#/skills">See my skill map</a>`}</div>
      </div>
      <div class="art">${heroArt()}</div>
    </section>
    ${stats([[cold, "Solved cold", `${tried} attempted`], [strong, "Strong patterns", `of ${LC.patterns.length}`], [dueList().length, "Due for review", "spaced repetition"], ["Tier " + currentTier(), "You're working on", LC.tiers[currentTier() - 1].name]])}
    ${sectionHead("Work on these next")}
    <div class="grid three">${pri.map(({ p, st, why }, i) => `<a class="concept" href="#/patterns/${p.id}"><div class="body"><div class="meta" style="margin:0 0 10px"><span class="chip ${i === 0 ? "orange" : "pink"}">#${i + 1} priority</span><span class="mono muted" style="font-size:11px">TIER ${p.tier}</span></div><h3>${esc(p.name)}</h3>${bar(st.skill)}<p style="margin-top:10px"><b>${skillWord(st.skill)}.</b> ${esc(why)}.</p></div></a>`).join("")}</div>
    <div class="page-head" style="margin-top:50px"><h2 style="margin:0">Your next ${next.length}</h2><a class="btn small" href="#/problems">All problems</a></div>
    <table class="table" style="margin-top:22px"><thead><tr><th class="num">#</th><th>Problem</th><th class="hide-sm">Difficulty</th><th>Why this one</th></tr></thead><tbody>
      ${next.map(({ p, reason }, i) => `<tr data-href="#/p/${p.id}"><td class="num">${String(i + 1).padStart(2, "0")}</td><td><a class="t" href="#/p/${p.id}" style="text-decoration:none">${esc(p.name)}</a></td><td class="hide-sm">${diffChip(p.diff)}</td><td class="muted" style="font-size:14px">${esc(reason)}</td></tr>`).join("")}
    </tbody></table>
    ${sectionHead("How studying works here")}
    <div class="grid three">
      <div class="card"><h3>1 · Try it cold</h3><p style="margin:0;font-size:15px">Open a problem and attempt it on LeetCode or paper first. The pattern is hidden on purpose: spotting it is half the interview.</p></div>
      <div class="card"><h3>2 · Reveal only what you need</h3><p style="margin:0;font-size:15px">Stuck? Reveal one layer at a time: a nudge, the pattern's name, the key insight, the approach, and only then the code.</p></div>
      <div class="card"><h3>3 · Rate it honestly</h3><p style="margin:0;font-size:15px">Your rating feeds the skill map, picks your next problems, and schedules reviews: soon if you struggled, weeks out if you nailed it.</p></div>
    </div>`;
};

views.skills = () => {
  const pri = priorities();
  const rank: Record<string, number> = Object.fromEntries(pri.map((x, i) => [x.p.id, i + 1]));
  return `
    ${eyebrow("What to work on most")}
    <div class="page-head"><h1>Skill Map</h1></div>
    <p class="lede">Skill is 70% how you rated your solves and 30% how often you spot the pattern in the quiz. Priority weighs that gap by how often the pattern shows up in interviews, and favors the earliest tier you haven't finished.</p>
    ${LC.tiers.map((t) => `${sectionHead(`Tier ${t.n}: ${t.name}`)}<p class="muted" style="margin-top:-6px">${esc(t.blurb)}</p>
      <table class="table skilltable"><thead><tr><th>Pattern</th><th>Skill</th><th class="hide-sm">Solving</th><th class="hide-sm">Spotting</th><th class="hide-sm">Covered</th><th>Priority</th></tr></thead><tbody>
      ${LC.patterns.filter((p) => p.tier === t.n).map((p) => { const st = patternStats(p.id); const r = rank[p.id];
        return `<tr data-href="#/patterns/${p.id}"><td><a class="t" href="#/patterns/${p.id}" style="text-decoration:none">${esc(p.name)}</a><span class="aka">${"●".repeat(p.freq)}${"○".repeat(3 - p.freq)} interview frequency</span></td>
        <td style="min-width:150px">${bar(st.skill)}<span class="mono" style="font-size:12px">${skillWord(st.skill)} · ${pct(st.skill)}</span></td>
        <td class="hide-sm mono" style="font-size:13px">${pct(st.exec)}</td><td class="hide-sm mono" style="font-size:13px">${pct(st.recog)}</td>
        <td class="hide-sm mono" style="font-size:13px">${st.attempted}/${st.total}</td>
        <td><span class="chip ${r <= 3 ? "orange" : r <= 6 ? "pink" : ""}">#${r}</span></td></tr>`; }).join("")}
      </tbody></table>`).join("")}
    <div style="display:flex;gap:16px;margin-top:30px;flex-wrap:wrap"><a class="btn" href="#/quiz">Improve spotting: take the quiz</a><button class="btn ghost small" data-reset>Reset all progress</button></div>`;
};

views.patterns = () => `
  ${eyebrow("Learn in this order")}
  <div class="page-head"><h1>Pattern Path</h1></div>
  <p class="lede">Three tiers, easiest wins first. Each pattern has a picture of how it moves, the signals that give it away, a code template, and a ladder of problems from easy to hard.</p>
  ${LC.tiers.map((t) => `${sectionHead(`Tier ${t.n}: ${t.name}`, String(t.n).padStart(2, "0"))}<p class="muted" style="margin-top:-6px">${esc(t.blurb)}</p>
    <div class="grid auto">${LC.patterns.filter((p) => p.tier === t.n).map((p) => { const st = patternStats(p.id);
      return `<a class="concept" href="#/patterns/${p.id}"><div class="pic">${viz(p.viz)}</div><div class="body"><h3>${esc(p.name)}</h3><p>${esc(p.one)}</p>${bar(st.skill)}<div class="meta"><span class="mono muted" style="font-size:11px">${st.cold}/${st.total} SOLVED COLD</span><span class="chip ${st.skill === null ? "" : st.skill >= 0.7 ? "mint" : st.skill >= 0.4 ? "yellow" : "pink"}">${skillWord(st.skill)}</span></div></div></a>`; }).join("")}</div>`).join("")}`;

views.pattern = (id) => {
  const p = patById[id];
  if (!p) return views.notFound();
  const st = patternStats(id);
  const siblings = LC.patterns.filter((x) => x.tier === p.tier);
  const all = LC.patterns, i = all.indexOf(p);
  return `
    ${eyebrow(`Tier ${p.tier} · ${LC.tiers[p.tier - 1].name}`)}
    <div class="page-head"><h1>${esc(p.name)}</h1><a class="btn" href="#/p/${(probsOf(id).find((x) => lastAttempt(x.id)?.rating !== "cold") || probsOf(id)[0]).id}">Practice the next one</a></div>
    <div class="tabs">${siblings.map((s) => `<a href="#/patterns/${s.id}" class="${s.id === id ? "active" : ""}">${esc(s.name)}</a>`).join("")}</div>
    <div class="tldr"><b>IN ONE LINE</b>${esc(p.one)}</div>
    <div style="margin-top:30px">${vizCard("How it moves", p.viz)}</div>
    <div class="grid two" style="margin-top:22px">
      <div class="card"><h3>Signals in the prompt</h3>${ticks(p.signals, "yellow")}</div>
      <div class="card"><h3>How it works</h3>${ticks(p.how)}</div>
    </div>
    ${sectionHead("Template", "01")}
    <div class="grid two"><div>${codeBlock(p.template)}</div><div class="grid" style="gap:22px;align-content:start"><div class="card"><h3>Complexity</h3><p style="margin:0" class="mono">${esc(p.complexity)}</p></div><div class="card"><h3>Classic mistakes</h3>${ticks(p.pitfalls, "pink")}</div></div></div>
    ${sectionHead("Problem ladder", "02")}
    ${stats([[pct(st.skill), "Skill", skillWord(st.skill)], [`${st.cold}/${st.total}`, "Solved cold", ""], [pct(st.recog), "Spotting", "from the quiz"], ["●".repeat(p.freq) + "○".repeat(3 - p.freq), "In interviews", ["", "occasional", "common", "very common"][p.freq]]])}
    <div style="margin-top:22px">${problemTable(probsOf(id), false)}</div>
    ${pager(all[i - 1] && ["#/patterns/" + all[i - 1].id, all[i - 1].name], all[i + 1] && ["#/patterns/" + all[i + 1].id, all[i + 1].name])}`;
};

function problemTable(list: Problem[], showPattern: boolean): string {
  return `<table class="table"><thead><tr><th class="num">#</th><th>Problem</th>${showPattern ? `<th class="hide-sm">Pattern</th>` : ""}<th class="hide-sm">Difficulty</th><th>Status</th></tr></thead><tbody>
    ${list.map((p, i) => `<tr data-href="#/p/${p.id}"><td class="num">${String(i + 1).padStart(2, "0")}</td><td><a class="t" href="#/p/${p.id}" style="text-decoration:none">${esc(p.name)}</a>${isDue(p.id) ? ` <span class="chip yellow" style="font-size:11px">due</span>` : ""}</td>${showPattern ? `<td class="hide-sm muted" style="font-size:14px">${esc(patById[p.pattern].name)}</td>` : ""}<td class="hide-sm">${diffChip(p.diff)}</td><td>${statusChip(p.id)}</td></tr>`).join("")}
  </tbody></table>`;
}

views.problems = (params) => {
  const show = params.get("show") === "1";
  const diff = params.get("d");
  const status = params.get("s");
  let list = ordered();
  if (diff) list = list.filter((p) => p.diff === diff);
  if (status === "todo") list = list.filter((p) => !lastAttempt(p.id));
  if (status === "weak") list = list.filter((p) => { const r = lastAttempt(p.id)?.rating; return r && r !== "cold"; });
  if (status === "cold") list = list.filter((p) => lastAttempt(p.id)?.rating === "cold");
  const q = (k: string, v: string | null) => { const n = new URLSearchParams(params); if (v === null || n.get(k) === v) n.delete(k); else n.set(k, v); const s = n.toString(); return "#/problems" + (s ? "?" + s : ""); };
  if (!show) list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  return `
    ${eyebrow("Blind 75-style list")}
    <div class="page-head"><h1>Problems</h1><a class="btn ${show ? "" : "ghost"} small" href="${q("show", "1")}">${show ? "Hide patterns" : "Show patterns"}</a></div>
    <p class="lede">Patterns are hidden by default and the list is alphabetical, so you have to spot the pattern yourself, just like in an interview. Show them to study by pattern instead.</p>
    <div class="tabs">${["Easy", "Medium", "Hard"].map((d) => `<a href="${q("d", d)}" class="${diff === d ? "active" : ""}">${d}</a>`).join("")}
      <a href="${q("s", "todo")}" class="${status === "todo" ? "active" : ""}">Not tried</a><a href="${q("s", "weak")}" class="${status === "weak" ? "active" : ""}">Needs work</a><a href="${q("s", "cold")}" class="${status === "cold" ? "active" : ""}">Solved cold</a></div>
    <div style="margin-top:26px">${list.length ? problemTable(list, show) : `<div class="empty">Nothing here yet.</div>`}</div>`;
};

views.problem = (id) => {
  const p = probById[id];
  if (!p) return views.notFound();
  const pat = patById[p.pattern];
  const depth = state.reveal[id] || 0;
  const known = depth >= 2 || !!lastAttempt(id);
  const hist = attemptsOf(id);
  const suggested: RatingKey = depth === 0 ? "cold" : depth <= 3 ? "hints" : "solution";
  const layers = [
    () => `<div class="dive"><h3>Hint 1</h3><p>${esc(p.hints[0])}</p></div>`,
    () => `<div class="dive" style="background:var(--pink)"><h3>The pattern: ${esc(pat.name)}</h3><p>${esc(pat.one)} <a href="#/patterns/${pat.id}">Pattern page →</a></p></div><div style="margin-top:16px">${vizCard(pat.name, pat.viz)}</div>`,
    () => `<div class="dive"><h3>Hint 2: the key insight</h3><p>${esc(p.hints[1])}</p></div>`,
    () => `<div class="card"><h3>Approach</h3><ol class="steps">${p.approach.map((s) => `<li><span>${esc(s)}</span></li>`).join("")}</ol></div>`,
    () => `<div class="grid two" style="align-items:start"><div>${codeBlock(p.code)}</div><div class="grid" style="gap:22px"><div class="card"><h3>Complexity</h3><p class="mono" style="margin:0">Time ${esc(p.time)} · Space ${esc(p.space)}</p></div>${p.traps.length ? `<div class="card"><h3>Watch out</h3>${ticks(p.traps, "pink")}</div>` : ""}</div></div>`,
  ];
  return `
    ${eyebrow(known ? pat.name : "Pattern hidden until you reveal it")}
    <div class="page-head">
      <div><h1>${esc(p.name)}</h1><p style="margin:12px 0 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap">${diffChip(p.diff)} ${statusChip(id)} ${isDue(id) ? '<span class="chip yellow">Due for review</span>' : ""}</p></div>
      <a class="btn ghost" href="https://leetcode.com/problems/${esc(id)}/" target="_blank" rel="noopener">Solve on LeetCode ↗</a>
    </div>
    <div class="tldr"><b>THE PROBLEM</b>${esc(p.prompt)}<div class="mono" style="font-size:14px;margin-top:10px">${esc(p.ex)}</div></div>
    ${sectionHead("Reveal only what you need", "01")}
    <div class="reveal-track">${STEPS.map((s, i) => `<div class="rstep ${i < depth ? "on" : ""}"><span>${i + 1}</span>${esc(s)}</div>`).join("")}</div>
    <div class="layers">${layers.slice(0, depth).map((f, i) => `<div class="layer${freshLayer && i === depth - 1 ? " fresh" : ""}">${f()}</div>`).join("")}</div>
    <div class="reveal-actions">
      ${depth < STEPS.length ? `<button class="btn" data-reveal="${id}">Reveal ${STEPS[depth]}</button>` : `<span class="mono muted">Everything is revealed.</span>`}
      ${depth > 0 ? `<button class="btn ghost small" data-hide="${id}">Hide all and retry</button>` : `<span class="muted" style="font-size:14px">Try it for 15–20 minutes before revealing anything.</span>`}
    </div>
    ${sectionHead("How did it go?", "02")}
    <div class="ratings">${(Object.entries(RATINGS) as [RatingKey, Rating][]).map(([k, r]) => `<button class="rating ${k === suggested ? "suggested" : ""}" data-rate="${id}:${k}"><span class="chip ${r.color}">${r.label}</span><span>${esc(r.note)}</span><span class="mono muted" style="font-size:11px">${r.days ? `review in ${k === "cold" ? "1+ week" : r.days + " day" + (r.days > 1 ? "s" : "")}` : "review tomorrow"}</span></button>`).join("")}</div>
    <p class="muted" style="font-size:13px;margin-top:10px">Suggested from how far you revealed: <b>${RATINGS[suggested].label}</b>. Pick whatever is true.</p>
    ${hist.length ? `<div class="card" style="margin-top:22px"><h3>History</h3>${hist.slice().reverse().map((a) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px dashed #ccc;font-size:14px"><span>${new Date(a.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span><span class="chip ${RATINGS[a.rating].color}">${RATINGS[a.rating].label}</span><span class="muted">${a.depth ? `revealed ${a.depth}/5` : "no reveals"}</span></div>`).join("")}<p class="muted" style="font-size:13px;margin:10px 0 0">Next review: ${new Date(dueAt(id)!).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</p></div>` : ""}
    ${(() => { const nx = nextUp(6).find((x) => x.p.id !== id); return nx ? `<div style="display:flex;justify-content:flex-end;margin-top:40px"><a class="btn small" href="#/p/${nx.p.id}">Next up: ${esc(nx.p.name)} →</a></div>` : ""; })()}`;
};

/* ---------- Quiz ---------- */
interface QuizItem { p: Problem; options: Pattern[]; picked: string | null }
let quiz: { items: QuizItem[]; i: number } | null = null;
function newQuiz(n = 12): void {
  const pri = priorities().map((x) => x.p.id);
  const byPat = LC.patterns.map((p) => probsOf(p.id).sort(() => Math.random() - 0.5));
  const pool: Problem[] = [];
  for (let round = 0; pool.length < n && round < 6; round++) for (const ps of byPat) if (ps[round] && pool.length < n) pool.push(ps[round]);
  pool.sort((a, b) => pri.indexOf(a.pattern) - pri.indexOf(b.pattern) + (Math.random() - 0.5) * 6);
  const items = pool.map((p) => {
    const same = patById[p.pattern];
    const others = LC.patterns.filter((x) => x.id !== p.pattern).sort((a, b) => (Math.abs(a.tier - same.tier) - Math.abs(b.tier - same.tier)) + (Math.random() - 0.5) * 2).slice(0, 3);
    return { p, options: [same, ...others].sort(() => Math.random() - 0.5), picked: null };
  });
  quiz = { items, i: 0 };
}
views.quiz = () => {
  if (!quiz) return `
    ${eyebrow("Pattern recognition")}
    <div class="page-head"><h1>Spot the Pattern</h1></div>
    <p class="lede">Half of a coding screen is recognizing which tool fits. You'll see 12 problem prompts with no titles. Pick the pattern you'd reach for. It takes about five minutes, and your answers feed the skill map.</p>
    <div class="grid three" style="margin-top:30px">
      <div class="card"><h3>12 prompts</h3><p style="margin:0;font-size:15px">Spread across every pattern, weighted toward the ones you're weakest at.</p></div>
      <div class="card"><h3>Instant feedback</h3><p style="margin:0;font-size:15px">After each answer you'll see the giveaway signal you should have noticed.</p></div>
      <div class="card"><h3>Feeds your plan</h3><p style="margin:0;font-size:15px">Patterns you miss move up your priority list.</p></div>
    </div>
    <div style="margin-top:30px"><button class="btn" data-quiz-start>Start the quiz</button></div>`;
  const { items, i } = quiz;
  if (i >= items.length) {
    const right = items.filter((x) => x.picked === x.p.pattern).length;
    const missed = [...new Set(items.filter((x) => x.picked !== x.p.pattern).map((x) => x.p.pattern))];
    return `
      ${eyebrow("Results")}
      <div class="page-head"><h1>${right} / ${items.length} spotted</h1></div>
      <p class="lede">${right === items.length ? "Perfect recognition. Now make sure you can execute: try the mock screen." : "The patterns you missed have moved up your priority list. Study their signals, then try a problem from each."}</p>
      ${missed.length ? `${sectionHead("Study these signals")}<div class="grid auto">${missed.map((id) => { const p = patById[id]; return `<a class="concept" href="#/patterns/${id}"><div class="body"><h3>${esc(p.name)}</h3>${ticks(p.signals.slice(0, 3), "yellow")}</div></a>`; }).join("")}</div>` : ""}
      ${sectionHead("Every answer")}
      <table class="table"><thead><tr><th>Prompt</th><th>Answer</th><th>You said</th></tr></thead><tbody>${items.map((x) => `<tr data-href="#/p/${x.p.id}"><td style="font-size:14px">${esc(x.p.prompt)}</td><td><b>${esc(patById[x.p.pattern].name)}</b></td><td>${x.picked === x.p.pattern ? '<span class="chip mint">✓</span>' : `<span class="chip pink">${esc(patById[x.picked ?? ""]?.name ?? "Skipped")}</span>`}</td></tr>`).join("")}</tbody></table>
      <div style="display:flex;gap:16px;margin-top:30px;flex-wrap:wrap"><button class="btn" data-quiz-start>Another round</button><a class="btn ghost" href="#/skills">See skill map</a></div>`;
  }
  const it = items[i];
  const answered = it.picked !== null;
  const correct = answered && it.picked === it.p.pattern;
  return `
    ${eyebrow(`Question ${i + 1} of ${items.length}`)}
    <div class="quizbar"><i style="width:${(i / items.length) * 100}%"></i></div>
    <div class="tldr" style="font-size:20px"><b>WHICH PATTERN?</b>${esc(it.p.prompt)}<div class="mono" style="font-size:14px;margin-top:10px">${esc(it.p.ex)}</div></div>
    <div class="options">${it.options.map((o) => `<button class="option ${answered ? (o.id === it.p.pattern ? "right" : o.id === it.picked ? "wrong" : "dim") : ""}" data-pick="${o.id}" ${answered ? "disabled" : ""}>${esc(o.name)}</button>`).join("")}</div>
    ${answered ? `<div class="dive" style="margin-top:22px;background:${correct ? "#e9fff8" : "var(--pink)"}"><h3>${correct ? "Yes!" : `It's ${esc(patById[it.p.pattern].name)}`} <span class="muted" style="font-family:var(--body);font-size:14px">(${esc(it.p.name)})</span></h3><p>${esc(it.p.hints[0])} ${esc(it.p.hints[1])}</p></div>
      <div style="margin-top:22px"><button class="btn" data-quiz-next>${i + 1 < items.length ? "Next question" : "See results"}</button></div>` : ""}`;
};

/* ---------- Mock screen ---------- */
views.mock = () => {
  const m = state.mock;
  if (!m) return `
    ${eyebrow("Timed, pattern hidden")}
    <div class="page-head"><h1>Mock Screen</h1></div>
    <p class="lede">The app picks a problem from your weakest patterns and starts a 35-minute clock. The title and pattern stay hidden, just like a real screen. Talk out loud, code it on LeetCode or paper, and reveal hints only if you have to. Each hint costs you on the scorecard.</p>
    <div class="grid three" style="margin-top:30px">${LC.framework.steps.slice(0, 3).map((s) => `<div class="card"><span class="mono muted" style="font-size:12px">${s.min} MIN</span><h3 style="margin-top:6px">${esc(s.name)}</h3><p style="margin:0;font-size:15px">${esc(s.body)}</p></div>`).join("")}</div>
    <div style="margin-top:30px;display:flex;gap:16px;flex-wrap:wrap"><button class="btn" data-mock-start>Start a mock screen</button><button class="btn ghost" data-mock-start="any">Any random problem</button></div>`;
  const p = probById[m.id], pat = patById[p.pattern];
  const elapsed = Math.floor((Date.now() - m.start) / 1000), left = Math.max(0, m.limit - elapsed);
  const layers = [
    `<div class="dive"><h3>Hint 1</h3><p>${esc(p.hints[0])}</p></div>`,
    `<div class="dive" style="background:var(--pink)"><h3>Pattern: ${esc(pat.name)}</h3><p>${esc(pat.one)}</p></div>`,
    `<div class="dive"><h3>Hint 2</h3><p>${esc(p.hints[1])}</p></div>`,
    `<div class="card"><h3>Approach</h3><ol class="steps">${p.approach.map((s) => `<li><span>${esc(s)}</span></li>`).join("")}</ol></div>`,
    `${codeBlock(p.code)}`,
  ];
  if (m.done) {
    const rating = mockRating(m);
    return `${eyebrow("Scorecard")}<div class="page-head"><h1>${esc(p.name)}</h1></div>
      ${stats([[fmt(Math.min(m.used ?? 0, m.limit)), "Time used", (m.used ?? 0) > m.limit ? "over time" : "within time"], [m.depth + "/5", "Layers revealed", m.depth ? "each one costs" : "none, nice"], [m.solved ? "Yes" : "No", "Working solution", ""], [{ cold: "Cold", hints: "Hints", solution: "Read", stuck: "Lost" }[rating], "Recorded as", RATINGS[rating].label]])}
      <div class="dive" style="margin-top:26px"><h3>The pattern was ${esc(pat.name)}</h3><p>Signals to notice next time: ${esc(pat.signals.slice(0, 2).join("; "))}.</p></div>
      <div style="margin-top:22px">${codeBlock(p.code)}</div>
      <div style="display:flex;gap:16px;margin-top:30px;flex-wrap:wrap"><button class="btn" data-mock-start>Another mock</button><a class="btn ghost" href="#/p/${p.id}">Open the full problem page</a></div>`;
  }
  return `
    ${eyebrow("Mock screen in progress")}
    <div class="page-head"><h1>Problem ${"#" + (LC.problems.indexOf(p) + 1)}</h1><div class="timer ${left < 300 ? "low" : ""}" id="timer">${fmt(left)}</div></div>
    <div class="tldr" style="font-size:20px"><b>THE PROBLEM</b>${esc(p.prompt)}<div class="mono" style="font-size:14px;margin-top:10px">${esc(p.ex)}</div></div>
    <p class="muted" style="font-size:14px">Solve it in your editor or on <a href="https://leetcode.com/problems/${esc(p.id)}/" target="_blank" rel="noopener">LeetCode ↗</a> (the title will give it away, so only open it once you've picked an approach).</p>
    <div class="layers">${layers.slice(0, m.depth).map((l, i) => `<div class="layer${freshLayer && i === m.depth - 1 ? " fresh" : ""}">${l}</div>`).join("")}</div>
    <div class="reveal-actions">${m.depth < 5 ? `<button class="btn ghost" data-mock-reveal>Reveal ${STEPS[m.depth]} (costs you)</button>` : ""}</div>
    ${sectionHead("Finish")}
    <div style="display:flex;gap:16px;flex-wrap:wrap"><button class="btn done" data-mock-finish="1">I have a working solution</button><button class="btn ghost" data-mock-finish="0">I'm out of ideas</button><button class="btn ghost small" data-mock-quit>Abandon</button></div>`;
};
/** How a finished mock goes into the review schedule. */
const mockRating = (m: Mock): RatingKey => (m.depth === 0 && m.solved ? "cold" : m.solved ? "hints" : m.depth >= 4 ? "solution" : "stuck");
const fmt = (s: number): string => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

views.review = () => {
  const due = dueList();
  const upcoming = LC.problems.filter((p) => dueAt(p.id) && !isDue(p.id)).sort((a, b) => dueAt(a.id)! - dueAt(b.id)!).slice(0, 8);
  return `
    ${eyebrow("Spaced repetition")}
    <div class="page-head"><h1>Review Queue</h1></div>
    <p class="lede">Problems come back on a schedule: tomorrow if you were lost, in 3 days with hints, a week if you solved it cold. Each cold solve in a row doubles the gap.</p>
    ${sectionHead(`Due now · ${due.length}`)}
    ${due.length ? problemTable(due, false) : `<div class="empty">Nothing due. ${Object.keys(state.attempts).length ? "Come back tomorrow, or start something new." : "Rate a few problems and they'll show up here."} <a href="#/">Go to your next problem →</a></div>`}
    ${upcoming.length ? `${sectionHead("Coming up")}<table class="table"><thead><tr><th>Problem</th><th>Last result</th><th>Due</th></tr></thead><tbody>${upcoming.map((p) => `<tr data-href="#/p/${p.id}"><td class="t">${esc(p.name)}</td><td>${statusChip(p.id)}</td><td class="mono" style="font-size:13px">${new Date(dueAt(p.id)!).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</td></tr>`).join("")}</tbody></table>` : ""}`;
};

views.framework = () => {
  const F = LC.framework;
  return `
    ${eyebrow("45 minutes, every time")}
    <div class="page-head"><h1>The Screen Framework</h1></div>
    <p class="lede">Interviewers grade the process, not just the answer. Talk the whole time, plan before you code, and test before they ask.</p>
    ${sectionHead("Pacing", "01")}
    <div class="timeline">${F.steps.map((s) => `<div style="flex:${s.flex}"><span class="min">${s.min} min</span><b>${esc(s.name)}</b><p>${esc(s.body)}</p></div>`).join("")}</div>
    <div class="grid two" style="margin-top:22px">
      <div class="card"><h3>Say this out loud</h3>${ticks(F.talk, "yellow")}</div>
      <div class="card"><h3>Edge cases to test</h3>${ticks(F.edges, "pink")}</div>
    </div>
    ${sectionHead("What they're scoring", "02")}
    <div class="grid two">${F.grading.map(([a, b]) => `<div class="vs" style="grid-template-columns:200px 1fr"><div class="mid" style="border-left:0">${esc(a)}</div><div>${esc(b)}</div></div>`).join("")}</div>`;
};

views.signals = () => `
  ${eyebrow("Keyword → tool")}
  <div class="page-head"><h1>Pattern Signals</h1></div>
  <p class="lede">The phrases in a prompt that should make a pattern light up. Read the left column and try to name the pattern before you look right.</p>
  <table class="table" style="margin-top:30px"><thead><tr><th>If the prompt says…</th><th>Reach for</th></tr></thead><tbody>
    ${LC.patterns.flatMap((p) => p.signals.map((s) => [s, p] as const)).map(([s, p]) => `<tr data-href="#/patterns/${p.id}"><td>${esc(s)}</td><td><b>${esc(p.name)}</b></td></tr>`).join("")}
  </tbody></table>`;

views.bigo = () => `
  ${eyebrow("Know it cold")}
  <div class="page-head"><h1>Big-O Cheat Sheet</h1></div>
  <p class="lede">Use the input size to guess the target complexity before you design. If n is 10⁵, O(n²) is too slow, so look for O(n log n) or better.</p>
  ${sectionHead("Complexity vs input size", "01")}
  <table class="table"><thead><tr><th>Complexity</th><th>Typical source</th><th>OK when</th></tr></thead><tbody>${LC.bigO.ladder.map(([a, b, c]) => `<tr style="cursor:default"><td class="t mono">${esc(a)}</td><td>${esc(b)}</td><td class="mono" style="font-size:13px">${esc(c)}</td></tr>`).join("")}</tbody></table>
  ${sectionHead("Data structure operations", "02")}
  <table class="table"><thead><tr><th>Structure</th><th>Access</th><th>Search</th><th class="hide-sm">Insert</th><th class="hide-sm">Delete</th></tr></thead><tbody>${LC.bigO.ops.map((r) => `<tr style="cursor:default"><td class="t">${esc(r[0])}</td>${r.slice(1).map((c, i) => `<td class="mono ${i > 1 ? "hide-sm" : ""}" style="font-size:13px">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

views.python = () => `
  ${eyebrow("Write less, say more")}
  <div class="page-head"><h1>Python Toolkit</h1></div>
  <p class="lede">The standard library pieces that turn 20 lines into 3. Knowing these well buys you time to talk.</p>
  <div class="grid two" style="margin-top:30px">${LC.python.map(([t, c]) => `<div><h3 style="margin-bottom:10px">${esc(t)}</h3>${codeBlock(c)}</div>`).join("")}</div>`;

views.resources = () => `
  ${eyebrow("Go deeper")}
  <div class="page-head"><h1>Resources</h1></div>
  <table class="table" style="margin-top:30px"><thead><tr><th>Resource</th><th class="hide-sm">Why</th></tr></thead><tbody>
    ${LC.resources.map(([n, u, d]) => `<tr data-href="${esc(u)}" data-external><td><a class="t" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a></td><td class="hide-sm muted">${esc(d)}</td></tr>`).join("")}
  </tbody></table>
  <p class="foot">Problem prompts here are short paraphrases. Full statements and the judge live on LeetCode.</p>`;

views.search = (q: string) => {
  const t = q.toLowerCase();
  const probs = LC.problems.filter((p) => (p.name + " " + p.prompt).toLowerCase().includes(t));
  const pats = LC.patterns.filter((p) => JSON.stringify([p.name, p.one, p.signals]).toLowerCase().includes(t));
  return `${eyebrow("Search")}<div class="page-head"><h1>“${esc(q)}”</h1></div>
    ${pats.length ? `${sectionHead("Patterns")}<div class="grid auto">${pats.map((p) => `<a class="concept" href="#/patterns/${p.id}"><div class="body"><h3>${esc(p.name)}</h3><p>${esc(p.one)}</p></div></a>`).join("")}</div>` : ""}
    ${probs.length ? `${sectionHead("Problems")}${problemTable(probs, false)}` : ""}
    ${probs.length + pats.length ? "" : `<div class="empty" style="margin-top:26px">Nothing matched. Try “window”, “tree” or “sum”.</div>`}`;
};

views.notFound = () => `<div class="empty"><h2 style="margin:0 0 12px">Off by one?</h2><a class="btn small" href="#/">Back home</a></div>`;

function pager(prev: [string, string] | undefined, next: [string, string] | undefined): string {
  return `<div style="display:flex;justify-content:space-between;gap:16px;margin-top:50px;flex-wrap:wrap">${prev ? `<a class="btn ghost small" href="${prev[0]}">← ${esc(prev[1])}</a>` : "<span></span>"}${next ? `<a class="btn small" href="${next[0]}">${esc(next[1])} →</a>` : ""}</div>`;
}

/* ---------- Router ---------- */
let timerHandle: ReturnType<typeof setInterval> | undefined;
function route(keepScroll?: boolean): void {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, query = ""] = raw.split("?");
  const params = new URLSearchParams(query);
  const [a, b] = path.split("/").filter(Boolean);
  let html: string, active = "", title: string | undefined = "";
  if (!a) { html = views.home(); active = "home"; title = "Home"; }
  else if (a === "skills") { html = views.skills(); active = "skills"; title = "Skill map"; }
  else if (a === "patterns" && b) { html = views.pattern(b); active = "patterns"; title = patById[b]?.name; }
  else if (a === "patterns") { html = views.patterns(); active = "patterns"; title = "Pattern path"; }
  else if (a === "problems") { html = views.problems(params); active = "problems"; title = "Problems"; }
  else if (a === "p") { html = views.problem(b); active = "problems"; title = probById[b]?.name; }
  else if (a === "quiz") { html = views.quiz(); active = "quiz"; title = "Spot the pattern"; }
  else if (a === "mock") { html = views.mock(); active = "mock"; title = "Mock screen"; }
  else if (a === "review") { html = views.review(); active = "review"; title = "Review queue"; }
  else if (a === "framework") { html = views.framework(); active = "framework"; title = "Screen framework"; }
  else if (a === "signals") { html = views.signals(); active = "signals"; title = "Pattern signals"; }
  else if (a === "bigo") { html = views.bigo(); active = "bigo"; title = "Big-O"; }
  else if (a === "python") { html = views.python(); active = "python"; title = "Python toolkit"; }
  else if (a === "resources") { html = views.resources(); active = "resources"; title = "Resources"; }
  else if (a === "search") { html = views.search(params.get("q") || ""); title = "Search"; }
  else html = views.notFound();
  const y = window.scrollY;
  $("#page").innerHTML = html;
  $("#nav").innerHTML = navHtml(active);
  $("#me").innerHTML = meHtml();
  document.title = (title ? title + " · " : "") + "LeetCode Study Guide";
  document.body.classList.remove("nav-open");
  window.scrollTo(0, keepScroll ? y : 0);
  clearInterval(timerHandle);
  if (a === "mock" && state.mock && !state.mock.done) {
    timerHandle = setInterval(() => {
      const el = document.querySelector("#timer"); const m = state.mock; if (!el || !m) return clearInterval(timerHandle);
      const left = Math.max(0, m.limit - Math.floor((Date.now() - m.start) / 1000));
      el.textContent = fmt(left); el.classList.toggle("low", left < 300);
    }, 1000);
  }
}

/* ---------- Events ---------- */
document.addEventListener("click", (e) => {
  const target = e.target as Element;
  const t = (sel: string) => target.closest<HTMLElement>(sel);
  let el: HTMLElement | null;
  if ((el = t("[data-reveal]"))) { const id = el.dataset.reveal!; state.reveal[id] = (state.reveal[id] || 0) + 1; save(); freshLayer = true; route(true); freshLayer = false; const ls = document.querySelectorAll(".layer"); ls[ls.length - 1]?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  if ((el = t("[data-hide]"))) { delete state.reveal[el.dataset.hide!]; save(); route(true); return; }
  if ((el = t("[data-rate]"))) { const [id, r] = el.dataset.rate!.split(":") as [string, RatingKey]; rate(id, r); route(true); toast(`Saved: ${RATINGS[r].label}. ${r === "cold" ? "See you in a week." : r === "stuck" ? "It'll be back tomorrow." : `Back in ${RATINGS[r].days} day${RATINGS[r].days > 1 ? "s" : ""}.`}`); return; }
  if (t("[data-quiz-start]")) { newQuiz(); route(); return; }
  if ((el = t("[data-pick]")) && quiz) { const it = quiz.items[quiz.i]; it.picked = el.dataset.pick!; (state.quiz[it.p.id] = state.quiz[it.p.id] || []).push({ t: Date.now(), ok: it.picked === it.p.pattern }); save(); route(true); return; }
  if (t("[data-quiz-next]") && quiz) { quiz.i++; route(); return; }
  if ((el = t("[data-mock-start]"))) {
    let pick: Problem;
    if (el.dataset.mockStart === "any") pick = LC.problems[Math.floor(Math.random() * LC.problems.length)];
    else { const top = priorities().slice(0, 3).map((x) => x.p.id); const pool = LC.problems.filter((p) => top.includes(p.pattern) && lastAttempt(p.id)?.rating !== "cold"); pick = pool[Math.floor(Math.random() * pool.length)] || LC.problems[0]; }
    state.mock = { id: pick.id, start: Date.now(), limit: 35 * 60, depth: 0 }; save(); route(); return;
  }
  if (t("[data-mock-reveal]") && state.mock) { state.mock.depth++; save(); freshLayer = true; route(true); freshLayer = false; return; }
  if ((el = t("[data-mock-finish]")) && state.mock) {
    const m = state.mock; m.done = true; m.solved = el.dataset.mockFinish === "1"; m.used = Math.floor((Date.now() - m.start) / 1000);
    const rating = mockRating(m);
    state.reveal[m.id] = m.depth; rate(m.id, rating); route(); return;
  }
  if (t("[data-mock-quit]")) { state.mock = null; save(); route(); return; }
  if (t("[data-reset]")) { if (confirm("Reset all progress, quiz answers and reviews? This can't be undone.")) { localStorage.removeItem(KEY); location.hash = "#/"; location.reload(); } return; }
  if ((el = t("[data-copy]"))) { const btn = el; navigator.clipboard?.writeText(btn.parentElement?.querySelector("code")?.innerText ?? ""); btn.textContent = "Copied"; setTimeout(() => (btn.textContent = "Copy"), 1200); return; }
  if (t(".menu-btn")) { document.body.classList.toggle("nav-open"); return; }
  const tr = t("tr[data-href]");
  if (tr && !t("a")) { if (tr.hasAttribute("data-external")) window.open(tr.dataset.href, "_blank", "noopener"); else location.hash = tr.dataset.href ?? ""; }
});

let toastTimer: ReturnType<typeof setTimeout> | undefined;
function toast(msg: string): void {
  let el = document.querySelector<HTMLElement>("#toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("show");
  const box = el;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => box.classList.remove("show"), 2600);
}

const input = $<HTMLInputElement>("#q");
let timer: ReturnType<typeof setTimeout> | undefined;
input.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => { const v = input.value.trim(); if (v.length >= 2) location.hash = "#/search?q=" + encodeURIComponent(v); else if (!v && location.hash.startsWith("#/search")) location.hash = "#/"; }, 180);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== input) { e.preventDefault(); input.focus(); }
  if (e.key === "Escape") { input.blur(); document.body.classList.remove("nav-open"); }
});
window.addEventListener("hashchange", () => route());
route();

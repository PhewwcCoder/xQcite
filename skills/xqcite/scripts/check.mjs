#!/usr/bin/env node
// Checks a receipt against the rant it came from, then renders the clean prompt.
// The functions are pure and dependency-free so a web page can import them too.
//
// CLI:  node check.mjs [--session ID] <<'END'
//       <rant>
//       === RECEIPT ===
//       <receipt>
//       END
//   or  node check.mjs --rant rant.txt --receipt receipt.txt

const SECTIONS = ["MODE", "GOAL", "DO", "KEEP", "RUN", "SETUP", "SKILLS", "DEFAULTS", "CHANGED", "CHECK", "IGNORED", "UNCLEAR", "IDEAS"];
const PREFIX = { DO: "R", KEEP: "K", RUN: "L", SETUP: "S", SKILLS: "T", DEFAULTS: "D", CHECK: "V", UNCLEAR: "Q" };
export const DIVIDER = "=== RECEIPT ===";

export const MODES = {
  budget: [
    "Keep token use low. Work in one thread without subagents.",
    "Read only the files you need. Make the smallest change that meets every requirement.",
    "Run the checks once, fix what fails, and report briefly.",
  ],
  balanced: [
    "Work in one thread unless a line above asks for subagents.",
    "Run the checks, fix what fails, and say what you did not test.",
  ],
  max: [
    "Put thoroughness ahead of token savings.",
    "Give independent parts to subagents, and never let two edit the same file. Unless a line above sets a limit, run at most 4 at once.",
    "Before finishing, have a fresh reviewer compare the result with every requirement.",
    "More effort does not mean more features. Ask before spending money or publishing.",
  ],
};

// ---------- text ----------

const TOKEN = /\d+(?:[.,]\d+)*[dD](?![\p{L}\p{N}])|\d+(?:[.,]\d+)*|\p{L}[\p{L}\p{N}]*(?:['’][\p{L}]+)*/gu;

export function tokenize(text) {
  return [...String(text).matchAll(TOKEN)].map((m) => ({
    w: m[0].toLowerCase().replace(/['’]/g, ""),
    start: m.index,
    end: m.index + m[0].length,
  }));
}

const UNITS = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const SCALE = { hundred: 100, thousand: 1000, million: 1000000 };
const MULTIPLE = { twice: 2, double: 2, doubled: 2, triple: 3, half: 0.5, dozen: 12 };

// Returns [{ value, i, n, word }]. "word" marks spelled-out numbers.
export function numbers(tokens) {
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const w = tokens[i].w;
    let value;
    let n = 1;
    if (/^\d+(?:[.,]\d+)*$/.test(w)) value = Number(/,\d{3}(?:\D|$)/.test(w) ? w.replace(/,/g, "") : w.replace(",", "."));
    else if (Object.hasOwn(TENS, w)) {
      value = TENS[w];
      const next = UNITS[tokens[i + 1]?.w];
      if (next > 0 && next < 10) { value += next; n = 2; }
    } else if (Object.hasOwn(UNITS, w)) value = UNITS[w];
    else if (Object.hasOwn(MULTIPLE, w)) value = MULTIPLE[w];
    if (value === undefined || Number.isNaN(value)) continue;
    while (Object.hasOwn(SCALE, tokens[i + n]?.w ?? "")) value *= SCALE[tokens[i + n++].w];
    out.push({ value, i, n, word: !/^\d/.test(w) });
    i += n - 1;
  }
  return out;
}

// "One" is usually a pronoun or an article, so it is not treated as a count.
const counts = (text) => numbers(tokenize(text)).filter((x) => !(x.word && x.value === 1));
const allValues = (text) => new Set(numbers(tokenize(text)).map((x) => x.value));

// All places where a quote occurs. "..." separates fragments that must appear in order.
export function locate(quote, tokens) {
  const parts = quote.split(/\.{3,}|…/).map((p) => tokenize(p).map((t) => t.w)).filter((p) => p.length);
  if (!parts.length) return [];
  const find = (part, from) => {
    for (let i = from; i + part.length <= tokens.length; i++) if (part.every((w, k) => tokens[i + k].w === w)) return i;
    return -1;
  };
  const hits = [];
  let from = 0;
  for (;;) {
    const spans = [];
    let at = from;
    for (const part of parts) {
      const i = find(part, at);
      if (i < 0) return hits;
      spans.push([i, i + part.length]);
      at = i + part.length;
    }
    hits.push(spans);
    from = spans[0][0] + 1;
  }
}

// ---------- receipt ----------

export function parseReceipt(text) {
  const r = { mode: null, goal: "", items: [], changed: [], ignored: [], ideas: [], problems: [] };
  let section = null;
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || /^```/.test(line)) continue;
    const head = line.match(/^(?:#+\s*)?([A-Z]+)(?:\s*\([^)]*\))?\s*(?::\s*(.*))?$/);
    if (head && SECTIONS.includes(head[1])) {
      section = head[1];
      if (!head[2]) continue;
    }
    const body = head && SECTIONS.includes(head[1]) ? head[2] : line.replace(/^[-*]\s+/, "");
    const cut = body.lastIndexOf("<<");
    const main = (cut < 0 ? body : body.slice(0, cut)).trim();
    const quotes = cut < 0 ? [] : [...body.slice(cut + 2).matchAll(/["“]([^"“”]*)["”]/g)].map((m) => m[1]);
    if (!section) r.problems.push(`Text before the first section: "${line}"`);
    else if (section === "MODE") r.mode = { name: main.toLowerCase().split(/\s/)[0], quotes, set: /\(set by user\)/i.test(main) };
    else if (section === "GOAL") r.goal = `${r.goal} ${main}`.trim();
    else if (section === "IDEAS") r.ideas.push(main);
    else if (section === "IGNORED") { if (!/^\(?(?:none|nothing)\)?\.?$/i.test(main)) r.ignored.push({ text: main, quotes }); }
    else if (section === "CHANGED") {
      const m = body.match(/^["“]([^"“”]*)["”]\s*(?:->|→)\s*(\S+)/);
      if (m) r.changed.push({ quote: m[1], target: m[2].replace(/[.,;]$/, "") });
      else r.problems.push(`CHANGED line is not in the form "words" -> R1: ${line}`);
    } else {
      const m = main.match(/^\[([A-Z]\d+)\]\s*(.+)$/);
      if (!m || m[1][0] !== PREFIX[section]) r.problems.push(`${section} line needs an ID such as [${PREFIX[section]}1]: ${line}`);
      else {
        const refs = ["CHECK", "SKILLS"].includes(section) ? m[2].match(/\(([^()]*)\)\s*$/)?.[1].match(/[A-Z]\d+/g) ?? [] : [];
        r.items.push({ id: m[1], section, text: m[2], quotes, refs });
      }
    }
  }
  return r;
}

// Words that often introduce a limit or a change of mind.
const CUES = [
  ["dont"], ["do", "not"], ["never"], ["not"], ["no"], ["only"], ["without"], ["still"], ["leave"], ["keep"], ["except"],
  ["at", "a", "time"], ["maximum"], ["max"], ["at", "most"], ["for", "now"], ["later"],
  ["actually"], ["scratch", "that"], ["never", "mind"], ["nevermind"], ["just", "kidding"], ["instead"],
];

// Tuning words that say how to get a feeling. A requirement should name the feeling itself.
const TUNING = /\b(?:hang ?time|(?:quick|fast|short|strong|heav)(?:er|ier|y)? (?:rise|fall|descent|gravity)|(?:rise|fall)s? (?:quick|fast)(?:er|ly)?|gravity|inertia|accelerat\w+|velocity|friction|damping|easing|air (?:drift|control|time))\b/gi;

export function check(rant, receiptText) {
  const errors = [];
  const warnings = [];
  const r = parseReceipt(receiptText);
  const tokens = tokenize(rant);
  const covered = new Array(tokens.length).fill(false);
  const spans = {};
  errors.push(...r.problems);

  const use = (label, quote, warnRepeat = true) => {
    const hits = locate(quote, tokens);
    if (!hits.length) {
      errors.push(`${label}: these words are not in the rant: "${quote}"`);
      return null;
    }
    if (hits.length > 1 && warnRepeat) warnings.push(`${label}: "${quote}" appears ${hits.length} times. Quote a few more words to show which one.`);
    for (const [a, b] of hits[0]) covered.fill(true, a, b);
    return hits[0].map(([a, b]) => ({ start: tokens[a].start, end: tokens[b - 1].end }));
  };

  if (!r.goal) errors.push("GOAL is missing.");
  if (r.mode && !Object.hasOwn(MODES, r.mode.name)) errors.push(`MODE must be budget, balanced or max, not "${r.mode.name}".`);
  if (r.mode && r.mode.name !== "balanced" && !r.mode.quotes.length && !r.mode.set) errors.push(`MODE ${r.mode.name} needs the user's words, or "(set by user)" if they chose it directly.`);
  for (const q of r.mode?.quotes ?? []) use("MODE", q, false);

  const byId = new Map();
  for (const it of r.items) {
    if (byId.has(it.id)) errors.push(`${it.id} is used twice.`);
    byId.set(it.id, it);
    const needsQuote = ["DO", "KEEP", "RUN"].includes(it.section);
    if (needsQuote && !it.quotes.length) errors.push(`${it.id} has no quote. Quote the user's words, or move it to SETUP or IDEAS.`);
    if (it.section === "SETUP" && it.quotes.length) errors.push(`${it.id} quotes the user, so it belongs in DO, KEEP or RUN.`);
    if (it.section === "SETUP" && !/\bbecause\b/i.test(it.text)) warnings.push(`${it.id} should say why, using "because".`);
    if (it.section === "DEFAULTS") {
      if (it.quotes.length) errors.push(`${it.id} quotes the user, so it belongs in DO, KEEP or RUN.`);
      const said = new Set(numbers(tokens).map((x) => x.value));
      for (const x of counts(it.text)) if (!said.has(x.value)) errors.push(`${it.id} says ${x.value}, but the user never did. Leave exact values to the builder.`);
    }
    if (it.section === "SKILLS") {
      if (!/^`?[\w.-]+(?::[\w.-]+)?`?:\s+\S/.test(it.text)) errors.push(`${it.id} must start with the skill's exact name, then a colon and what it helps with.`);
      if (it.quotes.length) errors.push(`${it.id} is the translator's choice, so it has no quote.`);
      if (!it.refs.length) errors.push(`${it.id} must end with the lines it helps, such as (R1).`);
      for (const id of it.refs) if (!r.items.some((t) => t.id === id && ["DO", "KEEP", "SETUP", "DEFAULTS"].includes(t.section))) errors.push(`${it.id} points to ${id}, which is not something to build.`);
    }
    if (needsQuote) {
      const extra = [...new Set((it.text.match(TUNING) ?? []).map((m) => m.toLowerCase()))].filter((m) => !locate(m, tokens).length);
      if (extra.length) warnings.push(`${it.id} says how to do it: "${extra.join('", "')}". The user did not say that. Say what should be true in their words and move the method to IDEAS.`);
    }
    const found = it.quotes.map((q) => use(it.id, q)).filter(Boolean);
    if (found.length) spans[it.id] = found.flat();
    if (needsQuote && it.quotes.length) {
      const allowed = allValues(it.quotes.join(" . "));
      for (const x of counts(it.text)) if (!allowed.has(x.value)) errors.push(`${it.id} says ${x.value}, but its quote does not. Line: "${it.text}"`);
    }
  }
  if (!r.items.some((it) => ["DO", "KEEP", "RUN"].includes(it.section))) errors.push("There are no requirements.");

  // Words quoted only in MODE or UNCLEAR never reach the clean prompt as an instruction.
  const inRequirements = new Array(tokens.length).fill(false);
  for (const it of r.items) {
    if (!["DO", "KEEP", "RUN"].includes(it.section)) continue;
    for (const q of it.quotes) for (const [a, b] of locate(q, tokens)[0] ?? []) inRequirements.fill(true, a, b);
  }
  const missingFrom = (q) => (locate(q, tokens)[0] ?? []).some(([a, b]) => !inRequirements.slice(a, b).some(Boolean));
  for (const it of r.items) {
    if (it.section === "UNCLEAR") for (const q of it.quotes) if (missingFrom(q)) warnings.push(`${it.id} quotes "${q}", but no requirement does. If the user asked for it, add a DO, KEEP or RUN line as well as the question.`);
  }
  if (r.mode?.name === "max") for (const q of r.mode.quotes) if (missingFrom(q)) warnings.push(`MODE quotes "${q}", but no requirement does. Add a RUN line for it.`);
  if (r.items.filter((it) => it.section === "SETUP").length > 5) errors.push("SETUP has more than 5 lines.");
  if (r.items.filter((it) => it.section === "DEFAULTS").length > 3) errors.push("DEFAULTS has more than 3 lines. Keep the ones that change the result most.");

  const skills = r.items.filter((it) => it.section === "SKILLS").length;
  if (skills > 4) errors.push("SKILLS has more than 4 lines. Keep the ones that help most.");
  else if (skills > 1 && r.mode?.name === "budget") errors.push("Budget mode allows one skill, because each one costs tokens to read.");
  if (r.items.filter((x) => x.section === "CHECK").length > 3) warnings.push("CHECK has more than 3 lines. Join or drop some.");
  for (const it of r.items.filter((x) => x.section === "CHECK")) {
    if (!it.refs.length) errors.push(`${it.id} must end with the lines it tests, such as (R1). Line: "${it.text}"`);
    const allowed = new Set();
    for (const id of it.refs) {
      const t = byId.get(id);
      if (!t || !["DO", "KEEP", "RUN", "DEFAULTS"].includes(t.section)) errors.push(`${it.id} points to ${id}, which is not a requirement.`);
      else allValues(`${t.text} . ${t.quotes.join(" . ")}`).forEach((v) => allowed.add(v));
    }
    for (const x of counts(it.text.replace(/\([^()]*\)\s*$/, ""))) if (!allowed.has(x.value)) errors.push(`${it.id} uses ${x.value}, which is not in the lines it tests.`);
  }

  for (const c of r.changed) {
    c.spans = use("CHANGED", c.quote, false);
    if (/^dropped$/i.test(c.target)) continue;
    const t = byId.get(c.target);
    if (!t) { errors.push(`CHANGED points to ${c.target}, which does not exist.`); continue; }
    const finalValues = new Set(counts(t.text).map((x) => x.value));
    for (const x of counts(c.quote)) if (finalValues.has(x.value)) warnings.push(`${c.target} still contains ${x.value}, which CHANGED says was replaced.`);
  }
  for (const g of r.ignored) {
    if (!g.quotes.length) errors.push(`IGNORED line has no quote: ${g.text}`);
    g.quotes.forEach((q) => use("IGNORED", q, false));
  }

  // Anything important in the rant that no quote covers.
  const near = (a, b) => rant.slice(tokens[Math.max(0, a - 4)].start, tokens[Math.min(tokens.length, b + 6) - 1].end).replace(/\s+/g, " ");
  for (const x of numbers(tokens)) {
    if (x.word && x.value === 1) continue;
    if (!covered.slice(x.i, x.i + x.n).some(Boolean)) warnings.push(`Not covered, number: "...${near(x.i, x.i + x.n)}..."`);
  }
  let last = -10;
  for (let i = 0; i < tokens.length; i++) {
    const cue = CUES.find((c) => c.every((w, k) => tokens[i + k]?.w === w));
    if (!cue || covered.slice(i, i + cue.length).some(Boolean)) continue;
    if (cue[0] === "no" && cue.length === 1 && ["no", "oh"].some((w) => tokens[i - 1]?.w === w || tokens[i + 1]?.w === w)) continue;
    if (i - last >= 6) warnings.push(`Not covered, possible limit or change: "...${near(i, i + cue.length)}..."`);
    last = i;
  }

  // Longer stretches that no requirement, change or ignored line uses.
  const used = inRequirements;
  for (const q of [...r.changed.map((c) => c.quote), ...r.ignored.flatMap((g) => g.quotes)]) for (const [a, b] of locate(q, tokens)[0] ?? []) used.fill(true, a, b);
  const leftOut = [];
  const sentenceEnd = (i) => /[.!?\n]/.test(rant.slice(tokens[i].end, tokens[i + 1]?.start ?? rant.length));
  for (let i = 0, from = 0; i < tokens.length; i++) {
    if (used[i]) { from = i + 1; continue; }
    const closes = i + 1 === tokens.length || used[i + 1] || sentenceEnd(i);
    if (!closes) continue;
    if (i - from + 1 >= 4) leftOut.push(rant.slice(tokens[from].start, tokens[i].end).replace(/\s+/g, " "));
    from = i + 1;
  }

  return { ok: errors.length === 0, errors, warnings, leftOut, spans, receipt: r };
}

export function render(r) {
  const of = (s) => r.items.filter((it) => it.section === s);
  const out = [`Goal: ${r.goal}`];
  const add = (title, lines) => { if (lines.length) out.push("", title, ...lines); };
  add("Build:", of("DO").map((it, i) => `${i + 1}. ${it.text}`));
  add("Keep, avoid or leave for later:", of("KEEP").map((it) => `- ${it.text}`));
  add("How to work:", [...of("RUN").map((it) => `- ${it.text}`), ...MODES[r.mode?.name ?? "balanced"].map((t) => `- ${t}`), ...(of("RUN").length ? ["- If two of these lines conflict, follow the earlier one."] : [])]);
  add("Suggested setup. The translator chose this, not the user. If the project already has a stack, keep that instead:", of("SETUP").map((it) => `- ${it.text}`));
  add("Skills to load before the work they cover. The translator picked these. They are advice: if one conflicts with a line above, follow the line above. If one is missing, carry on without it:", of("SKILLS").map((it) => `- ${it.text.replace(/\s*\([^()]*\)\s*$/, "")}`));
  add("Defaults for things the user did not mention. The translator chose these. If one conflicts with a line above, follow the line above:", of("DEFAULTS").map((it) => `- ${it.text}`));
  add("Check before you finish:", of("CHECK").map((it) => `- ${it.text.replace(/\s*\([^()]*\)\s*$/, "")}`));
  add("Still unclear:", of("UNCLEAR").map((it) => `- ${it.text}`));
  return out.join("\n");
}

// ---------- command line ----------

// Looks for the rant in what the user typed this session, so the check does not
// rely on the model's copy. Reads one local Claude Code session file and nothing else.
export function matchesSession(rant, jsonl) {
  const said = [];
  for (const line of jsonl.split("\n")) {
    let j;
    try { j = JSON.parse(line); } catch { continue; }
    if (j?.type !== "user" || j.isMeta) continue;
    const c = j.message?.content;
    if (typeof c === "string") said.push(c);
    else if (Array.isArray(c) && !c.some((b) => b.type === "tool_result")) said.push(...c.filter((b) => b.type === "text").map((b) => b.text));
  }
  const typed = said.map((s) => ` ${tokenize(s).map((t) => t.w).join(" ")} `);
  const parts = rant.split(/^\s*---\s*$/m).map((p) => tokenize(p).map((t) => t.w).join(" ")).filter(Boolean);
  return parts.length > 0 && parts.every((p) => typed.some((t) => t.includes(` ${p} `)));
}

async function main(argv) {
  const { readFileSync, readdirSync, existsSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { homedir } = await import("node:os");
  const opt = (name) => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; };

  let rant, receipt;
  if (opt("--rant") && opt("--receipt")) {
    rant = readFileSync(opt("--rant"), "utf8");
    receipt = readFileSync(opt("--receipt"), "utf8");
  } else {
    const input = readFileSync(0, "utf8");
    const at = input.indexOf(DIVIDER);
    if (at < 0) { console.log(`Put a line "${DIVIDER}" between the rant and the receipt.`); return 2; }
    rant = input.slice(0, at);
    receipt = input.slice(at + DIVIDER.length);
  }

  const id = opt("--session");
  let source = "copied by the model, not independently confirmed";
  if (id && /^[\w-]+$/.test(id)) {
    try {
      const root = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude"), "projects");
      const file = readdirSync(root).map((d) => join(root, d, `${id}.jsonl`)).find((f) => existsSync(f));
      if (file) source = matchesSession(rant, readFileSync(file, "utf8")) ? "matches what the user typed" : "DOES NOT MATCH what the user typed. Copy the rant exactly, or tell the user it came from somewhere else";
    } catch { /* no readable session file */ }
  }

  const res = check(rant, receipt);
  console.log(`${res.ok ? "PASS" : "FAIL"}  ${res.errors.length} errors, ${res.warnings.length} warnings`);
  console.log(`Rant: ${source}`);
  for (const e of res.errors) console.log(`ERROR  ${e}`);
  for (const w of res.warnings) console.log(`WARN   ${w}`);
  for (const t of res.leftOut) console.log(`LEFT OUT  "${t}"`);
  if (res.ok) console.log(`\n=== CLEAN PROMPT ===\n${render(res.receipt)}`);
  return res.ok ? 0 : 1;
}

if (typeof process !== "undefined" && process.argv?.[1]) {
  const { pathToFileURL } = await import("node:url");
  const { realpathSync } = await import("node:fs");
  let self = process.argv[1];
  try { self = realpathSync(self); } catch { /* keep as given */ }
  if (import.meta.url === pathToFileURL(self).href) process.exitCode = await main(process.argv.slice(2));
}

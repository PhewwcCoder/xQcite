// Downloads the held-out transcript passages into evals/.inputs (not committed)
// and confirms that each passage contains its anchor phrases.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";

const PIN = "bada6aaaf4188c01b128af1f6f6f5673a1144ca8";
const BASE = `https://raw.githubusercontent.com/ctlst/xqc-vibe-coding/${PIN}/Transcripts`;
const { cases } = JSON.parse(readFileSync(new URL("./cases/heldout.json", import.meta.url), "utf8"));
const out = new URL("./.inputs/", import.meta.url);
mkdirSync(out, { recursive: true });

const secs = (t) => t.split(":").reduce((a, b) => a * 60 + Number(b), 0);
const CUE = /^(?:- )?[`[](\d\d:\d\d:\d\d)[^`\]]*[`\]]\s*/;
const clean = (s) =>
  s.replace(/&amp;/g, "&").replace(/\\([>[\]])/g, "$1").replace(/\s+/g, " ").trim();
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9&' ]+/g, " ").replace(/\s+/g, " ");

const files = [...new Set(cases.map((c) => c.file))];
const text = Object.fromEntries(
  await Promise.all(
    files.map(async (f) => {
      const res = await fetch(`${BASE}/${f}.md`);
      if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
      return [f, await res.text()];
    }),
  ),
);

let bad = 0;
for (const c of cases) {
  const kept = [];
  for (const line of text[c.file].split(/\r?\n/)) {
    const m = line.match(CUE);
    if (m && secs(m[1]) >= secs(c.start) && secs(m[1]) <= secs(c.end)) kept.push(line.slice(m[0].length));
  }
  const input = clean(kept.join(" "));
  const missing = c.anchors.filter((a) => !norm(input).includes(norm(a)));
  if (missing.length) bad++;
  writeFileSync(new URL(`${c.id}.txt`, out), input + "\n");
  console.log(`${c.id} ${input.split(" ").length} words ${missing.length ? "MISSING " + JSON.stringify(missing) : "ok"}`);
}
process.exitCode = bad ? 1 : 0;

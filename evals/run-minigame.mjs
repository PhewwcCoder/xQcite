// Builds the same mini game from the raw rant, a one-line cleanup and xQcite.
// This uses your plan or API credit. Game numbers are shuffled; key.json says which group made each game.
//
// node evals/run-minigame.mjs --model claude-haiku-5-5 --out minigame-haiku [--case minigame] [--runs 3] [--skills folder-with-a-plugin] [--claude path/to/claude]
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { randomInt } from "node:crypto";
import { tmpdir, userInfo } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? fallback : process.argv[i + 1];
};
const model = arg("--model", "claude-haiku-5-5");
const bin = arg("--claude", "claude");
const runs = Number(arg("--runs", "3"));
// With --skills, every builder can load the same skills. Only the prompt differs.
const skills = arg("--skills", "");
const withSkills = skills ? ["--plugin-dir", skills] : [];
const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = fileURLToPath(new URL(`./results/${arg("--out", `minigame-${model}`)}/`, import.meta.url));
if (existsSync(join(outDir, "key.json"))) throw new Error("Results already exist. Choose another --out name.");
mkdirSync(join(outDir, "games"), { recursive: true });
const spec = JSON.parse(readFileSync(new URL(`./cases/${arg("--case", "minigame")}.json`, import.meta.url), "utf8"));
const redact = (s) => s.replaceAll(userInfo().username, "user");
const parse = (line) => {
  try { return [JSON.parse(line)]; } catch { return []; }
};
const common = [
  "-p", "--model", model, "--setting-sources", "project", "--strict-mcp-config",
  "--output-format", "stream-json", "--verbose",
];
// Plan safety: no new work starts once the plan is nearly used up or extra usage would pay for it.
let stopReason = "";
let planUsed = 0;
function watchPlan(events) {
  for (const info of events.map((e) => e.rate_limit_info).filter(Boolean)) {
    const used = Math.max(0, ...Object.values(info.unifiedWindows ?? {}).map((w) => w.utilization ?? 0));
    planUsed = Math.max(planUsed, used);
    if (info.isUsingOverage) stopReason = "extra usage is active";
    else if (info.status === "rejected") stopReason = "plan limit reached";
    else if (used >= 0.85) stopReason = "plan is over 85% used";
  }
}
const asText = (c) => (typeof c === "string" ? c : (c ?? []).map((x) => x.text ?? "").join(""));

function claude(cwd, prompt, args) {
  return new Promise((done) => {
    const p = spawn(bin, [...common, ...args], { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    const timer = setTimeout(() => p.kill(), 1500000);
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => (err += e.message));
    p.stdin.end(prompt);
    p.on("close", () => {
      clearTimeout(timer);
      const events = out.split("\n").flatMap(parse);
      watchPlan(events);
      const r = events.find((e) => e.type === "result") ?? {};
      const toolText = events
        .filter((e) => e.type === "user" && Array.isArray(e.message?.content))
        .flatMap((e) => e.message.content)
        .filter((b) => b.type === "tool_result")
        .map((b) => asText(b.content));
      const skillsUsed = events
        .filter((e) => e.type === "assistant" && Array.isArray(e.message?.content))
        .flatMap((e) => e.message.content)
        .filter((b) => b.type === "tool_use" && b.name === "Skill")
        .map((b) => b.input?.skill);
      done({
        reply: r.result ?? null,
        error: r.result ? undefined : err.slice(0, 500) || r.subtype || "no result",
        toolText,
        skillsUsed,
        seconds: Math.round((r.duration_ms ?? 0) / 1000),
        costUsd: r.total_cost_usd ?? 0,
        outputTokens: r.usage?.output_tokens ?? 0,
      });
    });
  });
}
const folder = () => mkdtempSync(join(tmpdir(), "xqcite-game-"));

async function translate(arm) {
  if (arm === "raw") return { prompt: spec.rant };
  if (arm === "cleanup") {
    const { toolText, ...t } = await claude(
      folder(), `${spec.baseline}\n\nTranscript:\n${spec.rant}`, ["--tools", "", "--disable-slash-commands"],
    );
    return { ...t, prompt: t.reply };
  }
  const { toolText, ...t } = await claude(
    folder(), `/xqcite:xqcite ${spec.rant}`, ["--plugin-dir", root, ...withSkills, "--allowedTools", "Read,Glob,Grep,Skill"],
  );
  const parts = toolText.filter((x) => /PASS\s+0 errors/.test(x)).at(-1)?.split("=== CLEAN PROMPT ===") ?? [];
  return { ...t, check: parts[0]?.trim(), prompt: parts[1]?.trim() ?? null };
}

async function build(job) {
  const translation = await translate(job.arm);
  if (!translation.prompt) return { ...job, translation, error: "translation failed" };
  if (stopReason) return { ...job, translation, error: `not built: ${stopReason}` };
  const cwd = folder();
  const { toolText, ...result } = await claude(cwd, `${translation.prompt}\n\n${spec.suffix}`, [
    "--permission-mode", "acceptEdits",
    ...(skills
      ? [...withSkills, "--tools", "Read,Write,Edit,Glob,Grep,Skill", "--allowedTools", "Skill", `Read(//${skills.replace(/^([A-Za-z]):/, (_, d) => d.toLowerCase()).replaceAll("\\", "/")}/**)`]
      : ["--tools", "Read,Write,Edit,Glob,Grep", "--disable-slash-commands"]),
  ]);
  const file = join(cwd, "index.html");
  const built = existsSync(file);
  if (built) writeFileSync(join(outDir, "games", `${job.game}.html`), redact(readFileSync(file, "utf8")));
  return { ...job, translation, build: result, error: built ? undefined : "no index.html" };
}

const jobs = ["raw", "cleanup", "xqcite"].flatMap((arm) =>
  Array.from({ length: runs }, (_, i) => ({ arm, run: i + 1 })));
const numbers = jobs.map((_, i) => i + 1);
for (let i = numbers.length - 1; i > 0; i--) {
  const j = randomInt(i + 1);
  [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
}
jobs.forEach((job, i) => (job.game = numbers[i]));
jobs.sort((a, b) => a.game - b.game);

const queue = [...jobs];
const finished = [];
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let job; (job = queue.shift()); ) {
    const r = stopReason ? { ...job, error: `not built: ${stopReason}` } : await build(job);
    finished.push(r);
    // Say nothing that reveals the group.
    console.log(`Game ${r.game}: ${r.error ?? "built"} (${finished.length}/${jobs.length}), plan ${Math.round(planUsed * 100)}% used`);
  }
}));
finished.sort((a, b) => a.game - b.game);
writeFileSync(
  join(outDir, "key.json"),
  redact(JSON.stringify({ model, date: new Date().toISOString(), games: finished }, null, 2)) + "\n",
);
const total = finished.reduce((s, r) => s + (r.translation?.costUsd ?? 0) + (r.build?.costUsd ?? 0), 0);
console.log(`Total $${total.toFixed(3)}`);

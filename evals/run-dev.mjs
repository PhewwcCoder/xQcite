// Runs the skill on development cases in fresh Claude Code sessions.
// This uses your plan or API credit.
//
// node evals/run-dev.mjs --model claude-haiku-5-5 [--only T1,car] [--skills folder-with-a-plugin] [--claude path/to/claude] [--out name]
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir, userInfo } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? fallback : process.argv[i + 1];
};
const model = arg("--model", "claude-haiku-5-5");
const only = arg("--only", "").split(",").filter(Boolean);
const bin = arg("--claude", "claude");
const skills = arg("--skills", "");
const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = new URL(`./results/${arg("--out", `dev-${model}`)}/`, import.meta.url);
mkdirSync(outDir, { recursive: true });
const { cases } = JSON.parse(readFileSync(new URL("./cases/dev.json", import.meta.url), "utf8"));

const parse = (line) => {
  try { return [JSON.parse(line)]; } catch { return []; }
};
// Results may be published, so remove the account name from any paths.
const redact = (s) => s.replaceAll(userInfo().username, "user");
const asText = (c) => (typeof c === "string" ? c : (c ?? []).map((x) => x.text ?? "").join(""));

// Plan safety: start nothing new near the plan limit or once extra usage would pay for it.
let stopped = false;
let planUsed = 0;

function run(c) {
  return new Promise((done) => {
    const cwd = mkdtempSync(join(tmpdir(), "xqcite-run-"));
    const args = [
      "-p", "--plugin-dir", root, ...(skills ? ["--plugin-dir", skills] : []), "--model", model, "--setting-sources", "project",
      "--output-format", "stream-json", "--verbose", "--allowedTools", "Read,Glob,Grep,Skill",
    ];
    const p = spawn(bin, args, { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    const timer = setTimeout(() => p.kill(), 240000);
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); done({ id: c.id, checks: [], reads: [], error: e.message }); });
    p.stdin.end(`/xqcite:xqcite ${c.input}`);
    p.on("close", () => {
      clearTimeout(timer);
      const events = out.split("\n").flatMap(parse);
      for (const info of events.map((e) => e.rate_limit_info).filter(Boolean)) {
        const used = Math.max(0, ...Object.values(info.unifiedWindows ?? {}).map((w) => w.utilization ?? 0));
        planUsed = Math.max(planUsed, used);
        if (info.isUsingOverage || info.status === "rejected" || used >= 0.85) stopped = true;
      }
      const result = events.find((e) => e.type === "result") ?? {};
      const blocks = (type) => events.filter((e) => e.type === type).flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []));
      const calls = blocks("assistant").filter((b) => b.type === "tool_use");
      const results = blocks("user").filter((b) => b.type === "tool_result").map((b) => asText(b.content));
      const isCheck = (t) => /(PASS|FAIL)\s+\d+ errors/.test(t);
      done({
        id: c.id, model, input: c.input, expected: c.expected,
        reply: result.result ?? null,
        error: result.result ? undefined : err.slice(0, 500) || result.subtype || "no result",
        checks: results.filter(isCheck),
        reads: calls.filter((t) => t.name === "Read").map((t) => String(t.input.file_path).split(/[\\/]/).slice(-2).join("/")),
        otherResults: results.filter((t) => !isCheck(t) && /denied|permission|error/i.test(t)).map((t) => t.slice(0, 200)),
        seconds: Math.round((result.duration_ms ?? 0) / 1000),
        costUsd: result.total_cost_usd ?? null,
        outputTokens: result.usage?.output_tokens ?? null,
      });
    });
  });
}

const todo = cases.filter((c) => !only.length || only.includes(c.id));
const all = [];
for (let i = 0; i < todo.length && !stopped; i += 3) all.push(...(await Promise.all(todo.slice(i, i + 3).map(run))));
for (const r of all) {
  writeFileSync(new URL(`${r.id}.json`, outDir), redact(JSON.stringify(r, null, 2)) + "\n");
  const checks = r.checks.map((c) => c.split("\n").slice(0, 2).join(" / ")).join(" -> ") || "NONE";
  console.log(`${r.id.padEnd(4)} ${r.seconds}s $${r.costUsd?.toFixed(4)} ${r.outputTokens} tokens | ${checks} | read: ${r.reads.join(", ") || "none"}${r.error ? ` | ERROR ${r.error}` : ""}`);
}
console.log(`Plan ${Math.round(planUsed * 100)}% used${stopped ? ", stopped early" : ""}`);
console.log(`Total $${all.reduce((a, r) => a + (r.costUsd ?? 0), 0).toFixed(4)}`);

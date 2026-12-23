import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { check, render, tokenize, numbers, matchesSession, MODES } from "../skills/xqcite/scripts/check.mjs";

const SCRIPT = fileURLToPath(new URL("../skills/xqcite/scripts/check.mjs", import.meta.url));

const RANT = "okay so make the car feel heavy, like right now it feels like a soap bar. don't touch the top speed, I like the top speed. um give me three camera options. actually no, two. chat stop saying delete the map, we're not deleting the map. and swarm it but one build at a time, my PC is gonna blow up";
const GOOD = `MODE: max << "swarm it"

GOAL
Make the car feel heavier without changing its top speed.

DO
[R1] Make the car feel heavier to drive. << "make the car feel heavy"
[R2] Make two camera options. << "give me three camera options. actually no, two"

KEEP
[K1] Leave the top speed as it is. << "don't touch the top speed"
[K2] Keep the map. << "we're not deleting the map"

RUN
[L1] Use subagents for independent parts. << "swarm it"
[L2] Run only one build at a time. << "one build at a time"

CHANGED
"three camera options" -> R2

CHECK
[V1] Drive before and after: the car feels heavier and its top speed is the same. (R1, K1)
[V2] Both camera options can be selected. (R2)

IGNORED
Chat's suggestion to delete the map. << "chat stop saying delete the map"

UNCLEAR
[Q1] Are the camera options different angles or different follow behavior?

IDEAS
Try suspension travel before raising mass.
`;

const swap = (a, b) => {
  assert.ok(GOOD.includes(a), `fixture lacks: ${a}`);
  return check(RANT, GOOD.replace(a, b));
};
const fails = (res, re) => {
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => re.test(e)), res.errors.join("\n") || "no errors");
};
const warns = (res, re) => assert.ok(res.warnings.some((w) => re.test(w)), res.warnings.join("\n") || "no warnings");

test("a good receipt passes with no errors or warnings", () => {
  const res = check(RANT, GOOD);
  assert.deepEqual(res.errors, []);
  assert.deepEqual(res.warnings, []);
});

test("broken receipts are caught", async (t) => {
  await t.test("invented quote", () => fails(swap('<< "make the car feel heavy"', '<< "make the car weigh a ton"'), /not in the rant/));
  await t.test("missing quote", () => fails(swap(' << "don\'t touch the top speed"', ""), /K1 has no quote/));
  await t.test("changed number", () => fails(swap("Run only one build", "Run only 4 builds"), /L2 says 4/));
  await t.test("invented number", () => fails(swap("feel heavier to drive", "feel 30% heavier to drive"), /R1 says 30/));
  await t.test("revision pointing nowhere", () => fails(swap("-> R2", "-> R9"), /R9, which does not exist/));
  await t.test("invented withdrawn words", () => fails(swap('"three camera options" -> R2', '"nine camera options" -> R2'), /CHANGED: these words/));
  await t.test("check pointing nowhere", () => fails(swap("(R1, K1)", "(R7)"), /R7, which is not a requirement/));
  await t.test("check with no target", () => fails(swap("selected. (R2)", "selected."), /V2 must end/));
  await t.test("check with a new number", () => fails(swap("Both camera", "All 5 camera"), /V2 uses 5/));
  await t.test("duplicate ID", () => fails(swap("[K2]", "[K1]"), /K1 is used twice/));
  await t.test("ID in the wrong section", () => fails(swap("[K2]", "[R3]"), /KEEP line needs an ID/));
  await t.test("unknown mode", () => fails(swap("MODE: max", "MODE: rich"), /MODE must be/));
  await t.test("mode without evidence", () => fails(swap('MODE: max << "swarm it"', "MODE: budget"), /needs the user's words/));
  await t.test("missing goal", () => fails(swap("GOAL\nMake the car feel heavier without changing its top speed.", ""), /GOAL is missing/));
  await t.test("ignored line without a quote", () => fails(swap(' << "chat stop saying delete the map"', ""), /IGNORED line has no quote/));
});

test("omissions are reported", async (t) => {
  await t.test("dropped exclusion", () => {
    const line = '[K1] Leave the top speed as it is. << "don\'t touch the top speed"\n';
    warns(check(RANT, GOOD.replace(line, "").replace("(R1, K1)", "(R1)")), /don't touch the top speed/);
  });
  await t.test("dropped working limit", () => warns(check(RANT, GOOD.replace('[L2] Run only one build at a time. << "one build at a time"\n', "")), /at a time/));
  await t.test("dropped number", () => warns(check("add five coins and a flag", 'GOAL\nx\nDO\n[R1] Add a flag. << "a flag"'), /number.*five/));
  await t.test("withdrawn number still used", () => warns(swap("Make two camera", "Make three camera"), /R2 still contains 3/));
  await t.test("task filed only as a question", () => {
    const rec = 'GOAL\nx\nKEEP\n[K1] Save this for later. << "that is for later"\nUNCLEAR\n[Q1] Which menu? << "keep going with the menu"';
    warns(check("that is for later. keep going with the menu", rec), /Q1 quotes "keep going with the menu", but no requirement does/);
  });
  await t.test("max mode words with no RUN line", () => warns(check(RANT, GOOD.replace('[L1] Use subagents for independent parts. << "swarm it"\n', "")), /Add a RUN line/));
  await t.test("unused part of the rant", () => {
    const res = check("get everyone on this. add a hat", 'GOAL\nx\nDO\n[R1] Add a hat. << "add a hat"');
    assert.deepEqual(res.leftOut, ["get everyone on this"]);
  });
  await t.test("ambiguous quote", () => warns(swap('"don\'t touch the top speed"', '"the top speed"'), /appears 2 times/));
});

test("setup lines are labeled as the translator's choice", () => {
  const rant = "make me a 3d driving game";
  const base = 'GOAL\nA driving game.\nDO\n[R1] Make a 3D driving game. << "make me a 3d driving game"\nSETUP\n';
  const ok = check(rant, base + "[S1] Use Three.js because the game should run in a browser.");
  assert.equal(ok.ok, true, ok.errors.join());
  assert.match(render(ok.receipt), /translator chose this, not the user[\s\S]*Three\.js/);
  fails(check(rant, base + '[S1] Use Three.js. << "3d driving game"'), /S1 quotes the user/);
  warns(check(rant, base + "[S1] Use Three.js."), /should say why/);
});

test("defaults are labeled as the translator's choice", () => {
  const rant = "make me a frog game with three lives";
  const base = 'GOAL\nA frog game.\nDO\n[R1] Make a frog game with three lives. << "make me a frog game with three lives"\nDEFAULTS\n';
  const ok = check(rant, base + "[D1] Falling off costs one of the three lives.\nCHECK\n[V1] Fall off: a life is lost. (D1)");
  assert.deepEqual([ok.errors, ok.warnings], [[], []]);
  assert.match(render(ok.receipt), /did not mention[\s\S]*Falling off costs/);
  assert.doesNotMatch(render(ok.receipt), /\[D1\]|\(D1\)/);
  fails(check(rant, base + '[D1] Three lives. << "three lives"'), /D1 quotes the user/);
  fails(check(rant, base + "[D1] Add 12 levels."), /D1 says 12, but the user never did/);
  fails(check(rant, base + "[D1] a\n[D2] b\n[D3] c\n[D4] d"), /DEFAULTS has more than 3/);
});

test("skills are tied to lines and labeled as the translator's choice", () => {
  const rant = "make me a 3d marble game";
  const base = 'GOAL\nA marble game.\nDO\n[R1] Make a 3D marble game. << "make me a 3d marble game"\nSKILLS\n';
  const ok = check(rant, base + "[T1] gamedev:threejs-scene-setup: 3D scene and loop. (R1)");
  assert.deepEqual([ok.errors, ok.warnings], [[], []]);
  assert.match(render(ok.receipt), /translator picked these[\s\S]*- gamedev:threejs-scene-setup: 3D scene and loop\.(\n|$)/);
  fails(check(rant, base + "[T1] threejs-scene-setup: 3D scene."), /T1 must end with/);
  fails(check(rant, base + "[T1] threejs-scene-setup: 3D scene. (R9)"), /T1 points to R9/);
  fails(check(rant, base + "[T1] Use a good 3D skill. (R1)"), /exact name/);
  const two = "[T1] a-skill: x. (R1)\n[T2] b-skill: y. (R1)";
  assert.equal(check(rant, base + two).ok, true);
  fails(check(rant, "MODE: budget (set by user)\n" + base + two), /Budget mode allows one skill/);
});

test("invented tuning is reported", () => {
  const rant = "the jump is floaty, I want it snappy";
  const rec = (s) => `GOAL\nx\nDO\n[R1] ${s} << "the jump is floaty, I want it snappy"`;
  // Wording from the Haiku mini-game prompts.
  warns(check(rant, rec("Jump feels snappy: short hang time, quick fall, no floaty arc.")), /R1 says how[\s\S]*hang time/);
  warns(check(rant, rec("Make jumps snappy: quick rise, quick fall.")), /quick rise/);
  warns(check(rant, rec("Make the jump feel snappy, not floaty (low hang time).")), /hang time/);
  assert.deepEqual(check(rant, rec("Make the jump feel snappy, not floaty (jump feel).")).warnings, []);
  assert.deepEqual(check("turn the gravity down", 'GOAL\nx\nDO\n[R1] Lower the gravity. << "turn the gravity down"').warnings, []);
});

test("too many checks are reported", () => {
  const more = ["3", "4"].map((n) => `[V${n}] The map is still there. (K2)\n`).join("");
  warns(swap("\nIGNORED", `${more}\nIGNORED`), /CHECK has more than 3/);
});

test("the clean prompt leaves out quotes, ignored lines and ideas", () => {
  const out = render(check(RANT, GOOD).receipt);
  for (const s of ["soap bar", "<<", "delete the map", "suspension", "three", "[R1]", "(R1"]) assert.ok(!out.includes(s), s);
  for (const s of ["two camera options", "Leave the top speed", "Run only one build", "different angles", MODES.max[0]]) assert.ok(out.includes(s), s);
});

test("modes add their own working rules", () => {
  const r = (m) => render(check("fix the bug", `${m}GOAL\nFix it.\nDO\n[R1] Fix the bug. << "fix the bug"`).receipt);
  assert.ok(r("MODE: budget (set by user)\n").includes(MODES.budget[0]));
  assert.ok(r("").includes(MODES.balanced[0]));
});

test("quotes ignore case, apostrophe style, punctuation and line breaks", () => {
  const rec = (q) => `GOAL\nx\nDO\n[R1] Leave the menu. << "${q}"`;
  assert.equal(check("DON’T  touch\nthe menu!!", rec("don't touch the menu")).ok, true);
  assert.equal(check("add a jump, um, and then a dash", rec("add a jump ... a dash")).ok, true);
  assert.equal(check("add a dash and then a jump", rec("a jump ... a dash")).ok, false);
});

test("numbers", () => {
  const v = (s) => numbers(tokenize(s)).map((x) => x.value);
  assert.deepEqual(v("twenty five coins, 1,000 trees and 2.5 seconds"), [25, 1000, 2.5]);
  assert.deepEqual(v("two hundred, twice as tall, 30%"), [200, 2, 30]);
  assert.deepEqual(v("a 3D game in UE5"), []);
  assert.equal(check("one render at a time", 'GOAL\nx\nRUN\n[L1] Run 1 render at a time. << "one render at a time"').ok, true);
  assert.equal(check("two enemies", 'GOAL\nx\nDO\n[R1] Add 2 enemies. << "two enemies"').ok, true);
});

test("the rant is compared with what the user typed", () => {
  const log = [
    { type: "user", message: { content: "<command-args>make it blue, no, red</command-args>" } },
    { type: "assistant", message: { content: [{ type: "text", text: "make it green" }] } },
    { type: "user", isMeta: true, message: { content: "make it purple" } },
    { type: "user", message: { content: [{ type: "tool_result", content: "make it orange" }] } },
    { type: "user", message: { content: [{ type: "text", text: "also add a hat" }] } },
  ].map((x) => JSON.stringify(x)).join("\n");
  assert.equal(matchesSession("make it blue, no, red", log), true);
  assert.equal(matchesSession("make it blue, no, red\n---\nalso add a hat", log), true);
  for (const s of ["make it blue, red", "make it green", "make it purple", "make it orange", ""]) assert.equal(matchesSession(s, log), false, s);
});

test("command line", () => {
  const dir = mkdtempSync(join(tmpdir(), "xqcite-"));
  try {
    mkdirSync(join(dir, "projects", "p"), { recursive: true });
    writeFileSync(join(dir, "projects", "p", "abc-1.jsonl"), JSON.stringify({ type: "user", message: { content: `/xqcite ${RANT}` } }));
    const run = (input, ...args) => spawnSync(process.execPath, [SCRIPT, ...args], { input, encoding: "utf8", env: { ...process.env, CLAUDE_CONFIG_DIR: dir } });
    const good = run(`${RANT}\n=== RECEIPT ===\n${GOOD}`, "--session", "abc-1");
    assert.equal(good.status, 0, good.stdout + good.stderr);
    assert.match(good.stdout, /matches what the user typed[\s\S]*CLEAN PROMPT/);
    const altered = run(`${RANT} please\n=== RECEIPT ===\n${GOOD}`, "--session", "abc-1");
    assert.match(altered.stdout, /DOES NOT MATCH/);
    const bad = run(`${RANT}\n=== RECEIPT ===\n${GOOD.replace("make the car feel heavy", "add rockets")}`);
    assert.equal(bad.status, 1);
    assert.doesNotMatch(bad.stdout, /CLEAN PROMPT/);
    assert.match(bad.stdout, /not independently confirmed/);
    assert.equal(run("no divider").status, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

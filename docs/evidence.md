# Stage 1 evidence

Checked 23 December 2026.

**How to read this.** Everything about the streams comes from machine transcripts. No audio or video was played, and no prompt field was seen. "Said" therefore means "the transcript says". What was finally sent to an agent, and what the agent did, remains unknown unless stated. Speaker labels are missing or unreliable.

## Is the idea already taken?

The code and instruction files of 11 public projects were downloaded and read or searched for source tracing and checks. None were run.

| Project (commit) | Relevant finding |
|---|---|
| [DhruvHKumar/xqc-prompt-translator](https://github.com/DhruvHKumar/xqc-prompt-translator) (`2f59867edb53`) | **Closest match.** Shows the original phrase behind each rewritten phrase and lets the user revert it. The "original" text comes from the model and is not checked against the input. Nothing found that checks for dropped limits or revised decisions. |
| [iskshadow195563/mega-xqc-prompt](https://github.com/iskshadow195563/mega-xqc-prompt) (`bdb9d4e15ab2`) | Checks that numbers, paths, URLs and code survive, and detects six kinds of limit. It turns normal prompts into xQc style, which is the opposite direction. |
| [rhsiun/xqc-mode](https://github.com/rhsiun/xqc-mode) (`9d8f2b4a65f4`) | Tests that facts survive when writing xQc style. Also translates back to a clean prompt, with thorough written rules. No source links found in that output. |
| [RizgarOzan/xqc-rage-translator](https://github.com/RizgarOzan/xqc-rage-translator) (`8d996b1456b1`) | Tells the model that each line must trace back to the user. No script enforces it. |
| [VedSoni-dev/XQCtranslator](https://github.com/VedSoni-dev/XQCtranslator) (`750217224cb3`) | Keyword glossary plus a script that suggests terms. |
| [lucifertrj/xqcstack](https://github.com/lucifertrj/xqcstack) (`ec3996528766`) | Automated evals for its own skills, including a translator case. |
| [wxshen-dev/xqc-skills](https://github.com/wxshen-dev/xqc-skills) (`0f42c21bbcee`) | Forty behavior cases for its own skills. |

Also searched: `beaucarnes/prompt-like-xqc`, `FGTCA/xqc-skill`, `Ouya-Dickson/xqc-prompt-playbook` and `xiaoyuzhao201-ops/xqc-translator`.

**Verdict: the gap is real but narrower than first written.** Showing source phrases, translating slang into developer terms and shipping evals have all been done separately. Not found anywhere: a rant-to-prompt translator that links each *requirement* to the user's words, verifies those links with code, and warns about limits it left out.

Beginner keywords are a useful feature but not a unique one. The test of value is whether they help a cheaper model build the right thing.

## Which recordings overlap

Matched by shared six-word phrases, then checked by reading.

| Brief source | Parent broadcast | Confidence |
|---|---|---|
| A, AI coaching and racing game | 13 December, Twitch `2957890644`. The translator idea is at 04:58:43. | High |
| B, I Vibe Coded My Own Roblox Game | No match in the archive. It may come from 8 December, which the archive does not include. | Unknown |
| C, My AI Roblox Game is Getting GOOD | 9 December, Twitch `2954257006`. More than 5,000 phrase matches in order. | High |
| D, swarm handoff clip | 11 December, `2956082200`, at 06:46:41 on the Kick replay clock. | High |
| E, Twitch replay | 21 December, `2965387318` | Given |

The 10 December Kick and Twitch files are the same broadcast. The upload `fPypzNCJI0Y` is cut from it.

**Split.** Development uses 9, 11, 13 and 21 December plus source B. Held-out cases use 10, 15, 16, 17 and 19 December.

## Audit of the key cases

| Case | Result | What changes |
|---|---|---|
| Translator idea, A 31:46 | Confirmed | The line begins "What if", so it is an idea and not a tool he built. At 34:39 a guest describes a rewriting workflow. Neither shows support for this project. |
| 06, one prototype at a time | Confirmed in the edit, **missing from the full-stream transcript** | The edit's captions include the PC limit. The full-stream transcript has no text from 05:51:19 to 05:51:28, where it would fall. A transcription gap is likely, but the audio should be checked before this is used in public. |
| 12, core loop | Confirmed, with a missing detail | One plant is carried by hand. A bike has one slot and cars have several. |
| 13, zombies | Confirmed | "We'll work on it after" is followed by "Actually", then five waves. The tutorial stays deferred. |
| 16, building scale | Confirmed | Buildings about twice the size, more space, map reduced by 30%. He says "the entire scale of the map", then "on the inside", so asking is right. He also says to stop cosmetic work, which the brief understates. |
| 17, swarm definition | Confirmed | A definition, not a task. Whether the assistant remembered it is unknown. |
| 21, cheese game changes | Confirmed but **starts too late** | The request begins near 02:34:30. The brief misses side wobble, equal speed in reverse and camera-relative movement. |

## Slang

Counts are machine-transcript matches across nine full broadcasts, including other speakers and ordinary uses. They show rough familiarity, not exact frequency.

| Phrase | Matches | Meaning | Status | Leave alone when |
|---|---|---|---|---|
| swarm | 598 | Use several subagents | Defined on 10 December (05:19) and 11 December (06:47) | It describes enemies or animals |
| zerg | 54 | "Swarming times 10" | Defined on 13 December (00:13 and 01:59). On 15 December (08:27) he also sets a limit of 128 agents | It refers to StarCraft |
| cook | 670, including the 35 "overcook" matches | Work hard on it, or let work continue | Inferred. "Let him cook" often means wait | It is food, praise, or "cooked" meaning broken |
| overcook | 35 | Do more, or add more, than was wanted | Inferred, e.g. 9 December (03:33) | It describes existing work and requests no change |
| yoink | 23 | As a skill: copy a reference and compare until no difference is found | Defined on 21 December (02:15). Earlier uses just mean "take" | It is used in the ordinary sense |
| observe | 9 | As a skill: fetch a linked video and analyze it | Defined on 21 December (02:14) | It just means "watch" |
| git it | 1, plus "git this" once | Save in version control | Inferred, 17 and 19 December | It is a transcription of "get it" |

The meanings do change. "Swarm" came first, and he introduced "zerg" because he wanted something stronger. "Yoink" became a named skill only later. A translator should therefore prefer the user's own latest definition over a built-in one.

The literal request behind "zerg" could be very expensive. Any agent limit or budget the user gives always wins.

## Held-out cases

[`evals/cases/heldout.json`](../evals/cases/heldout.json) has 16 cases from five broadcasts. They cover corrections, full reversals, late limits, chat interference, dictation errors, exact numbers, deferrals and missing images. [`controls.json`](../evals/cases/controls.json) has four clear requests that should not be rewritten.

The passages are not stored here because the archive has no detected license. `node evals/fetch-inputs.mjs` downloads them from a fixed commit. All 16 passed their phrase check.

## Limits

- Cases were chosen because they are instructive. They cannot show how often a problem occurs.
- The same assistant wrote the checklists and will build the skill, so it has seen the held-out cases. They must not be used as examples or for tuning, and a person should review the checklists.
- Some checklist items involve judgment, especially who is speaking.
- Case 06 needs a listen before it appears in public material.

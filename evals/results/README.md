# Stage 2 results

23 December 2026. Fresh Claude Code 2.1.356 sessions on Windows, each in an empty folder.

These are **development runs**. The skill was changed after reading them, and the same assistant wrote the skill and judged the output. They show that it works and where it failed. They do not show that it beats a simpler prompt. The held-out cases have not been used.

| Round | Runs | What went wrong | Change made |
|---|---|---|---|
| v1 | 9 Haiku, 4 Opus | Haiku started building before a "go" (N1). Methods appeared as requirements (T4, car). Two messy requests were passed through as clear (T3, T6). The checker rejected "1" when the quote said "one" | Clearer rules for starting, requirements and pass-through. Number check fixed |
| v2 | 12 Haiku, 3 Opus | Haiku turned "keep going with the menu" into a question, so the task was lost (T6). The checker passed it | The checker warns when a request is quoted only as a question or mode |
| v3 | 9 Haiku, 2 Opus | One of two T2 runs on Haiku chose budget mode because the laptop was dying, and turned "get everyone on this" into a question | Computer load separated from budget. The checker lists unused parts of the rant |
| v4 | 15 Haiku, 3 Opus | No lost requirement, wrong count or early start found in 18 runs. Some lines repeat each other, and one N1 run inferred "no install step" | None |

**Cost at API list prices:** about $0.006 per translation on Haiku 5.5 and $0.19 on Opus 5.6, including the cost of starting a session. All rounds together, including one early trial, came to about $2.60. A paid plan counts usage differently.

**Not tested:** Codex, macOS, Linux, languages other than English, very long rants, and corrections made after the first receipt.

Each JSON file holds the input, the full reply and the checker output. The account name has been replaced with "user".

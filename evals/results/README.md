# Practice translations

23 December 2026. Fresh Claude Code 2.1.356 sessions on Windows, each in an empty folder.

These are **development runs**. The skill was changed after reading them, and the same assistant wrote the skill and judged the output. They show that it works and where it failed. They do not show that it beats a simpler prompt. The held-out cases have not been used.

| Round | Runs | What went wrong | Change made |
|---|---|---|---|
| v1 | 9 Haiku, 4 Opus | Haiku started building before a "go" (N1). Methods appeared as requirements (T4, car). Two messy requests were passed through as clear (T3, T6). The checker rejected "1" when the quote said "one" | Clearer rules for starting, requirements and pass-through. Number check fixed |
| v2 | 12 Haiku, 3 Opus | Haiku turned "keep going with the menu" into a question, so the task was lost (T6). The checker passed it | The checker warns when a request is quoted only as a question or mode |
| v3 | 9 Haiku, 2 Opus | One of two T2 runs on Haiku chose budget mode because the laptop was dying, and turned "get everyone on this" into a question | Computer load separated from budget. The checker lists unused parts of the rant |
| v4 | 15 Haiku, 3 Opus | No lost requirement, wrong count or early start found in 18 runs. Some lines repeat each other, and one N1 run inferred "no install step" | None until the mini-game tests |
| v5 | 19 Haiku | First runs of 0.2.0, with DEFAULTS. Two of three frog receipts did not settle what a fall costs. One hid "low hang time" in brackets, one skateboard default added a distance counter, and one receipt had five checks | Failures come first in DEFAULTS. The checker reads brackets and warns about more than three checks |
| v6 | 17 Haiku, 3 Opus | Falls were settled in every frog run. In two Haiku runs, a line was edited after the last check, so the receipt shown did not match the checked one. One N3 default added an Undo button | The receipt shown must be the last one checked. The feature rule names undo buttons |
| v7 | 12 Haiku, on frog, N1, N3 and T1 | Every receipt shown matched the checked one, falls were settled in all three frog runs, and no default added a feature | Reading the v6 files showed that one T4 run had searched the computer outside its folder. The skill now looks only inside the current folder |
| v8 | 6 Haiku, on T3, T4 and car | No run looked outside its folder, and all asked where the project was. One T4 run turned the camera guess into a task to check it | None |
| v9 | 9 Haiku, 3 Opus | First runs of 0.3.0, which picks skills. With ten skills installed, the picks fitted the request and a small edit got none. With none installed, Haiku suggested nothing in three runs | The rule for suggesting a missing skill is more direct |
| v10 | 9 Haiku | All seven runs without a fitting skill installed suggested the right one with its link. With skills installed, N4 got three that fit and T3 got none. One N4 run described the plane as "slow to change direction", which the user never said | None |

**Cost at API list prices:** about $0.006 per translation on Haiku 5.5 and $0.19 on Opus 5.6, including the cost of starting a session. Rounds v1 to v4, including one early trial, came to about $2.60. Rounds v5 to v8 came to about $0.99. A paid plan counts usage differently.

**Not tested:** Codex, macOS, Linux, languages other than English, very long rants, and corrections made after the first receipt.

Each JSON file holds the input, the full reply and the checker output. The account name has been replaced with "user".

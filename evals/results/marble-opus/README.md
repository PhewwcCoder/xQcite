# 3D marble test, Opus 5.6

24 December 2026. The same rant, checklist, skills and rule as the [Haiku round](../marble-haiku/README.md), with two games per group.

**On Opus, all three groups came out about the same.**

| Average of 2 games | Raw rant | One-line cleanup | xQcite |
|---|---|---|---|
| Checklist, out of 17 | 17 | 16 | 17 |
| Rolling, 1 to 5 | 4.00 | 4.00 | 4.00 |
| Looks, 1 to 5 | 3.00 | 3.50 | 3.00 |
| Fun, 1 to 5 | 2.00 | 2.00 | 2.00 |
| All ratings, 1 to 5 | 3.00 | 3.17 | 3.00 |
| Time to translate | 0 s | 6 s | 44 s |
| Time to build | 413 s | 414 s | 411 s |
| Translate and build at API prices | $1.58 | $1.67 | $1.93 |

| Game | Made from | Checklist | Rolling | Looks | Fun | Skills loaded |
|---|---|---|---|---|---|---|
| 1 | xQcite | 17 | 4 | 4 | 2 | 4 |
| 2 | Raw rant | 17 | 4 | 3 | 2 | 4 |
| 3 | xQcite | 17 | 4 | 2 | 2 | 4 |
| 4 | Cleanup | 15 | 4 | 3 | 2 | 4 |
| 5 | Raw rant | 17 | 4 | 3 | 2 | 3 |
| 6 | Cleanup | 17 | 4 | 4 | 2 | 3 |

![Six Opus marble games in three columns: raw rant, one-line cleanup and xQcite, each with its game number and average rating](../../../assets/marble-opus.png)

Game 4 has a graphics error that leaves its sky and marble black.

## Both models together

| Average of 4 games | Raw rant | One-line cleanup | xQcite |
|---|---|---|---|
| All ratings, 1 to 5 | 2.92 | 3.08 | 2.58 |
| Checklist, out of 17 | 16.25 | 16.50 | 16.50 |

**xQcite did not help on this rant.** The rule written beforehand calls the result "mixed", because xQcite's checklist score was not lower than the others. But the rule also asked for a rating at least 0.5 above both groups, and xQcite's rating was the lowest of the three.

## Did the skill picks help?

No sign of it. Opus loaded three or four of the installed skills in every game, including the ones made from the raw rant. It chose them without being told, always from the same four that xQcite picked. On Haiku, one of the two xQcite builders loaded any of the picked skills.

## Limits

- This was one rant, two games per group on each model and one player, who owns the project. One bad game moves an average a lot.
- The assistant that wrote xQcite also wrote the rant and the checklist and scored the games. It read each game's code, and a game's choice of physics library could hint at which group it came from.
- One test driver played every game using the game's own keys and physics. It played with perfect timing, so "can be won" does not mean "easy to win".
- Bounce, speed and frame time were measured in Microsoft Edge on one Windows computer.

# Mini-game test, Opus 5.6

23 December 2026. The same frog-game rant, checklist and rule as the [Haiku round](../minigame-haiku/README.md), with two games per group. This round was planned after the Haiku result was known. xQcite had not been changed in between. The checklist scores and the player's ratings were saved before the key was opened.

**The two xQcite games had the highest average rating, but the test is too small to prove that xQcite caused it.** They also took longer and cost more to make.

| Average of 2 games | Raw rant | One-line cleanup | xQcite |
|---|---|---|---|
| Checklist, out of 11 | 11 | 11 | 11 |
| Jump feel, 1 to 5 | 2.50 | 3.00 | 3.50 |
| Looks, 1 to 5 | 2.00 | 2.50 | 3.00 |
| Fun, 1 to 5 | 2.00 | 3.00 | 3.00 |
| All ratings, 1 to 5 | 2.17 | 2.83 | 3.17 |
| Time to translate | 0 s | 3 s | 22 s |
| Time to build | 167 s | 145 s | 215 s |
| Translate and build at API prices | $0.61 | $0.56 | $0.96 |

| Game | Made from | Checklist | Jump | Looks | Fun | Full jump |
|---|---|---|---|---|---|---|
| 1 | Raw rant | 11 | 3 | 3 | 2 | 517 ms |
| 2 | Raw rant | 11 | 2 | 1 | 2 | 500 ms |
| 3 | xQcite | 11 | 3 | 3 | 3 | 550 ms |
| 4 | Cleanup | 11 | 3 | 3 | 3 | 567 ms |
| 5 | Cleanup | 11 | 3 | 2 | 3 | 483 ms |
| 6 | xQcite | 11 | 4 | 3 | 3 | 583 ms |

![Six Opus frog games in three columns: raw rant, one-line cleanup and xQcite, each with its game number and average rating](../../../assets/frog-opus.png)

**By the rule written beforehand, the result is mixed.** xQcite had the best rating, but it needed a checklist lead of at least 1 point. Every game got full marks, so no group could lead.

## Both rounds together

| Average of 5 games | Raw rant | One-line cleanup | xQcite |
|---|---|---|---|
| All ratings, 1 to 5 | 2.33 | 2.40 | 2.73 |

A lead of about a third of a point, from five games per group and one player, could be chance.

## What we learned

These points were noticed after seeing the results, so they are ideas to test, not findings.

- **Opus filled in what the rant forgot.** By its own build notes, falling into a pit costs a life in all six games, and an arrow points to the nearest coin in five. In the Haiku round, the player complained that a missed jump cost nothing and that the goal was unclear.
- **Added jump instructions did not help.** Some translations told the builder how to make the jump, such as "quick fall" or "almost no hang time". On Haiku, the three games made that way all got 2 for jump feel. xQcite's three prompts that only said "snappy, not floaty" got 4, 3 and 4 across both rounds.
- **xQcite's own word list suggested one of those instructions.** Its entry for "it feels floaty" said to make the fall faster.
- **The checklist is too easy.** It cannot separate good games from better ones on Opus.

## What changed in xQcite 0.2.0

- **DEFAULTS:** for something new, the receipt settles up to three things the user forgot, such as what a fall costs. They are marked as the translator's choice, and the user can change them.
- **The checker** warns when a requirement adds tuning words that the user never said.
- **The word list** now describes the feeling and leaves the method to the builder.

The new version has only been tested on [practice translations](../README.md). No games have been built with it yet.

## Limits

This was one rant, one kind of game, two games per group and one player, who owns the project. The assistant that wrote xQcite also wrote the rant and the checklist. A search bot reached every coin using each game's own physics, but the assistant did not play any game from start to finish.

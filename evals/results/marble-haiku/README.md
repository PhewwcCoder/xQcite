# 3D marble test, Haiku 5.5

24 December 2026. The same rant was turned into six 3D marble games: two from the raw rant, two after a one-line cleanup and two with xQcite 0.3.0. Every builder had the same ten skills installed. The [rant, checklist and rule](../../cases/marble.json) were written before any game was built, and the ratings and checklist scores were saved before the key was opened.

**The two xQcite games got the lowest ratings.** The result for both models together is on the [Opus page](../marble-opus/README.md#both-models-together).

| Average of 2 games | Raw rant | One-line cleanup | xQcite |
|---|---|---|---|
| Checklist, out of 17 | 15.5 | 17 | 16 |
| Rolling, 1 to 5 | 2.50 | 3.00 | 2.00 |
| Looks, 1 to 5 | 4.00 | 3.50 | 2.50 |
| Fun, 1 to 5 | 2.00 | 2.50 | 2.00 |
| All ratings, 1 to 5 | 2.83 | 3.00 | 2.17 |
| Time to translate | 0 s | 7 s | 65 s |
| Time to build | 398 s | 452 s | 362 s |
| Translate and build at API prices | $0.14 | $0.14 | $0.12 |

| Game | Made from | Checklist | Rolling | Looks | Fun | Skills loaded | What the test found |
|---|---|---|---|---|---|---|---|
| 1 | Raw rant | 15 | 3 | 4 | 3 | None | The hammers swing above the marble and never touch it. No moving platform |
| 2 | xQcite | 15 | 3 | 3 | 3 | 2 | The "platform" is a block that gets in the way. The camera whips round after a fall |
| 3 | Cleanup | 17 | 4 | 4 | 3 | None | Nothing |
| 4 | Raw rant | 16 | 2 | 4 | 1 | None | No moving platform. The left and right keys are swapped |
| 5 | Cleanup | 17 | 2 | 3 | 2 | None | The moving platform is very hard to roll off |
| 6 | xQcite | 17 | 1 | 2 | 1 | None | The push force builds up and throws the marble off the track |

![Six Haiku marble games in three columns: raw rant, one-line cleanup and xQcite, each with its game number and average rating](../../../assets/marble-haiku.png)

## What went wrong with xQcite

- **It chose a harder tool.** Both xQcite prompts told Haiku to use the Rapier physics library, which nobody asked for. In game 6, Haiku added a push on every step and never cleared it, so the force kept growing. The other five games used simple physics written by hand and avoided that bug.
- **Its skill picks were mostly ignored.** Both prompts named four skills. One builder loaded two of them and the other loaded none.

These points were noticed after the key was opened, so they are ideas to test, not findings.

## A weak spot in the checklist

Game 6 got full marks and the worst rating. A test driver could win it, but only because it knew the hidden force and corrected it 60 times a second. A person can't do that. The checklist was fixed in advance, so the score stands.

See the [Opus page](../marble-opus/README.md#limits) for the limits of this test.

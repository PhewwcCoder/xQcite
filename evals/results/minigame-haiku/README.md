# Mini-game test, Haiku 5.5

23 December 2026. One invented rant for a small frog game, built three times each from the raw rant, a one-line cleanup and xQcite. The [rant, checklist and rule](../../cases/minigame.json) were written before any game existed. The checklist scores and the player's ratings were saved before the key was opened.

**xQcite showed no clear advantage.** It led the checklist by a third of a point, tied with the raw rant on player ratings, and added about 33 seconds per game.

| Average of 3 games | Raw rant | One-line cleanup | xQcite |
|---|---|---|---|
| Checklist, out of 11 | 10.67 | 10.67 | 11.00 |
| Jump feel, 1 to 5 | 3.00 | 2.00 | 2.67 |
| Looks, 1 to 5 | 2.33 | 2.67 | 3.00 |
| Fun, 1 to 5 | 2.00 | 1.67 | 1.67 |
| All ratings, 1 to 5 | 2.44 | 2.11 | 2.44 |
| Time to translate | 0 s | 4 s | 33 s |
| Time to build | 150 s | 133 s | 136 s |

| Game | Made from | Checklist | Jump | Looks | Fun | Full jump | Player's note |
|---|---|---|---|---|---|---|---|
| 1 | xQcite | 11 | 2 | 2 | 1 | 517 ms | after missing jump, no point deduction |
| 2 | Cleanup | 10 | 3 | 3 | 2 | 733 ms | the goal isnt clear |
| 3 | Raw rant | 11 | 3 | 2 | 2 | 550 ms | collision and the obstackles weirdly positioned |
| 4 | Raw rant | 11 | 3 | 3 | 2 | 583 ms | |
| 5 | xQcite | 11 | 4 | 4 | 3 | 700 ms | |
| 6 | Cleanup | 11 | 2 | 3 | 2 | 683 ms | |
| 7 | xQcite | 11 | 2 | 3 | 1 | 450 ms | |
| 8 | Raw rant | 10 | 3 | 2 | 2 | 717 ms | |
| 9 | Cleanup | 11 | 1 | 2 | 1 | 683 ms | |

![Nine Haiku frog games in three columns: raw rant, one-line cleanup and xQcite, each with its game number and average rating](../../../assets/frog-haiku.png)

**By the rule written beforehand, the result is mixed.** xQcite needed a checklist lead of at least 1 point and did not get it. Its rating was not lower than the others, but only because it tied with the raw rant.

## What we learned

- Haiku understood this rant without help. All nine games kept the three lives, the ten coins and every exclusion.
- The best-rated game and two of the three worst-rated games came from xQcite, so results varied a lot between runs.
- The checklist's jump rule did not predict how the jump felt. The two quickest jumps were rated 2, and the best-rated jump was exactly on the 0.7 second limit.
- In games 1 and 7, xQcite added jump details that the user never said, such as "almost no hang time". Its own rules forbid that. Those games were rated lower than game 5, which kept to "snappy, not floaty". Three games are too few to say that this was the cause.
- The player's complaints were about things the rant never settled: what happens after a fall, how clear the goal is and where the obstacles go.

## Limits

This was one rant, one kind of game, one model, three games per group and one player, who owns the project. The assistant that wrote xQcite also wrote the rant and the checklist. The assistant did not play any game from start to finish.

# Card: testing

Use when the user reports a bug, asks for proof, or the work is risky. This card can improve wording, CHECK lines and IDEAS. It cannot add requirements.

**Write checks a beginner can do.** Say what to do and what they should see: "Press Space twice in the air. The player jumps once." Avoid checks that only say "tests pass".

**Match the check to the request**

| Request | Check |
|---|---|
| Fix a bug | Follow the steps that caused it and confirm it no longer happens |
| Add something | Use it once normally and once in an unusual way |
| Change a value | Compare before and after |
| Leave something alone | Confirm that it still behaves the same |
| Make it faster | Measure the same action before and after |
| Exact count | Count them |

**If the cause is unknown**, the requirement is to reproduce and explain the problem before fixing it. A guess such as "maybe it's the camera" is somewhere to look, not the answer.

**For browser games**, start the game, use the main controls, lose or finish, then restart. Look at the screen as well as the code because drawing errors may not appear in tests.

**Possible ideas**
- Add a regression test for a repeated bug.
- Save a git checkpoint before a risky change.
- Add a debug control that jumps to a hard-to-reach state.

**If already installed**, the prompt can mention `game-playtest` for browser games.

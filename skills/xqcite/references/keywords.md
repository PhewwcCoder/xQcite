# Keywords: what people say and what developers call it

Read only the section that fits the request.

**How to use a keyword**

1. Use it when it names what the user described. Always keep their plain description beside it: "Fix the layout shift (the page jumps while loading)". If the keyword is wrong, the agent can still recover.
2. If two keywords could fit, do not choose silently. Say what to check first, or ask when the answer changes what gets built.
3. A keyword names a goal or a symptom. A cause or a technique the user did not ask for goes in IDEAS.
4. Skip the keyword if the plain words are already clear.

The last column shows the mistake to avoid.

## Games

| They say | Keyword | Tell the agent | Watch out |
|---|---|---|---|
| it freezes for a split second when I hit, and I like that | hit-stop | Pause the action briefly on impact | An unwanted freeze is a frame hitch |
| the hits feel weak | hit feedback, "juice" | Make impacts read clearly through motion, sound and effects | Does not mean more damage |
| it feels floaty | jump feel | Make the jump feel snappy, not floaty | Do not say how. Gravity, fall speed and time in the air are tuning, so they go in IDEAS |
| the car feels like a soap bar | perceived weight, traction | Make the car feel heavier and grippier | Raising mass can change acceleration |
| it jumps late when I press the button | input latency | Reduce the delay between press and action | Could also be a slow animation start |
| I pressed jump just before landing and nothing happened | jump buffering | Remember a jump pressed shortly before landing | Not the same as coyote time |
| I ran off the edge and it wouldn't let me jump | coyote time | Allow a jump for a brief moment after leaving a ledge | Does not add a double jump |
| the camera is jerky when it follows me | camera smoothing, damping | Smooth the follow movement | Too much smoothing causes lag |
| the screen shakes too much | screen shake intensity | Reduce shake | "Reduce" does not mean remove |
| forward should be where I'm looking | camera-relative movement | Move relative to the camera's direction | Ask only if vehicles are involved |
| I go through walls when I'm fast | collision tunneling | Stop fast objects passing through solid ones | Slow objects doing it suggests missing collision |
| his feet slide around | foot sliding | Match the walk animation to the movement speed | Not an ice or friction request |
| the enemies walk into walls | pathfinding, navigation mesh | Make enemies route around obstacles | May be a collision problem |
| I can't tell when he's going to attack | attack telegraph | Show a clear warning before each attack | Does not mean slower damage |
| I can't get hit while dodging | invincibility frames | Ignore damage during the dodge | Limit it to the dodge |
| more guys the longer you last | difficulty scaling, wave spawning | Increase enemies over time | Numbers are for tuning unless given |
| just use boxes for now | blockout, greybox | Build the layout from simple shapes | No final art yet |

## Screens and websites

| They say | Keyword | Tell the agent | Watch out |
|---|---|---|---|
| the page jumps while it loads | layout shift (CLS) | Reserve space so content does not move | Scroll jumping is a different problem |
| it looks weird on my phone | responsive layout | Fix the layout at phone widths | Ask for a screenshot if the fault is unclear |
| the thing that pops up and blocks the page | modal dialog | Show it above the page until dismissed | A small temporary message is a toast |
| the little message that goes away by itself | toast notification | Show a brief message that dismisses itself | Errors people must act on should stay |
| grey boxes while it loads | skeleton loading state | Show placeholders shaped like the content | Not a spinner |
| it looks AI-made | generic visual design | Give it a specific visual direction and cut default decoration | Do not change what the page does |
| everything is squished together | spacing, visual hierarchy | Add space and make the main item stand out | Does not mean remove content |
| it stays at the top when I scroll | sticky header | Keep the header visible while scrolling | Check that it does not cover content |
| keeps loading more as I scroll | infinite scroll | Load more items near the end of the list | Pagination means separate pages |
| the button does it twice if I click fast | duplicate submission | Make repeated clicks run the action once | Payments also need protection on the server |

## Apps, accounts and data

| They say | Keyword | Tell the agent | Watch out |
|---|---|---|---|
| it keeps logging me out | session expiry | Find out why the session ends early, then fix it | Longer sessions affect security |
| only admins should see this | authorization, role-based access | Enforce the rule on the server and in the interface | Hiding a button is not enough |
| it forgets everything when I refresh | data persistence | Save the data so it survives a refresh | Ask if it must work across devices |
| remember the answer so it's faster | caching | Reuse earlier results | Decide when old results must refresh |
| it spins forever | hanging request, missing timeout | Find where it hangs, then show an error or retry | Could also be a loop in the page |
| it shows old stuff until I refresh | stale data | Update the view when the data changes | Could be caching |
| do it every night | scheduled job | Run it automatically at a set time | Confirm the time zone if it matters |
| works on my computer but not online | environment mismatch | Compare settings, versions and secrets between the two | Do not print secrets |
| two people changed it and one got lost | race condition, lost update | Stop simultaneous edits overwriting each other | |
| let me undo it | undo, soft delete | Make the action reversible | Ask how long items stay recoverable if it matters |

## AI features

| They say | Keyword | Tell the agent | Watch out |
|---|---|---|---|
| the AI makes stuff up | hallucination, grounding | Base answers on supplied sources and allow "I don't know" | Cannot be fully eliminated |
| make it know my documents | retrieval (RAG) | Find relevant passages and answer from them | A few short documents may fit in the prompt |
| it forgets what we said | conversation history, context | Include the earlier messages it needs | Memory across chats is a separate feature |
| let it actually do things | tool use | Give the model specific actions to call | Risky actions need approval |
| make it answer in the same shape every time | structured output | Return data that matches a fixed schema | |

## Working with the agent

| They say | Keyword | Tell the agent | Watch out |
|---|---|---|---|
| save it so we can go back | git commit, checkpoint | Commit the current working state locally | Does not mean push |
| put it back how it was | revert | Restore the named change only | Ask before discarding other work |
| clean up the code but don't change anything | refactor | Improve structure and keep behavior the same | No new features |
| it broke something that worked before | regression | Find what changed, fix it and add a test | |
| make sure it actually works | verification | Run it and report what was checked | Say what was not tested |
| just do a quick rough one | prototype | Build the smallest version that can be tried | Skip polish |
| find out why before you touch it | root-cause diagnosis | Reproduce and explain the problem first | No edits until that is done |

# Card: game feel

Use for movement, vehicles, cameras, hits and physics. This card can improve wording, DEFAULTS, CHECK lines and IDEAS. It cannot add requirements.

**Separate the feeling from the cause**

| Complaint | Could be |
|---|---|
| Heavy or floaty | Gravity, acceleration, traction, animation, camera or sound |
| Laggy | Slow input, low frame rate, a long animation start or a late camera |
| Jittery | Physics and drawing running at different rates, or the camera moving before its target |
| Hits feel weak | Unclear timing, no reaction from the target, or missing sound |
| Too hard to control | Speed, turning, camera view or unclear feedback |

Keep the complaint as the requirement. Put likely causes in IDEAS, in the order they should be checked.

**Protect what the user likes.** If they like the speed, jump height or map, make it a KEEP line. Weight and speed are often linked, so CHECK should test both.

**Often forgotten in a new game.** Settle these in DEFAULTS if the rant does not:
- What a mistake costs, such as a fall, a crash or running out of time, and where the player comes back.
- How the player sees the goal and their progress without being told.
- That obstacles can be seen in time and avoided.

**Useful checks**
- Play the changed action and compare it with the version before.
- Confirm that protected values, such as top speed, are unchanged.
- Hold and tap the control, and try it at low and high speed.
- For a camera, turn quickly and stand near a wall.
- For a hit, turn the sound off and see if it still reads.

**Possible ideas**
- Show weight through suspension, body roll and camera before changing mass.
- Give small, medium and large events different amounts of feedback.
- Offer settings to reduce shake and flashing.
- Put uncertain values in a small tuning panel.

**If already installed**, the prompt can mention `game-feel`, `camera-systems` or `physics-tuning` from GameDev Agent Skills.

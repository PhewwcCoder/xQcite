# Which agent skill fits

A skill is a set of instructions that the coding agent can load. Use this to match a request to a skill, or to suggest one that is missing.

| When they want | Skill | From |
|---|---|---|
| A 3D browser game or scene | `threejs-scene-setup`, plus `threejs-materials-lighting` if the look matters | GameDev |
| A 2D browser game too big for one simple file | `phaser-core` | GameDev |
| Something to feel heavy, not float, or stop shaking and passing through walls | `physics-tuning` | GameDev |
| Hits, landings and impacts with more punch | `game-feel` | GameDev |
| A camera that follows well or stops making them dizzy | `camera-systems` | GameDev |
| A browser game tested by playing it | `web-game-playtest` | GameDev |
| A page or app that does not look AI-made | `unslop` | unslop |
| A video, animation or captions | `hyperframes` | HyperFrames |
| An agent that keeps changes small and does not guess, on any coding job | `karpathy-guidelines` | Karpathy |

**Do not match on one word.** `unslop` is for pages, apps and menus, not for the look of a game world. `hyperframes` makes video files, not games. An engine skill is wrong for a project that uses another engine.

**Where they come from**

- GameDev: https://github.com/gamedev-skills/awesome-gamedev-agent-skills
- unslop: https://github.com/heydamir/unslop
- HyperFrames: https://github.com/heygen-com/hyperframes
- Karpathy: https://github.com/multica-ai/andrej-karpathy-skills

![xQcite turns a messy rant into a receipt that links every requirement to the speaker's exact words](assets/banner.svg)

**xQcite turns a messy, spoken or rage-typed request into a clean developer prompt.** It finds the right technical words, keeps your numbers and limits, and shows which of your words each requirement came from. Then it waits for your go before building anything.

It is a skill for [Claude Code](https://code.claude.com/docs/en/overview), made for beginners who know what they want but not what it's called.

[Install](#install) · [Use it](#use-it) · [Modes](#modes) · [Skills](#skill-picking) · [Test results](#does-it-work) · [Limits](#known-limits)

## Before and after

**You say:**

> okay so make the car feel heavy, like right now it feels like a soap bar. don't touch the top speed, I like the top speed. um give me three camera options. actually no, two. chat stop saying delete the map, we're not deleting the map. and swarm it but one build at a time, my PC is gonna blow up

**Your coding agent gets:**

```text
Goal: Make the existing car feel heavy instead of slippery, and add two camera options.

Build:
1. Make the car feel heavy (perceived weight), not slippery like a bar of soap (low traction feel).
2. Provide two camera options.

Keep, avoid or leave for later:
- Leave the car's top speed unchanged.
- Keep the map; do not delete it.

How to work:
- Use subagents (helpers working in parallel).
- Run only one build at a time, because the PC is struggling.
...
```

Three cameras became two, chat's "delete the map" was ignored, and "swarm it" did not cancel "one build at a time".

<details>
<summary><b>See the receipt behind it</b></summary>

```text
DO
[R1] Make the car feel heavy (perceived weight), not slippery like a bar of soap (low traction feel). << "make the car feel heavy, like right now it feels like a soap bar"
[R2] Provide two camera options. << "camera options. actually no, two"

KEEP
[K1] Leave the car's top speed unchanged. << "don't touch the top speed"
[K2] Keep the map; do not delete it. << "we're not deleting the map"

RUN
[L1] Use subagents (helpers working in parallel). << "swarm it"
[L2] Run only one build at a time, because the PC is struggling. << "one build at a time, my PC is gonna blow up"

CHANGED
"three camera options" -> R2

IGNORED
Chat's suggestion to delete the map. << "delete the map"
```

</details>

The rant is an invented test case. The output is an excerpt from a [saved Opus 5.6 run](evals/results/dev-v4-opus/car.json).

## Install

You need [Claude Code](https://code.claude.com/docs/en/overview), Git and [Node.js](https://nodejs.org) 18 or newer.

**Windows (PowerShell)**

```powershell
git clone https://github.com/PhewwcCoder/xQcite.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse -Force xQcite\skills\xqcite "$HOME\.claude\skills\"
```

**macOS or Linux** (not tested yet)

```bash
git clone https://github.com/PhewwcCoder/xQcite.git
mkdir -p ~/.claude/skills
cp -R xQcite/skills/xqcite ~/.claude/skills/
```

Then start a new Claude Code session. To update later, run `git pull` inside the `xQcite` folder and copy the skill again.

## Use it

Type `/xqcite` and then your rant. Typos, swearing and changes of mind are fine.

```text
/xqcite bro just build me this game, a little guy on a skateboard going down a mountain in 3d and you dodge trees, no menus or anything
```

You get the receipt, any question that matters, and three choices: run it, change it or copy the clean prompt.

| Type this | What happens |
|---|---|
| `/xqcite <rant>` | Translates, then waits for you |
| `/xqcite run <rant>` | Translates, then starts working |
| `/xqcite budget <rant>` | Forces budget mode |
| `/xqcite max <rant>` | Forces max mode |

If you speak your prompts, use any dictation tool and paste the text.

## Modes

xQcite picks a mode from what you say. It never guesses how much money you have.

| Mode | You say something like | The agent is told to |
|---|---|---|
| **budget** | "cheap plan", "don't burn my tokens" | Work in one thread and make the smallest change that does the job |
| **balanced** | Nothing about effort or cost | Work with normal care |
| **max** | "swarm it", "get everyone on this" | Use subagents and a separate reviewer |

Your own limits always win. For a brand-new project, xQcite also suggests a light set of tools and settles up to three things you forgot to mention, such as what happens when you fall. It marks these as its own choices, and you can change any of them.

## Skill picking

If you have agent skills installed, xQcite picks the ones that fit your rant and tells the agent to load them. If a good one is missing, it suggests it with a link. It never installs anything itself.

| You say something like | xQcite looks for |
|---|---|
| "actual 3D", "the camera makes me dizzy" | `threejs-scene-setup`, `camera-systems` from [GameDev Agent Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) |
| "it can't look like AI made it", for a page or app | [`unslop`](https://github.com/heydamir/unslop) |
| "make me a video" | [`hyperframes`](https://github.com/heygen-com/hyperframes) |
| "just fix the shadow under the menu" | Nothing. Small edits don't need a skill |

Budget mode picks one skill at most, because each one costs tokens to read. The [full list](skills/xqcite/references/skills.md) is short on purpose. Skills are other people's instructions, so look at one before you install it.

## How it works

1. **Read:** work out what you finally decided, including changes of mind.
2. **Translate:** add the developer words beside your plain ones.
3. **Write the receipt:** link each requirement to your exact words.
4. **Check:** a script tests the receipt, and the model fixes anything that fails.
5. **Review:** you read it and say go, change it or copy it.

The model does the understanding. A small [script](skills/xqcite/scripts/check.mjs) then checks its work:

- Every quote must appear in your rant.
- Numbers that you never said are rejected.
- Limits that look forgotten are flagged, along with words that no requirement used.
- Tuning words you never said, such as "gravity" or "hang time", are flagged.

The clean prompt is made from the checked receipt, so the two always match. The script runs on your computer and makes no network requests. It reads your local Claude Code session file to confirm that the rant it checks is the one you typed.

## Does it work?

**It keeps your requirements well, but it has not been shown to give better results.** In our newest test, the xQcite games got the lowest ratings. A one-line "clean this up" prompt was rated higher on both models, and it was faster.

We gave each model the same rant in three ways: raw, after a one-line cleanup and through xQcite. The games were scored and played without knowing which was which.

### 3D marble test, version 0.3.0

| Average player rating, 1 to 5 | Raw rant | One-line cleanup | xQcite |
|---|---|---|---|
| Haiku 5.5, 2 games each | 2.83 | 3.00 | 2.17 |
| Opus 5.6, 2 games each | 3.00 | 3.17 | 3.00 |

**All six Opus games**

![Six Opus marble games in three columns: raw rant, one-line cleanup and xQcite, each with its game number and average rating](assets/marble-opus.png)

**All six Haiku games**

![Six Haiku marble games in three columns: raw rant, one-line cleanup and xQcite, each with its game number and average rating](assets/marble-haiku.png)

- **What hurt:** xQcite told Haiku to use a physics library that nobody asked for. In one game, Haiku used it wrongly and the marble throws itself off the track.
- **Skill picking made no visible difference.** Opus loaded the same skills by itself, even from the raw rant. Haiku mostly ignored the picks.
- **Requirements:** on a 17-point checklist, the averages were 16.25, 16.50 and 16.50.

See every score for [Haiku](evals/results/marble-haiku/README.md) and [Opus](evals/results/marble-opus/README.md).

### Frog game test, version 0.1.0

| Average player rating, 1 to 5 | Raw rant | One-line cleanup | xQcite |
|---|---|---|---|
| Haiku 5.5, 3 games each | 2.44 | 2.11 | 2.44 |
| Opus 5.6, 2 games each | 2.17 | 2.83 | 3.17 |

Every group scored nearly full marks on the checklist. On Opus, translating and building with xQcite cost about 60% more than using the raw rant, at API prices. See every score for [Haiku](evals/results/minigame-haiku/README.md) and [Opus](evals/results/minigame-opus/README.md).

<details>
<summary><b>See all 15 frog games</b></summary>

![Six Opus frog games in three columns: raw rant, one-line cleanup and xQcite, each with its game number and average rating](assets/frog-opus.png)

![Nine Haiku frog games in three columns: raw rant, one-line cleanup and xQcite, each with its game number and average rating](assets/frog-haiku.png)

</details>

Both tests used one rant and one player, who owns the project, so the differences could be chance.

### Translation practice runs

| Practice with 0.2.0, 23 December 2026 | Haiku 5.5 | Opus 5.6 |
|---|---|---|
| Translations | 54 | 3 |
| Lost requirements, wrong counts or early starts found | 0 | 0 |
| Cost per translation at API prices | about $0.008 | about $0.19 |

Earlier rounds did fail, and the skill was changed to fix them. The assistant that wrote the skill also judged these runs, so treat them as a sign that it works, not as proof. The [results log](evals/results/README.md) has every failure and raw output.

## Known limits

- The script proves that a requirement has a source. It cannot prove that the source was understood correctly, so read the receipt.
- Codex, macOS, Linux, languages other than English and very long rants are untested.
- On cheaper models, the tools it suggests can make the result worse.
- If your request is short or already clear, you probably don't need this. A good model may understand it as it is.

## Project status

- [x] Study real stream prompts and earlier tools ([findings](docs/evidence.md))
- [x] Skill, checker, modes and developer word list
- [x] Mini-game tests on [Haiku](evals/results/minigame-haiku/README.md) and [Opus](evals/results/minigame-opus/README.md): no clear advantage yet
- [x] Version 0.2.0: settles forgotten details and flags invented tuning
- [x] Version 0.3.0: picks agent skills that fit the request
- [ ] Police chase test of 0.2.0: games built, ratings to come
- [x] 3D marble test of 0.3.0 on [Haiku](evals/results/marble-haiku/README.md) and [Opus](evals/results/marble-opus/README.md): xQcite got the lowest ratings
- [ ] Stop choosing extra libraries that the user didn't ask for, then test again
- [ ] Comparison on longer, more confusing rants
- [ ] Interactive demo page
- [ ] Testing in Codex, macOS and Linux

## Contributing

The most useful thing you can send is a rant that xQcite got wrong. [Open an issue](https://github.com/PhewwcCoder/xQcite/issues) with the rant, the receipt and what you meant. Remove anything private first.

To run the checker's tests, use `npm test`. There is nothing to install.

## Credits and license

xQcite is an unofficial fan project. It is not affiliated with or endorsed by xQc. Sources and earlier projects are listed in [CREDITS.md](CREDITS.md).

[MIT License](LICENSE)

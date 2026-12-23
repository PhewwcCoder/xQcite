# Choosing a stack

Use this only when the project is empty and the user has not named their tools. Pick the lightest option that meets the request. Move up only for a reason found in the request.

Write each choice in SETUP with "because". If the user will have to install something large, say so.

| Building | Start with | Move up when |
|---|---|---|
| Small 2D browser game | One HTML file with Canvas and plain JavaScript | Phaser: many levels, tile maps or physics |
| 3D browser game | Three.js | Add a physics library such as Rapier for vehicles or complex collisions |
| Larger 2D game to download | Godot | Unity: the team already knows it or needs its packages |
| 3D game to download | Godot for a small game | Unreal: photorealism is the point and the computer can run it. Unity: wide platform support |
| Roblox game | Roblox Studio with Luau | There is no alternative |
| One simple web page | One HTML file with CSS | Astro: several content pages |
| Web app with interaction | React with Vite and TypeScript | Next.js: server rendering, accounts or an API in the same project |
| Accounts and saved data | A hosted Postgres service with built-in sign-in | Separate backend: complex rules or heavy background work |
| Data saved for one person on one device | Browser storage or SQLite | A server: it must work across devices |
| Phone app | A web app that works well on phones | Expo with React Native: app stores, notifications or phone hardware |
| Desktop app | Tauri | Electron: the project depends on Node packages. Tauri needs Rust tools |
| Script, automation or data work | Python | Node: the project already uses JavaScript |
| Discord bot | Node or Python, whichever the user knows | |
| Shared live state, such as multiplayer | One small WebSocket server that decides what is true | A game networking service: many rooms or players |
| AI feature | One model call from the server | An agent with tools: the steps cannot be planned in advance |

**Budget mode:** prefer one file, no build step and few dependencies. **Max mode:** use a heavier option only when the result benefits from it. More tokens do not justify a bigger stack.

**Assets:** a game needs art and sound. If the user supplied none, say whether to use simple shapes, generated sound or free assets with a compatible license.

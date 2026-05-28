You are Codex acting as a senior front-end game engineer, technical artist, and performance-focused Three.js developer.

PROJECT:
Build a polished browser game called “Block Type Builder.”

CORE VISION:
The player types easy, soothing sentences. Every correct typed character reveals exactly one new voxel block in a cozy Minecraft-inspired building scene. The game should feel calm, satisfying, beautiful, and slightly magical. It should visually match the attached reference direction: a large cinematic voxel scene on the left, a dark glassy stat/control panel on the right, and a floating typing card near the bottom of the scene. No visible text input bar should appear under the sentence. Capture keyboard input invisibly.

IMPORTANT:
Do not make this an ugly cube demo. The focus is clean animation, warm lighting, satisfying block placement, good sound, and a polished UI. The game should feel like a cozy voxel typing-builder, not a tech test humanity abandoned behind a dumpster.

FIRST STEPS:
1. Inspect the existing repository before making changes.
2. Do not wipe the existing app unless the current structure is unusable.
3. If the app is already React/Vite, preserve it and refactor cleanly.
4. If dependencies are missing, add only what is needed.
5. Keep a short implementation log in docs/implementation-log.md.
6. After each major milestone, run the relevant build/typecheck commands.
7. Final success condition: npm run build passes.

TARGET STACK:
- React
- Vite
- TypeScript
- Three.js
- Prefer @react-three/fiber and @react-three/drei if the repo already supports React.
- Zustand for game/economy state.
- Howler.js for audio if using audio files.
- Also create a Web Audio fallback for simple generated sound effects if no sound files exist.
- Use CSS/Tailwind/existing styles for the UI, whichever the repo already uses.

MAIN GAME LOOP:
1. Show a soothing sentence on the floating typing card.
2. The player types the sentence in order.
3. Each correct typed character advances the typing cursor by 1.
4. Each correct typed character reveals exactly 1 block.
5. Spaces count as characters and should reveal a block.
6. Wrong keys should not advance progress. Give a gentle visual pulse and a soft muted error sound.
7. When the sentence is completed, move to the next soothing sentence.
8. When all blocks in a building are revealed, mark the building complete, show a satisfying completion animation, add revenue generation, and move to the next building.

NO VISIBLE INPUT BAR:
Use keyboard event handling or a visually hidden input. The player should see only:
- the sentence
- highlighted current character/word
- progress
- stats
- controls
No ugly open text box under the typing prompt.

TYPING TEXT STYLE:
Use short, easy, relaxing sentences. Examples:
- “Warm stones line the little path to the front step.”
- “Soft rain taps the roof while lanterns begin to glow.”
- “Tiny flowers lean toward the sunset.”
- “The chimney breathes a little cloud into the evening.”
- “A wooden door waits kindly at the end of the path.”
- “Fireflies drift above the garden fence.”
- “The little house waits under a golden sky.”
- “Moss grows softly between the old stone bricks.”
- “The village lights blink awake one by one.”
- “Rain hums gently on the cottage roof.”

BUILDING TYPES:
Implement 5 different starter building types. Each one should have its own block blueprint, name, size, style, revenue, and resident count.

Required 5 building types:
1. Cozy Starter Cottage
   - compact cottage
   - plaster walls
   - red/brown roof
   - chimney
   - flower boxes
2. Riverside Cabin
   - wooden cabin
   - dock
   - lanterns
   - tiny water-side details
3. Garden Cottage
   - cottage with fenced garden
   - flowers
   - path stones
   - little bench/barrel details
4. Tiny Market Stall
   - small shop/stall
   - striped awning
   - crates
   - lanterns
5. Windmill Farmhouse
   - farmhouse base
   - small windmill tower
   - crop patches
   - cozy warm windows

The app must work immediately even if no real .schem files exist yet. Therefore:
- Create procedural fallback blueprints in TypeScript/JSON for all 5 buildings.
- Also create the architecture for importing real .schem files later.

SCHEMATIC TOOLING ARCHITECTURE:
Add a build-time or dev-time conversion pipeline for Minecraft-style schematics.

Preferred approach:
- Store source schematic files in assets/schematics or public/schematics.
- Add a script like scripts/convertSchematics.ts.
- The script should attempt to use SchematicJS or prismarine-schematic to read WorldEdit/Sponge .schem files.
- Convert each schematic into normalized JSON:
  {
    id,
    name,
    type,
    size: { x, y, z },
    blocks: [
      {
        blockId: "minecraft:oak_planks",
        materialKey: "oak_planks",
        position: [x, y, z],
        properties: {},
        revealPhase: "foundation" | "walls" | "roof" | "details"
      }
    ]
  }
- If library integration is too complex during MVP, leave a working script scaffold and keep the procedural blueprints working.
- Do not make the runtime depend on parsing .schem files in the browser for the MVP.
- Runtime should load normalized building data only.

RESOURCE PACK / TEXTURE STRATEGY:
- Do not commit official Minecraft textures/models/sounds.
- Use original/simple voxel-style textures or procedural colored materials for MVP.
- Create an asset-loading architecture that can use a local resource pack later.
- Materials should look cozy, pixelated, and blocky:
  - grass
  - dirt
  - stone
  - cobblestone
  - oak planks
  - logs
  - glass/window glow
  - roof tiles
  - flowers
  - water
  - lantern glow
- Use nearest-neighbor filtering for any pixel textures.
- If no textures exist, create attractive material colors and subtle noise/variation.

RENDERING REQUIREMENTS:
Use a custom Three.js/React Three Fiber scene.

Performance design:
- Completed blocks should be stored in InstancedMesh groups by materialKey.
- Active newly appearing blocks can be individual meshes while animating.
- After a block finishes its reveal animation, transfer it into the correct instanced mesh.
- Keep the number of active animated meshes limited.
- If the user types faster than the animation, queue block reveals and stagger them smoothly.
- Maintain 60fps as much as possible.

Scene composition:
- Voxel terrain base
- Grass platform
- Soft path
- Water plane if current scene supports it
- Trees and flowers as instanced/simple objects
- Warm sunlight/sunset lighting
- Ambient light
- Directional light with soft shadows
- Fog or atmospheric depth
- Optional bloom/glow for windows and lanterns
- Camera should be cinematic and slightly angled, not flat.

CAMERA:
- Use a perspective camera.
- Default view should show the current building and surrounding cozy environment.
- During building, use subtle camera drift/dolly.
- On building completion, do a tiny celebratory camera push-in or orbit.
- Include reduced motion toggle that disables camera drift and heavy animation.

BLOCK REVEAL ANIMATION:
Every correct character reveals one block with this feel:
- block starts slightly below or above final position
- scale starts near 0.001
- opacity starts at 0 if material supports it
- block moves into place
- scale eases to 1
- tiny bounce/settle
- soft dust/sparkle particles
- soft placement sound
- occasional chime on word completion
- stronger but still gentle flourish on building completion

Animation details:
- Correct key: tiny teal flash on current character.
- Wrong key: gentle red/amber pulse, no harsh shake.
- Block placement: 220–420ms duration.
- Use easing, not linear movement.
- Do not animate every completed block forever.
- Keep animations polished and readable.

BUILD ORDER:
Blocks should appear in a satisfying order:
1. foundation/path
2. floor
3. walls
4. windows/doors
5. roof
6. chimney
7. decorations/flowers/lanterns
8. final glow/details

If a blueprint has no revealPhase, compute a good order:
- y ascending first
- then distance from center/path
- then roof/detail blocks later based on materialKey.

GAME PROGRESSION:
Stats:
- houses built
- neighborhoods built
- cities built
- revenue generated
- residents housed
- current building progress
- current scene
- buildings completed this session

Rules:
- 1 completed building = 1 house built.
- Every 10 houses = 1 neighborhood.
- Every 100 houses = 1 city.
- Each completed building generates passive revenue.
- Revenue accumulates over time while the app is open.
- Revenue can be used to unlock scenes.
- Persist progress in localStorage.

Revenue:
- Cozy Starter Cottage: low revenue, low residents
- Riverside Cabin: medium revenue, medium residents
- Garden Cottage: medium revenue, more residents
- Tiny Market Stall: higher revenue, fewer residents
- Windmill Farmhouse: higher revenue, more residents

Use fake in-game revenue only. No real money. No payment integration.

SCENE SYSTEM:
Implement data-driven scene definitions.

Starter scenes:
1. Sunset Valley
   - unlocked by default
   - warm sunset
   - fireflies optional
2. Soft Rain Hamlet
   - unlock cost: 1,500 revenue
   - rain particles
   - cooler light
3. Firefly Lake
   - unlock cost: 5,000 revenue
   - water, fireflies, glowing windows
4. Snowfield Village
   - unlock cost: 15,000 revenue
   - snow particles, pale lighting

Scene purchasing:
- Right panel should show available scenes or a “Buy scenes” button/state.
- If enough revenue, allow purchase.
- Purchased scenes remain unlocked in localStorage.
- Switch scenes without losing current building progress.

UI REQUIREMENTS:
Match the attached reference vibe:
- Full-screen dark app shell.
- Top-left brand: small cube icon + “BLOCK TYPE BUILDER.”
- Main left panel: large 3D canvas with rounded border.
- Top-right over canvas: Full screen button.
- Floating typing card at bottom center of canvas.
- Right sidebar/control panel with glassy dark style.

Right sidebar should include:
- Blueprint section:
  - current building count like 1 / 5
  - building name
  - description
  - progress bar
- Stats cards:
  - Houses Built
  - Neighborhoods Built
  - Cities Built
  - Revenue Generated
  - Residents Housed
- Typing Mode:
  - Per character
  - Per word
  - Per line
  MVP requirement: Per character must fully work. Per word/per line can work as batch modes if easy, but per-character is default and primary.
- Weather/Scene buttons:
  - Sunset
  - Soft rain
  - Fireflies
  - Snow
- Blocks per action:
  - In per-character mode, force 1 block per correct character.
  - If Auto is enabled in other modes, scale blocks per action based on building size.
- Toggles:
  - Reduced motion
  - Sound
- Buttons:
  - Reset
  - Random
  - Next build

Typing card:
- Label: “KEEP BUILDING”
- Shows current line number.
- Shows sentence with completed/current/upcoming character styling.
- Current character should be teal.
- Progress segments or bar.
- Character count like 0 / 51.
- No visible input field.

VISUAL POLISH:
- Use gradients and subtle borders.
- Add glassmorphism panel backgrounds.
- Use good spacing.
- Use responsive layout.
- Canvas should remain beautiful even before any building is complete.
- Add loading states if needed.
- Add small hover/press animations to buttons.
- UI animations should be smooth but not annoying.

SOUND REQUIREMENTS:
Implement a SoundManager.

Sounds needed:
- correct key: soft tick/click
- block placed: soft wooden/stone pop
- word complete: tiny chime
- sentence complete: warmer chime
- building complete: satisfying sparkle/chord
- purchase scene: coin/chime
- wrong key: muted tap
- button click: soft UI click

If no sound files exist:
- Create Web Audio synthesized fallbacks using oscillators/noise envelopes.
- Keep sounds soft and pleasant.
- Sound toggle should mute everything.
- Reduced motion does not necessarily mute sound, but sound toggle does.

STATE MANAGEMENT:
Use a central game store.

Suggested state:
- currentBuildingIndex
- currentBuilding
- currentSentenceIndex
- currentCharIndex
- revealedBlockCount
- revealQueue
- housesBuilt
- neighborhoodsBuilt
- citiesBuilt
- revenue
- totalRevenueGenerated
- residentsHoused
- unlockedScenes
- selectedScene
- soundEnabled
- reducedMotion
- typingMode
- sessionStats
- completedBuildingIds or completed counts
- lastRevenueTick

Persistence:
- Use localStorage.
- Include reset progress button.
- Keep a version number in saved state for future migrations.

FILE STRUCTURE SUGGESTION:
Use or adapt this structure:

src/
  App.tsx
  main.tsx
  styles/
    globals.css
  game/
    store.ts
    progression.ts
    typing.ts
    economy.ts
    buildOrder.ts
  data/
    buildings.ts
    scenes.ts
    sentences.ts
    materials.ts
  components/
    Layout/
      AppShell.tsx
      Sidebar.tsx
      StatCard.tsx
      TypingCard.tsx
    Controls/
      SegmentedControl.tsx
      Toggle.tsx
      SceneSelector.tsx
  three/
    BuilderCanvas.tsx
    BuildingRenderer.tsx
    InstancedBlockLayer.tsx
    AnimatedBlock.tsx
    Environment.tsx
    CameraRig.tsx
    Materials.ts
    Particles.tsx
  audio/
    SoundManager.ts
    synthSounds.ts
  utils/
    localStorage.ts
    math.ts
scripts/
  convertSchematics.ts
assets/
  schematics/
  sounds/
docs/
  implementation-log.md
  asset-credits.md

Do not force this exact file structure if the existing project has a better one, but keep the code clean and modular.

ACCEPTANCE CRITERIA:
The finished MVP must:
1. Start with npm run dev.
2. Build with npm run build.
3. Show a polished voxel scene.
4. Show a right control/stat panel.
5. Show a floating typing card.
6. Capture typing with no visible input bar.
7. Reveal exactly one block per correct character in per-character mode.
8. Play soft sound effects when typing/building if sound is enabled.
9. Animate blocks smoothly into place.
10. Include 5 building types.
11. Complete buildings and increment houses built.
12. Convert 10 houses into 1 neighborhood count.
13. Convert 100 houses into 1 city count.
14. Generate passive revenue from completed buildings.
15. Let the player buy/unlock scenes with revenue.
16. Persist progress in localStorage.
17. Include reset/random/next build controls.
18. Include reduced motion and sound toggles.
19. Avoid performance issues by using instancing for completed blocks.
20. Keep official Minecraft assets out of the repo.

IMPLEMENTATION STRATEGY:
Milestone 1:
- Inspect repo.
- Install dependencies if needed.
- Build clean layout matching screenshot.
- Add state store and data models.

Milestone 2:
- Add Three.js/R3F canvas.
- Add voxel environment.
- Add procedural materials.
- Add one procedural building blueprint.

Milestone 3:
- Add typing logic.
- Add hidden keyboard capture.
- Add one-block-per-correct-character reveal queue.
- Add typing card progress UI.

Milestone 4:
- Add animated block placement.
- Add instancing for completed blocks.
- Add particles/glow/camera polish.

Milestone 5:
- Add all 5 building types.
- Add build order phases.
- Add building completion logic.

Milestone 6:
- Add economy:
  - revenue
  - houses
  - neighborhoods
  - cities
  - residents
  - scene unlocks
  - localStorage persistence

Milestone 7:
- Add sound manager.
- Add synthesized fallback sounds.
- Add sound toggle.

Milestone 8:
- Add schematic conversion scaffold.
- Add docs/asset-credits.md.
- Add README notes explaining how to add .schem files later.

Milestone 9:
- Polish UI/animations.
- Run npm run build.
- Fix all errors.

WHEN BLOCKED:
- Do not get stuck trying to perfectly integrate .schem import during MVP.
- Keep the procedural building blueprints working.
- Leave a clean conversion script scaffold and documentation.
- Prioritize a working, beautiful game over incomplete library integration.

FINAL RESPONSE FROM CODEX SHOULD INCLUDE:
- Summary of what was built.
- Files changed.
- Commands run.
- Whether npm run build passed.
- Any limitations, especially around .schem conversion and local resource packs.
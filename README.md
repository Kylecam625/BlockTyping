# Block Type Builder

A cozy voxel typing-builder game built with React, Vite, TypeScript, Three.js,
React Three Fiber, and Zustand.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Schematics

Procedural TypeScript blueprints are the runtime source of truth for the MVP.
Place local `.schem` files in `assets/schematics/` and run:

```bash
npm run convert:schematics -- assets/schematics/cottage.schem cozy-cottage
```

The converter script is intentionally a scaffold. It attempts to load optional
schematic parser packages when installed, and otherwise writes a clean
placeholder JSON manifest without making the browser parse `.schem` files.
See `docs/structure-sourcing.md` before committing any third-party structure
data.

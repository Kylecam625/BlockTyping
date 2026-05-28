# Structure Sourcing

Block Type Builder can use local, normalized structure JSON as development input,
but the runtime should not load raw `.schem`, `.schematic`, or `.litematic`
files directly.

## Places To Research Blueprints

- GrabCraft: useful for step-by-step visual block plans and manual recreation.
- Planet Minecraft: useful for downloadable `.schem` and `.litematic` files.
- Schemat.io: useful for previewing and converting schematic formats.
- Abfielder: useful for `.litematic` and `.schem` conversion experiments.

## Licensing Rules

- Check the creator's license and permission before using a build.
- Do not commit copyrighted creator builds unless the license clearly allows it.
- Keep experiments in ignored local folders such as `assets/schematics/`.
- Commit only hand-authored procedural blueprints or normalized data that is
  licensed for this project.
- Do not add official Minecraft textures, models, sounds, or copied assets.

## Local Conversion Flow

1. Put a local source file in `assets/schematics/`.
2. Run:

   ```bash
   npm run convert:schematics -- assets/schematics/cottage.schem cozy-cottage
   ```

3. The output goes to `src/data/generated/cozy-cottage.json`.
4. Review the generated JSON before wiring it into runtime data.
5. Map unknown block ids to local material keys in
   `scripts/convertSchematics.ts`.

## Normalized Output Shape

```json
{
  "id": "cozy-cottage",
  "name": "Cozy Cottage",
  "type": "schematic",
  "source": {
    "path": "assets/schematics/cottage.schem",
    "convertedAt": "2026-05-27T00:00:00.000Z"
  },
  "size": { "x": 0, "y": 0, "z": 0 },
  "blocks": [
    {
      "id": "cozy-cottage-0",
      "blockId": "minecraft:oak_planks",
      "materialKey": "oakPlanks",
      "position": [0, 0, 0],
      "properties": {},
      "revealPhase": "walls"
    }
  ]
}
```

The converter is intentionally conservative. If no parser package is installed,
it writes a documented empty scaffold instead of pretending the raw schematic was
imported correctly.

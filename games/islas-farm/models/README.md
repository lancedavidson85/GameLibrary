# Isla's Farm: glTF models

Isla's Farm builds every character from simple shapes. You can swap any of them for a real 3D model
(`.glb` or `.gltf`) without touching the game code. Anything missing or broken falls back to the built-in model,
so the farm always works.

## Quick start

1. Put the file in this folder, for example `models/horse.glb`.
2. Add it to `models.json` (copy entries from `models.example.json`):
   ```json
   { "animals": { "horse": { "file": "horse.glb", "height": 2.3 } } }
   ```
3. Reload. The browser console shows `Isla's Farm models: using glTF for horse.`
   Add `?models=off` to the address to compare with the built-in look.

## What can be swapped

| Key | Replaces |
| --- | --- |
| `isla` | Isla |
| `animals.<kind>` | Every animal of that kind: `horse`, `cow`, `sheep`, `pig`, `chicken`, `duck` |
| `animals.<Name>` | One named animal, such as `Star` or `Daisy` (beats the kind) |
| `props[]` | Extra static objects placed on the farm (tractor, hay bales, signs) |

## Settings

| Setting | Meaning |
| --- | --- |
| `file` | File name in this folder |
| `height` | Scales the model to this height in metres (Isla is about 1.75). Use this or `scale` |
| `scale` | Fixed scale, if you'd rather not use `height` |
| `turn` | Radians to rotate the model so it faces +z (forward). Try `3.14` if it walks backwards |
| `offset` | `[x, y, z]` nudge after fitting |
| `centre` | `false` keeps the model's own origin instead of centring it |
| `clips` | Maps game actions to your animation names (see below). Without it, names are matched loosely, so a clip called `Walk_Cycle` is found for `walk` |
| `walkSpeed`, `runSpeed` | Ground speed (m/s) the walk/run clips were made for, so feet don't slide |
| `hand` | Bone that carried buckets and food attach to (Isla only) |
| `handOffset` | `[x, y, z]` nudge for carried things |
| `bubble` | Height of the thought bubble above an animal |
| `enabled` | `false` switches one entry off |
| `x`, `z`, `rotate`, `solid` | Props only: where it goes, its rotation, and a round collider radius so Isla can't walk through it |

### Animation names the game asks for

- Isla: `idle`, `walk`, `run`, `jump`, `carry`, `carryIdle`
- Animals: `idle`, `walk`, `run`, `eat`, `sleep`, `happy`, `swim`

Missing ones fall back sensibly (`run` uses `walk`, `eat` and `sleep` use `idle`, and so on), so a model with only
`idle` and `walk` still works.

## Exporting (Blender)

- File > Export > glTF 2.0, format **glTF Binary (.glb)**.
- Tick **Apply Modifiers**. Under Animation tick **NLA strips / Actions** so each action becomes a named clip.
- Don't use Draco or Meshopt compression, or KTX2 textures. This loader doesn't read them, and it will fall back to the built-in model.
- Morph targets (shape keys) are ignored. Skeleton animation works.
- Keep animals under about 5,000 triangles and textures at 1024 px or less: 23 animals are on screen at once,
  and phones need to keep up. One file is downloaded once and shared by every animal that uses it.

Free, licence-friendly sources: Quaternius and Kenney (CC0). Check the licence of anything else before publishing.

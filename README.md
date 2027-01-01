# humankinda

An open-ended life and building sandbox. Build and furnish homes, create Sims,
care for pets, grow relationships, explore community lots, and take optional
goals at your own pace. Built with React + Three.js r171.
Lots: Home, Restaurant, Mall, Park, Vet, Community Commons.

Play it: https://kmberry1989.github.io/humankinda/

## Files

- `index.html` — the playable game (single self-contained file)
- `plumbob-v54-original.html` — the v54 export this was built from, untouched
- `PLAN.md` — patch history and build-on plan

## v64 open sandbox expansion

The **Life & goals** panel adds friendship, family bonds, and adult romance
progression; hands-on pet feeding, play, brushing, and vet care; and optional
daily goals that award $50 when claimed. Goals are opt-in, and the sandbox has
no required ending. The Places & rooms tab adds Community Commons and lets you
label household rooms by purpose. Community Commons includes a Community
Organizer career. Travelled lots and expansion progress persist, and named
saves, autosaves, and JSON files carry the v2 expansion schema while older
saves remain loadable.

Open **🌱 Life & goals** in the top bar to get started.

## v65 connected sandbox and source build

Relationship, pet-care, room-purpose, destination, optional-goal, and build
history systems now live in readable modules under `src/`. Browser saves use a
version 3 expansion format and migrate the previous v64 sidecar automatically.
The static Pages root loads the generated `assets/humankinda.js` bundle.

For local development, run `npm ci`, `npm run build`, and `npm test`.

## v63 guided start + Live needs

An always-available **Getting started** button opens a skippable three-step
guide for Build, Furnish, and Live. It stays closed on startup to preserve the
quiet start. In Live mode, a household needs card shows Hunger, Energy, Fun,
Social, and Hygiene and calls out when a need improves.

Needs, game time, and current lot now travel with named saves, autosaves, and
JSON exports. Older saves load with default needs for their household.

## v62 paw beside the sidebar (2026-11-28)

On desktop the Pets button sits just right of the sidebar instead of covering
its lower rows. On phones (no sidebar) it stays at the left edge.

## v61 one live button per tool (2026-11-28)

Removed a dead duplicate palette button that was still sitting on the footer
covering the Live button, and the Pet Collection panel now opens above its
paw button so you can tap the paw again to close it.

## v60 FABs above the footer (2026-11-28)

The buttons now sit just above the footer bar instead of covering its Clear
Lot and Live buttons, and the old Pets panel is hidden for good.

## v59 FAB cleanup (2026-11-28)

The bottom-right buttons no longer stack on top of each other: Tint, Material
Variants, and Presets each have their own button in a row, 12px apart.

## v58 quiet start (2026-11-28)

Nothing pops up when the game loads anymore: the "Fixed & Enhanced!" banner
is auto-dismissed, the Color Tint / Material Variants / Presets panels no
longer auto-open, and the pet panels start hidden behind a green Pets button
(bottom-left). The tools are still there — open them from the floating
buttons (bottom-right) or with T / P on a keyboard.

## v55 fixes (2026-11-28)

1. **Room 1 door** — the 8×8m starting room had no door. The south wall now
   has a 1m door in the centre, so the Rooms panel shows "Door" and Sims can
   get in and out.
2. **Pet count sync** — the game has Mochi (cat) and Biscuit (dog), but the
   Pet Collection V5.7 panel read a separate list that started empty and
   showed 0 pets / "No pets yet". It is now seeded with Mochi + Biscuit.
3. **Furnish Room 1** — added dining table + 2 chairs, fridge, desk, litter
   box, food bowls and a plant (14 objects total, no overlaps, door path clear).

## Building on this

New features go in a new patch script (`hk-v58-patch`, …) appended before
`</body>`, in the v52–v57 style — don't rewrite the minified bundle.
Only touch the bundle for default-lot data (walls, objects, Sims, pets).
See `PLAN.md` for the next steps.

### A gentler start

New sessions open on a compact humankinda splash screen. Choose **Show me around** for three skippable tips, **Explore freely** to jump straight in, or **Continue your life** when a save is available. The home icon in the game header reopens the menu. The generated house and leaf mark lives at `assets/humankinda-mark.png`.

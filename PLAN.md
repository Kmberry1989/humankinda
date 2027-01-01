# humankinda — build-on plan

Source: humankinda, Sims-style builder, React + Three.js r171, with the v62
single-file build and classic patch scripts.

## v55 fixes (applied 2026-11-28, in the working copy only)

1. **Room 1 door** — default lot is an 8×8m square (walls −4..4) with no door.
   Split the south wall (z=4) into two wall segments (4→0.5 and −0.5→−4) plus a
   1m `type:"door"` segment (0.5→−0.5) at the centre. Grounded in the code:
   room detection counts a door segment on the room boundary as `hasDoor`,
   the navmesh builder skips `type:"door"` segments, and the renderer draws
   two door panels for a door segment. Door corridor (x −1..1, z 2..4) kept clear.
2. **Pet count sync** — React state has Mochi (cat) + Biscuit (dog), but the
   V5.7 Pet Collection panel reads `window.hkPets`, which v52 initialised to `[]`,
   so it showed 0 / "No pets yet". Seeded `window.hkPets` in the v53 patch via
   `hkCreateCustomPet('cat','tabby','#f5e6d3','Mochi')` and
   `hkCreateCustomPet('dog','labrador','#c49a6c','Biscuit')` — the exact shape
   the v53 panel renders (species, breedName, trait, state, habitat, needs).
   Note: a preset household also has a third cat, Sesame — deliberately NOT
   seeded, because Sesame is not in the live household.
3. **Furnish Room 1** — starting lot had 6 objects (sofa, TV, bed, cat tower,
   dog bed, phone). Added 8, verified zero footprint overlaps against the
   catalog sizes, door corridor clear: dining table + 2 chairs, fridge, desk,
   litter box, food bowls, plant. Total 14 objects. Money left at $20,000
   (starting-lot furniture is not deducted, same as the original 6 objects).

## How to keep building on this (do NOT rewrite from scratch)

- The game is a minified React bundle + appended patch scripts. Edit the bundle
  only with targeted, count-checked string changes when a feature needs access
  to React state; put UI and behavior in a new script before `</body>`.
- Keep changes reviewable and preserve the v54 source export. Avoid rewriting
  the minified bundle or changing the established economy without direction.
- After every change: upload, open live in a browser, check the Rooms panel,
  pet count, and footer wall/object counts. A served file is not proof —
  the live interaction is.

## v63 guided start + Live needs

- A quiet, always-available Getting started button opens a skippable Build →
  Furnish → Live guide. Its completion state is stored separately from game
  saves.
- Live mode shows household needs and feedback when a need improves.
- Needs, game time, and current lot are included in named saves, autosaves,
  and JSON exports. Older data gets standard needs defaults on load.
- The Live slice stays on Home; preset-lot travel remains separate work.

## v64 open sandbox expansion (implemented)

- Added an optional **Life & goals** panel with friendship progression,
  family bonds, and adult romance progression. Relationship progress persists.
- Added pet feeding, play, brushing, and paid vet checkups with saved care
  meters for happiness, health, and cleanliness.
- Added optional daily goals for socializing, pet care, and travel. Each
  completed goal can be claimed once for $50. No goals are required to keep
  playing.
- Added room-purpose labels and a Community Commons destination with a
  Community Organizer career.
- Travel saves the current lot state. The expansion data uses a v2 envelope
  included in named saves, autosaves, and JSON exports; legacy saves still load.

## v65 connected sandbox release (implemented)

- Extracted the expansion into source modules for save migration, relationships,
  pet care, goals, room evaluation, build history, and the sandbox UI. Vite
  builds a static bundle to `assets/` for the existing GitHub Pages root.
- Added a v3 expansion format that migrates v64 relationships, pet meters,
  daily goals, room labels, and lot data while retaining the existing local
  save keys and JSON import/export path.
- Social interactions now update needs and relationship milestones. Pet care
  meters respond to care actions and elapsed in-game time. Room purposes gate
  room activities on furniture. Each destination has its own activity, and
  optional goals rotate by in-game day and retain unclaimed rewards.
- Added lot undo/redo history and tests for migrations, progression, room use,
  goals, pet care, and build history.

## Follow-up ideas

1. Add more family relationship types and shared household milestones.
2. Add destination-specific activities to the existing Restaurant, Mall, Park,
   and Vet locations.
3. Connect room-purpose labels to the room moodlet system and add more room
   goals, decorations, and rewards.

## Known quirks (do not "fix" without Kyle's tap)

- The v52 `hkCreatePet(type, name)` signature and the v53 `hkCreateCustomPet`
  signature disagree; the old pet panel's Adopt button calls the old shape.
- The trailing DOM in the file is a serialized snapshot (pet count 0, "No door");
  React re-renders on load, so live state is what counts, not the snapshot text.
- Money: starting furniture is free (preset-style). Deducting furniture cost
  would change the economy — ask first.

## v58 quiet start (2026-11-28, Kyle: "Remove all the random things that pop up at the beginning")

Start-up popup inventory (all timed, no user action):
- React banner "Fixed & Enhanced!" (on load, until Got it)
- Pet Collection V5.7 panel (~1s, always visible, covered the Rooms card)
- Old v52 Pets panel (~1.5s, shows at 3s when pets exist)
- Material Variants panel (auto-open ~2.5s)
- Presets panel (auto-open ~3.2s)
- Color Tint panel (auto-open ~3.5s)
- NOT at load: the "Camera Move Tool" toast (only when a build tool is unselected)

Fix = new appended patch script `hk-v58-patch` (no bundle edits):
- Banner dismissed via its own Got it button (poll + click).
- The three panels' createUI calls are gated for the first 10s unless they
  follow a tap/keypress, so the auto-opens are skipped but FAB taps and
  keyboard T/P still open them.
- Both pet panels hidden on load; a single green Pets FAB (bottom-left)
  toggles the Pet Collection panel back. The old v52 panel stays hidden
  (superseded by v53).
- FABs (tint/presets/pets) stay visible — they are the way back in.

## v59 FAB cleanup (2026-11-28, Kyle: yes to cleaning up the overlapping buttons)

Root cause: v55 injectFAB and v56 updateFABV56 both created a button with
id "hk-tint-fab" at right:20px. The v56 one (52px, opens Material Variants,
restyled to sparkle by v57) sat hidden under the v55 one (48px, opens Color
Tint); the Presets button crowded them at right:80px. Two buttons shared one
id, so getElementById only ever found the first.

Fix = new appended patch script `hk-v59-patch` (runs at 2.5s + 5s, idempotent):
identifies the two duplicate-id buttons by icon/DOM order, then gives each
tool its own id, icon and slot — Tint (palette) right:20px, Variants
(sparkle) right:80px, Presets (box) right:140px, all 48x48 with 12px gaps.
Each keeps its original toggle behaviour; the Presets button is only moved.
Keyboard T still toggles the Variants panel (pre-existing v56/v57 behaviour).

## v60 FABs above footer (2026-11-28, same cleanup, fixing what the v59 check caught)

The v59 live check found two things v59 missed:
- The footer is 68px tall (Sim chips, Clear Lot, Live button) and the FABs at
  bottom:20px sat inside it, covering Clear Lot / the Live button. All four
  FABs now sit just above the footer at bottom:88px.
- The old v52 Pets panel flashed back: v52 has a 1s interval that sets its
  display to block whenever pets exist, racing v58's hide loop. v60 injects
  `#hk-pet-panel{display:none !important}` so it stays hidden for good (the
  v53 Pet Collection panel is the live one).
- What v59 DID get right: three separate buttons, each opening its own panel
  (Tint -> Color Tint System V5.7, sparkle -> Material Variants V5.7,
  box -> Material Presets V5.7). The "Build + Lots" card is the app's own
  right-sidebar help, not a popup — left alone.

## v61 one live button per tool (2026-11-28, same cleanup, fixing what the v60 check caught)

The v60 live check's clean retest (after a reload) confirmed: quiet load, and
all four buttons open the right panel. But it also caught a leftover the
earlier checks missed:
- The file's static HTML snapshot already holds TWO hk-tint-fab buttons and
  v55 adds a third. v59 renamed two; the leftover static palette button is
  dead (its JS onclick was never serialized) and still sat at bottom:20px on
  the footer, covering the Live button. v61 removes every extra tint button,
  keeping the one live button v59 rewired. It runs late (6s/9s) so it never
  fights the v55-v59 creation chain.
- The Pet Collection panel opens at bottom:20px and covers its own paw button,
  which has no close X, so it can't be toggled shut. The panel now opens at
  bottom:150px, leaving the paw button visible and clickable.
- Note for future checks: the cloud browser reuses tabs across tasks, so a
  check's first load can inherit open panels from the previous check. Judge
  the quiet load only after a fresh reload with nothing open.

## v62 paw beside the sidebar (2026-11-28, Kyle: "Move the paw right of the sidebar")

The left sidebar is 300px wide and `hidden md:flex` (gone below 768px, so
phones have no sidebar). The paw at left:20px overlapped its lower Rooms
rows on desktop. v62 measures the sidebar's real right edge and puts the paw
20px to its right when the sidebar is visible, left:20px when it is not, and
moves the Pet Collection panel with the button so they stay together.
Re-checked on a timer and on resize.

## v66 — A gentler first session

- Add a branded splash screen with a generated house and leaf mark.
- Offer a three-step, skippable walkthrough alongside direct free play and saved game continuation.
- Reopen the menu from the game header and pause the simulation while the menu is open.
- Reduce persistent instruction copy in build and room panels.

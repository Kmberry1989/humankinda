import { createLotHistory } from "./game/build-history.js";
import { decayPetCare, defaultPetCare } from "./game/pets.js";
import { startDailyGoals } from "./game/goals.js";
import { normalizeSave, readSave, writeSave } from "./game/save.js";
import { createSandboxPanel } from "./ui/sandbox-panel.js";
import { installStyles } from "./ui/styles.js";
import { createStartMenu } from "./ui/start-menu.js";

let save = readSave();
let lastGameMinute = null;
let timer;
let mounted = false;
let persistenceTicks = 0;
let lastLocation = null;
const history = createLotHistory(40);

function game() { return window.hkSandbox; }
function currentLot(g = game()) { return g?.getLot?.() || { walls: [], floors: [], objects: [] }; }
function gameMinute(g = game()) {
  const time = g?.gameTime || {};
  return (Number(time.day || 1) - 1) * 1440 + Number(time.hour || 0) * 60 + Number(time.minute || 0);
}

function persist() {
  try {
    const g = game();
    if (g?.location) save = { ...save, lots: { ...save.lots, [g.location]: currentLot(g) } };
    save = writeSave(save);
    if (++persistenceTicks % 5 === 0) {
      try {
        const autosave = JSON.parse(localStorage.getItem("plumbob_autosave") || "null");
        if (autosave) {
          autosave.schemaVersion = 3;
          autosave.expansion = save;
          localStorage.setItem("plumbob_autosave", JSON.stringify(autosave));
        }
      } catch {
        // Keep the expansion save available even if an older autosave is malformed.
      }
    }
  } catch (error) {
    console.warn("Could not persist humankinda save data", error);
    game()?.toast("Could not save sandbox progress. Export a JSON backup.");
  }
}

const startMenu = createStartMenu();

const panel = createSandboxPanel({
  getSave: () => save,
  setSave: (next) => { save = normalizeSave(next); window.hkExpansion = save; },
  onSave: persist,
  history: {
    controls: () => `<div class="hk65-actions"><button type="button" class="hk65-btn" data-action="build:undo" ${history.canUndo() ? "" : "disabled"}>↶ Undo</button><button type="button" class="hk65-btn" data-action="build:redo" ${history.canRedo() ? "" : "disabled"}>↷ Redo</button></div>`,
    apply(direction) {
      const g = game();
      if (!g) return;
      const next = history[direction](currentLot(g));
      if (next) g.setLot(next);
      persist();
    },
  },
});

function restore(incoming) {
  if (incoming && typeof incoming === "object") save = normalizeSave(incoming);
  window.hkExpansion = save;
  writeSave(save);
  panel.render();
}

function tick() {
  const g = game();
  if (!g) return false;
  window.hkLoadExpansion = restore;
  window.hkExpansion = save;
  if (!mounted) { panel.mount(); startMenu.mount(); mounted = true; }
  const now = gameMinute(g);
  const petCare = { ...save.petCare };
  for (const pet of g.pets || []) {
    if (!petCare[pet.id]) petCare[pet.id] = { ...defaultPetCare(), lastGameMinute: now };
  }
  if (Object.keys(petCare).length !== Object.keys(save.petCare).length) save = { ...save, petCare };
  if (lastGameMinute !== null && now > lastGameMinute && Object.keys(save.petCare).length) {
    const petCare = decayPetCare(save.petCare, now - lastGameMinute, now);
    save = { ...save, petCare };
  }
  lastGameMinute = now;
  if (save.goals.active && save.goals.day !== (g.gameTime?.day || 1)) save = startDailyGoals(save, g.gameTime?.day || 1);
  if (lastLocation !== g.location) {
    history.reset(currentLot(g));
    lastLocation = g.location;
  } else if (g.mode === "build" || g.mode === "furnish") history.capture(currentLot(g));
  persist();
  panel.render();
  return true;
}

function boot() {
  installStyles();
  if (tick()) return;
  let attempts = 0;
  timer = setInterval(() => {
    if (tick() || ++attempts > 150) clearInterval(timer);
  }, 100);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
else boot();
setInterval(() => { if (window.hkSandbox) tick(); }, 1000);

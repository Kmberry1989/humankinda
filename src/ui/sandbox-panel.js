import { advanceRelationship, relationFor } from "../game/relationships.js";
import { applyPetCare, defaultPetCare } from "../game/pets.js";
import { claimGoal, markGoalEvent, startDailyGoals } from "../game/goals.js";
import { evaluateRoom } from "../game/rooms.js";
import { activityFor, DESTINATION_ACTIVITIES } from "../game/activities.js";

const roomTypes = ["Living room", "Bedroom", "Kitchen", "Bathroom", "Pet space", "Hobby room", "Community room"];
const locations = [
  ["home", "Home", "🏡"], ["restaurant", "Restaurant", "🍽️"], ["mall", "Mall", "🛍️"],
  ["park", "Park", "🌳"], ["vet", "Vet clinic", "🩺"], ["community", "Community Commons", "🌿"],
];
const defaultNeeds = { Hunger: 75, Energy: 80, Fun: 70, Social: 70, Hygiene: 75 };
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const btn = (label, action, attrs = "") => `<button type="button" class="hk65-btn" data-action="${escapeHtml(action)}" ${attrs}>${label}</button>`;
const roomProfileKey = (g, room) => `${g.location || "home"}::${room.id}`;

export function createSandboxPanel({ getSave, setSave, onSave, history }) {
  let open = false;
  let tab = "life";
  let selectedSim = "";
  let selectedPet = "";
  let root;
  let launch;
  let lastSignature = "";

  function game() { return window.hkSandbox; }
  function simIdFor(g) {
    const household = g?.household || [];
    if (!household.some((sim) => sim.id === selectedSim)) selectedSim = household[0]?.id || "";
    return selectedSim;
  }
  function mutate(update) {
    setSave(update(getSave()));
    onSave();
  }
  function addNeed(simId, delta) {
    const g = game();
    if (!g || !simId) return;
    g.setNeeds((current) => {
      const next = { ...current };
      const needs = { ...defaultNeeds, ...(current?.[simId] || {}) };
      for (const [key, amount] of Object.entries(delta)) needs[key] = Math.max(0, Math.min(100, Number(needs[key] || 0) + amount));
      next[simId] = needs;
      return next;
    });
  }
  function mark(event) { mutate((save) => markGoalEvent(save, event)); }
  function notify(message) { game()?.toast(message); }

  function ensure() {
    const header = document.querySelector("header");
    if (!header) return;
    if (!launch?.isConnected) {
      launch = document.createElement("button");
      launch.id = "hk-v65-launch";
      launch.className = "hk65-launch";
      launch.type = "button";
      launch.textContent = "🌱 Life & goals";
      launch.setAttribute("aria-label", "Open the life and goals panel");
      launch.addEventListener("click", () => { open = !open; render(); if (open) root.querySelector("button:not([disabled])")?.focus(); });
      header.append(launch);
    }
    if (!root?.isConnected) {
      root = document.createElement("section");
      root.id = "hk-v65-panel";
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-modal", "false");
      root.setAttribute("aria-label", "Life and goals");
      document.body.append(root);
      root.addEventListener("click", handleClick);
      root.addEventListener("change", handleChange);
    }
    render();
  }

  function simSelect(g) {
    const household = g.household || [];
    return household.length ? `<label class="hk65-field">Playing as <select data-select="sim">${household.map((sim) => `<option value="${escapeHtml(sim.id)}" ${sim.id === simIdFor(g) ? "selected" : ""}>${escapeHtml(sim.name)}</option>`).join("")}</select></label>` : `<p>Add a Sim to begin playing.</p>`;
  }

  function renderLife(g, save) {
    const household = g.household || [];
    return `${simSelect(g)}<p class="hk65-muted">Spend time together to build friendship and romance. Family bonds and romance are always optional.</p>` + (household.length < 2 ? `<article class="hk65-card">Create or add another Sim to explore relationships.</article>` : household.map((first, i) => household.slice(i + 1).map((second) => {
      const rel = relationFor(save, first.id, second.id);
      const actor = selectedSim === first.id ? first : second;
      const target = actor.id === first.id ? second : first;
      return `<article class="hk65-card"><strong>${escapeHtml(first.name)} &amp; ${escapeHtml(second.name)}</strong><div class="hk65-stats">Friendship ${rel.friendship} · Romance ${rel.romance}${rel.family ? ` · Family` : ""}</div><div class="hk65-actions">${btn(`💬 Talk to ${escapeHtml(target.name)}`, `social:friendship:${actor.id}:${target.id}`)}${btn(`💞 Romance ${escapeHtml(target.name)}`, `social:romance:${actor.id}:${target.id}`, first.age === "Adult" && second.age === "Adult" ? "" : "disabled title=\"Romance is for adults\"")}${btn(rel.family ? "Remove family bond" : "Set family bond", `social:family:${actor.id}:${target.id}`)}</div>${rel.milestones.length ? `<small>Milestones: ${escapeHtml(rel.milestones.join(", "))}</small>` : ""}</article>`;
    }).join("")).join(""));
  }

  function renderPets(g, save) {
    const pets = g.pets || [];
    if (!pets.length) return `<article class="hk65-card">Adopt a pet to add care routines and outings to your household.</article>`;
    return pets.map((pet) => {
      const care = { ...defaultPetCare(), ...(save.petCare[pet.id] || {}) };
      return `<article class="hk65-card"><strong>${pet.kind === "cat" ? "🐱" : "🐶"} ${escapeHtml(pet.name)}</strong><div class="hk65-stats">Happiness ${Math.round(care.happiness)} · Health ${Math.round(care.health)} · Cleanliness ${Math.round(care.cleanliness)}</div><div class="hk65-meter"><i style="width:${care.happiness}%"></i></div><div class="hk65-actions">${btn("🥣 Feed", `pet:feed:${pet.id}`)}${btn("🎾 Play", `pet:play:${pet.id}`)}${btn("🧼 Brush", `pet:brush:${pet.id}`)}${btn("🩺 Vet visit ($50)", `pet:vet:${pet.id}`)}</div></article>`;
    }).join("");
  }

  function renderRooms(g, save) {
    const rooms = g.getRooms?.() || [];
    if (!rooms.length) return `<article class="hk65-card">Build an enclosed room to give it a purpose. Room bonuses depend on size and furniture.</article>`;
    const objects = g.getLot?.().objects || [];
    return rooms.map((room) => {
      const profile = save.roomProfiles[roomProfileKey(g, room)] || save.roomProfiles[room.name] || { type: "" };
      const details = profile.type ? evaluateRoom(room, objects, profile.type) : { count: 0, moodlet: room.areaSqft < 40 ? "Cramped" : room.areaSqft > 100 ? "Spacious" : "Comfortable", usable: false };
      const type = profile.type;
      return `<article class="hk65-card"><strong>${escapeHtml(room.name)}</strong><div class="hk65-stats">${Math.round(room.areaSqft)} sq ft · ${details.moodlet} · ${details.count} furnishings</div><label class="hk65-field">Room purpose <select data-select="room" data-room="${escapeHtml(room.id)}"><option value="">Unassigned</option>${roomTypes.map((item) => `<option ${type === item ? "selected" : ""}>${item}</option>`).join("")}</select></label>${type ? `<div class="hk65-actions">${btn(`${details.usable ? "Use" : "Needs furniture"} · ${type}`, `room:${room.id}`, details.usable ? "" : "disabled")}</div>` : ""}</article>`;
    }).join("");
  }

  function renderGoals(save) {
    const goals = save.goals;
    if (!goals.active) return `<article class="hk65-card"><strong>Optional goals for today</strong><p>Try social time, pet care, an outing, and using a purposeful room. Each finished goal pays $50 when claimed.</p>${btn("Start today’s goals", "goals:start")}</article>`;
    const items = [...goals.items, ...goals.history.filter((item) => item.done && !goals.claimed.includes(item.id)).slice(-4)];
    return `<p class="hk65-muted">Day ${goals.day} · Optional goals · Unclaimed completed goals stay available.</p>` + items.map((goal) => `<article class="hk65-card"><strong>${goal.done ? "✅" : "🌟"} ${escapeHtml(goal.label)}</strong><div class="hk65-actions">${goal.done ? btn(goals.claimed.includes(goal.id) ? "Reward claimed" : "Claim $" + goal.reward, `goal:claim:${escapeHtml(goal.id)}`, goals.claimed.includes(goal.id) ? "disabled" : "") : `<span class="hk65-muted">Make progress during normal play</span>`}</div></article>`).join("");
  }

  function renderPlaces(g) {
    const petOptions = (g.pets || []).map((pet) => `<option value="${escapeHtml(pet.id)}" ${pet.id === selectedPet ? "selected" : ""}>${escapeHtml(pet.name)}</option>`).join("");
    return `<p class="hk65-muted">Each place has activities that connect to needs, relationships, careers, and goals.</p><div class="hk65-place-grid">${locations.map(([id, label, icon]) => `<button class="hk65-place ${g.location === id ? "active" : ""}" type="button" data-action="travel:${id}" ${g.location === id ? "aria-current=\"location\"" : ""}><span>${icon}</span>${label}</button>`).join("")}</div>${petOptions ? `<label class="hk65-field">Pet joining the outing <select data-select="pet">${petOptions}</select></label>` : ""}` + destinationActions(g);
  }

  function destinationActions(g) {
    const simId = simIdFor(g);
    const petId = selectedPet && (g.pets || []).some((pet) => pet.id === selectedPet) ? selectedPet : g.pets?.[0]?.id;
    selectedPet = petId || "";
    const action = (label, id) => btn(label, `activity:${id}`);
    const place = DESTINATION_ACTIVITIES[g.location];
    if (place) {
      const placeActions = place.actions.filter((item) => !(g.location === "vet" && item.id === "vet")).map((item) => action(item.label, item.id)).join("");
      const petAction = place.petAction ? petId
        ? action(g.location === "park" ? `Play with ${g.pets.find((pet) => pet.id === petId).name}` : `Check up ${g.pets.find((pet) => pet.id === petId).name} ($50)`, g.location === "park" ? "park-pet" : "vet")
        : g.location === "vet" ? `<span class="hk65-muted">Bring a pet for a checkup.</span>` : ""
        : "";
      return `<article class="hk65-card"><strong>${escapeHtml(place.title)}</strong><p>${escapeHtml(place.summary)}</p><div class="hk65-actions">${placeActions}${petAction}${place.jobs ? btn("Open job center", "jobs") : ""}</div></article>`;
    }
    return `<article class="hk65-card"><strong>At home</strong><p>Choose a room purpose and use it to restore the matching need.</p>${btn("Open room activities", "tab:rooms")}</article>`;
  }

  function render(g = game()) {
    if (!root || !g) return;
    const save = getSave();
    root.hidden = !open;
    if (!open) return;
    const signature = JSON.stringify([tab, selectedSim, selectedPet, g.location, g.mode, g.household, g.pets, g.needs, g.gameTime, g.money, save, g.getRooms?.(), g.getLot?.()]);
    if (signature === lastSignature) return;
    lastSignature = signature;
    const tabs = [["life", "Relationships"], ["pets", "Pet care"], ["rooms", "Rooms"], ["places", "Places"], ["goals", "Goals"], ["build", "Build" ]];
    const contents = {
      life: renderLife(g, save), pets: renderPets(g, save), rooms: renderRooms(g, save),
      places: renderPlaces(g), goals: renderGoals(save),
      build: `${history.controls()}<p class="hk65-muted">Undo and redo cover wall, floor, and furnishing edits on the current lot.</p>`,
    };
    root.innerHTML = `<header class="hk65-head"><div><strong>🌱 Your sandbox</strong><small>Play at your own pace</small></div><button class="hk65-close" type="button" data-action="close" aria-label="Close panel">×</button></header><nav aria-label="Sandbox systems">${tabs.map(([id, label]) => `<button type="button" data-tab="${id}" class="${tab === id ? "selected" : ""}" aria-current="${tab === id ? "page" : "false"}">${label}</button>`).join("")}</nav><div class="hk65-content">${contents[tab]}</div>`;
    root.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => { tab = button.dataset.tab; render(g); }));
  }

  function travel(destination) {
    const g = game();
    if (!g || g.location === destination) return;
    if (g.location) {
      const lot = g.getLot?.();
      if (lot) mutate((save) => ({ ...save, lots: { ...save.lots, [g.location]: lot } }));
    }
    g.travel(destination);
    if (destination !== "home") mark("outing");
    render();
  }

  function act(action) {
    const g = game();
    if (!g) return;
    if (action === "close") { open = false; render(); launch?.focus(); return; }
    if (action.startsWith("tab:")) { tab = action.slice(4); render(); return; }
    if (action.startsWith("travel:")) { travel(action.slice(7)); return; }
    if (action.startsWith("social:")) {
      const [, kind, firstId, secondId] = action.split(":");
      const first = g.household.find((sim) => sim.id === firstId), second = g.household.find((sim) => sim.id === secondId);
      let result;
      mutate((save) => {
        result = advanceRelationship(save, first, second, kind);
        return result.save;
      });
      if (result?.error) { notify(result.error); return; }
      g.setMode("live");
      addNeed(firstId, { Social: 12, Fun: kind === "romance" ? 8 : 3 });
      addNeed(secondId, { Social: 10, Fun: kind === "romance" ? 7 : 2 });
      mark("social");
      notify(result.milestone ? `Relationship milestone reached: ${result.milestone}` : kind === "family" ? "Family bond updated" : "Relationship grew closer");
      render(); return;
    }
    if (action.startsWith("pet:")) {
      const [, kind, petId] = action.split(":");
      const pet = g.pets.find((item) => item.id === petId);
      if (!pet) return;
      if (kind === "vet" && g.money < 50) { notify("A vet visit costs $50"); return; }
      if (kind === "vet") g.setMoney((money) => money - 50);
      mutate((save) => {
        const result = applyPetCare(save.petCare[petId], kind);
        return { ...save, petCare: { ...save.petCare, [petId]: result.care } };
      });
      g.setPets((pets) => pets.map((item) => item.id === petId ? { ...item, care: getSave().petCare[petId] } : item));
      g.setMode("live");
      if (kind !== "vet") mark("pet");
      if (kind === "play") addNeed(simIdFor(g), { Fun: 12, Social: 4 });
      notify(`${pet.name}: ${kind === "vet" ? "checkup complete" : kind + "ed"}`);
      render(); return;
    }
    if (action.startsWith("activity:")) {
      const id = action.slice(9), simId = simIdFor(g);
      const rule = activityFor(g.location, id);
      if (!rule) return;
      if (g.money < rule.cost) { notify(`This activity costs $${rule.cost}`); return; }
      if (id === "restaurant") {
        g.orderMeal?.(simId); mark("social");
      } else if (id === "mall") {
        g.shopOutfit?.(simId); addNeed(simId, { Fun: 10 });
      } else if (id === "park") {
        addNeed(simId, { Fun: 18, Social: 8, Energy: -3 }); mark("social");
      } else if (id === "park-pet") {
        if (!selectedPet) return;
        mutate((save) => ({ ...save, petCare: { ...save.petCare, [selectedPet]: applyPetCare(save.petCare[selectedPet], "play").care } }));
        addNeed(simId, { Fun: 18, Social: 8 }); mark("pet"); mark("social");
      } else if (id === "vet") {
        if (!selectedPet) { notify("Bring a pet for a checkup"); return; }
        g.setMoney((money) => money - 50);
        mutate((save) => ({ ...save, petCare: { ...save.petCare, [selectedPet]: applyPetCare(save.petCare[selectedPet], "vet").care } }));
        notify("Checkup complete: health and cleanliness improved");
      } else if (id === "community") {
        g.setMode("live");
        g.household.forEach((member) => addNeed(member.id, { Social: 8, Fun: 5 }));
        g.household.forEach((first, index) => g.household.slice(index + 1).forEach((second) => mutate((save) => ({ ...advanceRelationship(save, first, second, "friendship", 5).save }))));
        mark("social"); notify("The gathering brought the neighborhood together");
      }
      g.setMode("live"); render(); return;
    }
    if (action === "jobs") { g.openJobCenter?.(); return; }
    if (action.startsWith("room:")) {
      const roomId = action.slice(5), room = (g.getRooms?.() || []).find((item) => item.id === roomId);
      const profile = getSave().roomProfiles[roomId];
      if (!room || !profile?.type) return;
      const result = evaluateRoom(room, g.getLot?.().objects || [], profile.type);
      if (!result.usable) { notify(`Add ${profile.type.toLowerCase()} furniture first`); return; }
      addNeed(simIdFor(g), { [result.need]: result.amount });
      mark("room"); g.setMode("live"); notify(`${profile.type} helped restore ${result.need}`); render(); return;
    }
    if (action === "goals:start") {
      mutate((save) => startDailyGoals(save, g.gameTime?.day || 1));
      notify("Optional goals started for today"); render(); return;
    }
    if (action.startsWith("goal:claim:")) {
      const id = action.slice(11); let reward = 0;
      mutate((save) => { const result = claimGoal(save, id); reward = result.reward; return result.save; });
      if (reward) { g.setMoney((money) => money + reward); notify(`Goal reward: +$${reward}`); }
      else notify("That goal is already claimed or not complete");
      render(); return;
    }
    if (action === "build:undo" || action === "build:redo") {
      history.apply(action.endsWith("undo") ? "undo" : "redo"); render();
    }
  }

  function handleClick(event) {
    const button = event.target.closest("[data-action]");
    if (button && !button.disabled) act(button.dataset.action);
  }

  function handleChange(event) {
    const select = event.target.closest("[data-select]");
    if (!select) return;
    const g = game();
    if (select.dataset.select === "sim") selectedSim = select.value;
    if (select.dataset.select === "pet") selectedPet = select.value;
    if (select.dataset.select === "room") {
      const roomId = select.dataset.room, type = select.value;
      const room = (g?.getRooms?.() || []).find((item) => item.id === roomId);
      if (!room) return;
      const key = roomProfileKey(g, room);
      mutate((save) => ({ ...save, roomProfiles: { ...save.roomProfiles, [key]: { type } } }));
      g?.renameRoom?.(roomId, type || `Room ${roomId.replace("room_", "")}`);
    }
    render();
  }

  function onKeyDown(event) {
    if (event.key === "Escape" && open) { open = false; render(); launch?.focus(); }
  }

  return {
    mount() {
      ensure();
      document.addEventListener("keydown", onKeyDown);
      const observer = new MutationObserver(() => ensure());
      observer.observe(document.documentElement, { childList: true, subtree: true });
      return () => { observer.disconnect(); document.removeEventListener("keydown", onKeyDown); root?.remove(); launch?.remove(); };
    },
    render,
  };
}

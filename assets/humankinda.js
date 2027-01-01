const F = (e) => JSON.parse(JSON.stringify(e));
function xe(e = 30) {
  const o = [], a = [];
  let u = "";
  return {
    capture(d) {
      const l = F(d), b = JSON.stringify(l);
      b !== u && (u && o.push(JSON.parse(u)), o.length > e && o.shift(), u = b, a.length = 0);
    },
    reset(d) {
      o.length = 0, a.length = 0, u = JSON.stringify(F(d));
    },
    undo(d) {
      if (!o.length) return null;
      a.push(F(d));
      const l = o.pop();
      return u = JSON.stringify(l), F(l);
    },
    redo(d) {
      if (!a.length) return null;
      o.push(F(d));
      const l = a.pop();
      return u = JSON.stringify(l), F(l);
    },
    canUndo: () => o.length > 0,
    canRedo: () => a.length > 0
  };
}
const D = () => ({ happiness: 60, health: 75, cleanliness: 65, lastGameMinute: null });
function G(e, o) {
  const a = { ...D(), ...e }, u = {
    feed: { happiness: 8, health: 5 },
    play: { happiness: 20 },
    brush: { cleanliness: 25, happiness: 3 },
    vet: { health: 25, cleanliness: 10 }
  }[o];
  if (!u) return { care: a, error: "That pet care action is unavailable." };
  for (const [d, l] of Object.entries(u)) a[d] = Math.max(0, Math.min(100, a[d] + l));
  return { care: a };
}
function $e(e, o, a) {
  if (!Number.isFinite(o) || o <= 0) return e;
  const u = Math.min(72, o / 60), d = {};
  for (const [l, b] of Object.entries(e))
    d[l] = {
      ...b,
      happiness: Math.max(0, b.happiness - u * 0.45),
      cleanliness: Math.max(0, b.cleanliness - u * 0.25),
      health: Math.max(0, b.health - (b.happiness < 20 || b.cleanliness < 15 ? u * 0.12 : 0)),
      lastGameMinute: a
    };
  return d;
}
const _ = [
  { id: "social", label: "Have a meaningful conversation", event: "social", reward: 50 },
  { id: "pet", label: "Care for a pet", event: "pet", reward: 50 },
  { id: "outing", label: "Spend time somewhere new", event: "outing", reward: 50 },
  { id: "home", label: "Use a room that suits the activity", event: "room", reward: 50 }
];
function ne(e, o) {
  if (e.goals.active && e.goals.day === o) return e;
  const a = [...e.goals.history, ...e.goals.items || []].filter((l) => !e.goals.claimed.includes(l.id)), u = Math.abs(o || 1) % _.length, d = [0, 1, 2].map((l) => {
    const b = _[(u + l) % _.length];
    return { ...b, id: `${o}:${b.id}`, done: !1 };
  });
  return { ...e, goals: { active: !0, day: o, items: d, claimed: e.goals.claimed, history: a } };
}
function we(e, o) {
  return e.goals.active ? {
    ...e,
    goals: {
      ...e.goals,
      items: e.goals.items.map((a) => a.event === o ? { ...a, done: !0 } : a)
    }
  } : e;
}
function Se(e, o) {
  const a = [...e.goals.items, ...e.goals.history].find((u) => u.id === o);
  return !(a != null && a.done) || e.goals.claimed.includes(o) ? { save: e, reward: 0 } : { save: { ...e, goals: { ...e.goals, claimed: [...e.goals.claimed, o] } }, reward: a.reward || 50 };
}
const ae = 3, se = "humankinda_expansion", Ce = () => ({
  version: ae,
  relationships: {},
  petCare: {},
  goals: { active: !1, day: null, items: [], claimed: [], history: [] },
  roomProfiles: {},
  lots: {},
  milestones: []
}), T = (e, o) => {
  const a = Number(e);
  return Number.isFinite(a) ? Math.max(0, Math.min(100, a)) : o;
};
function B(e) {
  const o = e && typeof e == "object" ? e : {}, a = Ce(), u = {};
  for (const [p, f] of Object.entries(o.relationships || {}))
    !f || typeof f != "object" || (u[p] = {
      friendship: T(f.friendship, 0),
      romance: T(f.romance, 0),
      family: typeof f.family == "string" ? f.family : f.family ? "family" : "",
      milestones: Array.isArray(f.milestones) ? [...new Set(f.milestones.filter((j) => typeof j == "string"))] : []
    });
  const d = {};
  for (const [p, f] of Object.entries(o.petCare || {}))
    !f || typeof f != "object" || (d[p] = {
      happiness: T(f.happiness, 60),
      health: T(f.health, 75),
      cleanliness: T(f.cleanliness, 65),
      lastGameMinute: Number.isFinite(Number(f.lastGameMinute)) ? Number(f.lastGameMinute) : null
    });
  const l = o.goals && typeof o.goals == "object" ? o.goals : {}, b = l.day !== null && l.day !== void 0 && Number.isFinite(Number(l.day)) ? Number(l.day) : null, y = (Array.isArray(l.items) ? l.items : []).filter((p) => p && typeof p == "object").map((p, f) => {
    const j = { friend: "social", visit: "outing" }[p.event || p.key] || p.event || p.key || "social";
    return { ...p, id: typeof p.id == "string" ? p.id : `${b ?? "legacy"}:${p.key || f}`, event: j, reward: Number(p.reward) || 50, done: !!p.done };
  }), w = Array.isArray(l.claimed) ? l.claimed.map((p) => {
    var f;
    return typeof p == "number" ? (f = y[p]) == null ? void 0 : f.id : p;
  }).filter((p) => typeof p == "string") : [], P = {};
  for (const [p, f] of Object.entries(o.roomProfiles || {}))
    P[p] = typeof f == "string" ? { type: f } : f && typeof f == "object" ? { type: typeof f.type == "string" ? f.type : "" } : { type: "" };
  return {
    ...a,
    ...o,
    version: ae,
    relationships: u,
    petCare: d,
    goals: {
      active: !!l.active,
      day: b,
      items: y,
      claimed: [...new Set(w)],
      history: Array.isArray(l.history) ? l.history.filter((p) => p && typeof p.id == "string") : []
    },
    roomProfiles: P,
    lots: o.lots && typeof o.lots == "object" ? o.lots : {},
    milestones: Array.isArray(o.milestones) ? [...new Set(o.milestones.filter((p) => typeof p == "string"))] : []
  };
}
function je(e = globalThis.localStorage) {
  let o = null;
  try {
    if (o = JSON.parse(e.getItem(se) || "null"), !o) {
      const a = JSON.parse(e.getItem("plumbob_autosave") || "null");
      o = (a == null ? void 0 : a.expansion) || null;
    }
  } catch {
    o = null;
  }
  return B(o);
}
function ie(e, o = globalThis.localStorage) {
  const a = B(e);
  return o.setItem(se, JSON.stringify(a)), a;
}
const re = (e, o) => [e, o].sort().join("::");
function le(e, o, a) {
  return e.relationships[re(o, a)] || {
    friendship: 0,
    romance: 0,
    family: "",
    milestones: []
  };
}
function Y(e, o, a, u, d = 15) {
  if (!o || !a || o.id === a.id) return { save: e, error: "Choose two different Sims." };
  if (!(/* @__PURE__ */ new Set(["friendship", "romance", "family"])).has(u)) return { save: e, error: "That relationship action is unavailable." };
  if (u === "romance" && (o.age !== "Adult" || a.age !== "Adult"))
    return { save: e, error: "Romance is available between adults." };
  const l = re(o.id, a.id), b = le(e, o.id, a.id), k = { ...b, milestones: [...b.milestones] };
  u === "family" ? k.family = k.family ? "" : "family" : k[u] = Math.min(100, (k[u] || 0) + d);
  for (const [y, w] of [["friendship", [25, 60, 90]], ["romance", [30, 65, 90]]])
    for (const P of w) {
      const p = `${y}:${P}`;
      k[y] >= P && !k.milestones.includes(p) && k.milestones.push(p);
    }
  return {
    save: { ...e, relationships: { ...e.relationships, [l]: k } },
    value: k,
    milestone: k.milestones.find((y) => !b.milestones.includes(y)) || null
  };
}
const Oe = {
  "Living room": { need: "Social", amount: 12, objects: ["sofa"] },
  Bedroom: { need: "Energy", amount: 18, objects: ["bed"] },
  Kitchen: { need: "Hunger", amount: 15, objects: ["fridge", "dining_table"] },
  Bathroom: { need: "Hygiene", amount: 18, objects: ["shower", "toilet"] },
  "Pet space": { need: "Fun", amount: 12, objects: ["cat_tower", "dog_bed", "food_bowls"] },
  "Hobby room": { need: "Fun", amount: 15, objects: ["desk", "bookshelf"] },
  "Community room": { need: "Social", amount: 18, objects: ["sofa", "dining_table"] }
};
function Ne(e, o) {
  let a = !1;
  for (let u = 0, d = o.length - 1; u < o.length; d = u++) {
    const l = o[u], b = o[d];
    l.z > e.z != b.z > e.z && e.x < (b.x - l.x) * (e.z - l.z) / (b.z - l.z || 1e-9) + l.x && (a = !a);
  }
  return a;
}
function Me(e, o) {
  return o.filter((a) => Ne({ x: a.x, z: a.z }, e.polygon || []));
}
function X(e, o, a) {
  const u = Me(e, o), d = Oe[a], l = !!(d && d.objects.some((k) => u.some((y) => y.type === k))), b = e.areaSqft < 40 ? "Cramped" : e.areaSqft > 100 ? "Spacious" : "Comfortable";
  return { count: u.length, moodlet: b, type: a, usable: l, need: d == null ? void 0 : d.need, amount: (d == null ? void 0 : d.amount) || 0 };
}
const ce = {
  restaurant: {
    title: "Restaurant outing",
    summary: "Order a meal for the selected Sim. A meal costs $30.",
    actions: [{ id: "restaurant", label: "Order meal ($30)", cost: 30 }]
  },
  mall: {
    title: "Mall afternoon",
    summary: "Try a new outfit for $50 or visit the job board.",
    actions: [{ id: "mall", label: "Shop for an outfit ($50)", cost: 50 }],
    jobs: !0
  },
  park: {
    title: "Fresh air",
    summary: "Restore Fun and Social. Bring a pet for a fetch or play session.",
    actions: [{ id: "park", label: "Take a walk", cost: 0 }],
    petAction: !0
  },
  vet: {
    title: "Pet clinic",
    summary: "A $50 checkup improves health and cleanliness.",
    actions: [{ id: "vet", label: "Checkup ($50)", cost: 50 }],
    petAction: !0
  },
  community: {
    title: "Community Commons",
    summary: "Connect the neighborhood, meet people, and build your Community Organizer career.",
    actions: [{ id: "community", label: "Host a community gathering", cost: 0 }],
    jobs: !0
  }
};
function Ae(e, o) {
  var a;
  return e === "park" && o === "park-pet" ? { id: o, cost: 0 } : ((a = ce[e]) == null ? void 0 : a.actions.find((u) => u.id === o)) || null;
}
const Ee = ["Living room", "Bedroom", "Kitchen", "Bathroom", "Pet space", "Hobby room", "Community room"], Pe = [
  ["home", "Home", "🏡"],
  ["restaurant", "Restaurant", "🍽️"],
  ["mall", "Mall", "🛍️"],
  ["park", "Park", "🌳"],
  ["vet", "Vet clinic", "🩺"],
  ["community", "Community Commons", "🌿"]
], Re = { Hunger: 75, Energy: 80, Fun: 70, Social: 70, Hygiene: 75 }, S = (e) => String(e ?? "").replace(/[&<>"']/g, (o) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[o]), N = (e, o, a = "") => `<button type="button" class="hk65-btn" data-action="${S(o)}" ${a}>${e}</button>`, Q = (e, o) => `${e.location || "home"}::${o.id}`;
function Le({ getSave: e, setSave: o, onSave: a, history: u }) {
  let d = !1, l = "life", b = "", k = "", y, w, P = "";
  function p() {
    return window.hkSandbox;
  }
  function f(n) {
    var i;
    const t = (n == null ? void 0 : n.household) || [];
    return t.some((s) => s.id === b) || (b = ((i = t[0]) == null ? void 0 : i.id) || ""), b;
  }
  function j(n) {
    o(n(e())), a();
  }
  function R(n, t) {
    const i = p();
    !i || !n || i.setNeeds((s) => {
      const v = { ...s }, x = { ...Re, ...(s == null ? void 0 : s[n]) || {} };
      for (const [h, r] of Object.entries(t)) x[h] = Math.max(0, Math.min(100, Number(x[h] || 0) + r));
      return v[n] = x, v;
    });
  }
  function E(n) {
    j((t) => we(t, n));
  }
  function O(n) {
    var t;
    (t = p()) == null || t.toast(n);
  }
  function K() {
    const n = document.querySelector("header");
    n && (w != null && w.isConnected || (w = document.createElement("button"), w.id = "hk-v65-launch", w.className = "hk65-launch", w.type = "button", w.textContent = "🌱 Life & goals", w.setAttribute("aria-label", "Open the life and goals panel"), w.addEventListener("click", () => {
      var t;
      d = !d, C(), d && ((t = y.querySelector("button:not([disabled])")) == null || t.focus());
    }), n.append(w)), y != null && y.isConnected || (y = document.createElement("section"), y.id = "hk-v65-panel", y.setAttribute("role", "dialog"), y.setAttribute("aria-modal", "false"), y.setAttribute("aria-label", "Life and goals"), document.body.append(y), y.addEventListener("click", ke), y.addEventListener("change", ve)), C());
  }
  function de(n) {
    const t = n.household || [];
    return t.length ? `<label class="hk65-field">Playing as <select data-select="sim">${t.map((i) => `<option value="${S(i.id)}" ${i.id === f(n) ? "selected" : ""}>${S(i.name)}</option>`).join("")}</select></label>` : "<p>Add a Sim to begin playing.</p>";
  }
  function ue(n, t) {
    const i = n.household || [];
    return `${de(n)}<p class="hk65-muted">Spend time together to build friendship and romance. Family bonds and romance are always optional.</p>` + (i.length < 2 ? '<article class="hk65-card">Create or add another Sim to explore relationships.</article>' : i.map((s, v) => i.slice(v + 1).map((x) => {
      const h = le(t, s.id, x.id), r = b === s.id ? s : x, c = r.id === s.id ? x : s;
      return `<article class="hk65-card"><strong>${S(s.name)} &amp; ${S(x.name)}</strong><div class="hk65-stats">Friendship ${h.friendship} · Romance ${h.romance}${h.family ? " · Family" : ""}</div><div class="hk65-actions">${N(`💬 Talk to ${S(c.name)}`, `social:friendship:${r.id}:${c.id}`)}${N(`💞 Romance ${S(c.name)}`, `social:romance:${r.id}:${c.id}`, s.age === "Adult" && x.age === "Adult" ? "" : 'disabled title="Romance is for adults"')}${N(h.family ? "Remove family bond" : "Set family bond", `social:family:${r.id}:${c.id}`)}</div>${h.milestones.length ? `<small>Milestones: ${S(h.milestones.join(", "))}</small>` : ""}</article>`;
    }).join("")).join(""));
  }
  function pe(n, t) {
    const i = n.pets || [];
    return i.length ? i.map((s) => {
      const v = { ...D(), ...t.petCare[s.id] || {} };
      return `<article class="hk65-card"><strong>${s.kind === "cat" ? "🐱" : "🐶"} ${S(s.name)}</strong><div class="hk65-stats">Happiness ${Math.round(v.happiness)} · Health ${Math.round(v.health)} · Cleanliness ${Math.round(v.cleanliness)}</div><div class="hk65-meter"><i style="width:${v.happiness}%"></i></div><div class="hk65-actions">${N("🥣 Feed", `pet:feed:${s.id}`)}${N("🎾 Play", `pet:play:${s.id}`)}${N("🧼 Brush", `pet:brush:${s.id}`)}${N("🩺 Vet visit ($50)", `pet:vet:${s.id}`)}</div></article>`;
    }).join("") : '<article class="hk65-card">Adopt a pet to add care routines and outings to your household.</article>';
  }
  function me(n, t) {
    var v, x;
    const i = ((v = n.getRooms) == null ? void 0 : v.call(n)) || [];
    if (!i.length) return '<article class="hk65-card">Build an enclosed room to give it a purpose. Room bonuses depend on size and furniture.</article>';
    const s = ((x = n.getLot) == null ? void 0 : x.call(n).objects) || [];
    return i.map((h) => {
      const r = t.roomProfiles[Q(n, h)] || t.roomProfiles[h.name] || { type: "" }, c = r.type ? X(h, s, r.type) : { count: 0, moodlet: h.areaSqft < 40 ? "Cramped" : h.areaSqft > 100 ? "Spacious" : "Comfortable", usable: !1 }, g = r.type;
      return `<article class="hk65-card"><strong>${S(h.name)}</strong><div class="hk65-stats">${Math.round(h.areaSqft)} sq ft · ${c.moodlet} · ${c.count} furnishings</div><label class="hk65-field">Room purpose <select data-select="room" data-room="${S(h.id)}"><option value="">Unassigned</option>${Ee.map((m) => `<option ${g === m ? "selected" : ""}>${m}</option>`).join("")}</select></label>${g ? `<div class="hk65-actions">${N(`${c.usable ? "Use" : "Needs furniture"} · ${g}`, `room:${h.id}`, c.usable ? "" : "disabled")}</div>` : ""}</article>`;
    }).join("");
  }
  function fe(n) {
    const t = n.goals;
    if (!t.active) return `<article class="hk65-card"><strong>Optional goals for today</strong><p>Try social time, pet care, an outing, and using a purposeful room. Each finished goal pays $50 when claimed.</p>${N("Start today’s goals", "goals:start")}</article>`;
    const i = [...t.items, ...t.history.filter((s) => s.done && !t.claimed.includes(s.id))];
    return `<p class="hk65-muted">Day ${t.day} · Optional goals · Unclaimed completed goals stay available.</p>` + i.map((s) => `<article class="hk65-card"><strong>${s.done ? "✅" : "🌟"} ${S(s.label)}</strong><div class="hk65-actions">${s.done ? N(t.claimed.includes(s.id) ? "Reward claimed" : "Claim $" + s.reward, `goal:claim:${S(s.id)}`, t.claimed.includes(s.id) ? "disabled" : "") : '<span class="hk65-muted">Make progress during normal play</span>'}</div></article>`).join("");
  }
  function he(n) {
    const t = (n.pets || []).map((i) => `<option value="${S(i.id)}" ${i.id === k ? "selected" : ""}>${S(i.name)}</option>`).join("");
    return `<p class="hk65-muted">Each place has activities that connect to needs, relationships, careers, and goals.</p><div class="hk65-place-grid">${Pe.map(([i, s, v]) => `<button class="hk65-place ${n.location === i ? "active" : ""}" type="button" data-action="travel:${i}" ${n.location === i ? 'aria-current="location"' : ""}><span>${v}</span>${s}</button>`).join("")}</div>${t ? `<label class="hk65-field">Pet joining the outing <select data-select="pet">${t}</select></label>` : ""}` + be(n);
  }
  function be(n) {
    var v, x;
    f(n);
    const t = k && (n.pets || []).some((h) => h.id === k) ? k : (x = (v = n.pets) == null ? void 0 : v[0]) == null ? void 0 : x.id;
    k = t || "";
    const i = (h, r) => N(h, `activity:${r}`), s = ce[n.location];
    if (s) {
      const h = s.actions.filter((c) => !(n.location === "vet" && c.id === "vet")).map((c) => i(c.label, c.id)).join(""), r = s.petAction ? t ? i(n.location === "park" ? `Play with ${n.pets.find((c) => c.id === t).name}` : `Check up ${n.pets.find((c) => c.id === t).name} ($50)`, n.location === "park" ? "park-pet" : "vet") : n.location === "vet" ? '<span class="hk65-muted">Bring a pet for a checkup.</span>' : "" : "";
      return `<article class="hk65-card"><strong>${S(s.title)}</strong><p>${S(s.summary)}</p><div class="hk65-actions">${h}${r}${s.jobs ? N("Open job center", "jobs") : ""}</div></article>`;
    }
    return `<article class="hk65-card"><strong>At home</strong><p>Choose a room purpose and use it to restore the matching need.</p>${N("Open room activities", "tab:rooms")}</article>`;
  }
  function C(n = p()) {
    var x, h;
    if (!y || !n) return;
    const t = e();
    if (y.hidden = !d, !d) return;
    const i = JSON.stringify([l, b, k, n.location, n.mode, n.household, n.pets, n.needs, n.gameTime, n.money, t, (x = n.getRooms) == null ? void 0 : x.call(n), (h = n.getLot) == null ? void 0 : h.call(n)]);
    if (i === P) return;
    P = i;
    const s = [["life", "Relationships"], ["pets", "Pet care"], ["rooms", "Rooms"], ["places", "Places"], ["goals", "Goals"], ["build", "Build"]], v = {
      life: ue(n, t),
      pets: pe(n, t),
      rooms: me(n, t),
      places: he(n),
      goals: fe(t),
      build: `${u.controls()}<p class="hk65-muted">Undo and redo cover wall, floor, and furnishing edits on the current lot.</p>`
    };
    y.innerHTML = `<header class="hk65-head"><div><strong>🌱 Your sandbox</strong><small>Play at your own pace</small></div><button class="hk65-close" type="button" data-action="close" aria-label="Close panel">×</button></header><nav aria-label="Sandbox systems">${s.map(([r, c]) => `<button type="button" data-tab="${r}" class="${l === r ? "selected" : ""}" aria-current="${l === r ? "page" : "false"}">${c}</button>`).join("")}</nav><div class="hk65-content">${v[l]}</div>`, y.querySelectorAll("[data-tab]").forEach((r) => r.addEventListener("click", () => {
      l = r.dataset.tab, C(n);
    }));
  }
  function ye(n) {
    var i;
    const t = p();
    if (!(!t || t.location === n)) {
      if (t.location) {
        const s = (i = t.getLot) == null ? void 0 : i.call(t);
        s && j((v) => ({ ...v, lots: { ...v.lots, [t.location]: s } }));
      }
      t.travel(n), n !== "home" && E("outing"), C();
    }
  }
  function ge(n) {
    var i, s, v, x, h;
    const t = p();
    if (t) {
      if (n === "close") {
        d = !1, C(), w == null || w.focus();
        return;
      }
      if (n.startsWith("tab:")) {
        l = n.slice(4), C();
        return;
      }
      if (n.startsWith("travel:")) {
        ye(n.slice(7));
        return;
      }
      if (n.startsWith("social:")) {
        const [, r, c, g] = n.split(":"), m = t.household.find((L) => L.id === c), M = t.household.find((L) => L.id === g);
        let A;
        if (j((L) => (A = Y(L, m, M, r), A.save)), A != null && A.error) {
          O(A.error);
          return;
        }
        t.setMode("live"), R(c, { Social: 12, Fun: r === "romance" ? 8 : 3 }), R(g, { Social: 10, Fun: r === "romance" ? 7 : 2 }), E("social"), O(A.milestone ? `Relationship milestone reached: ${A.milestone}` : r === "family" ? "Family bond updated" : "Relationship grew closer"), C();
        return;
      }
      if (n.startsWith("pet:")) {
        const [, r, c] = n.split(":"), g = t.pets.find((m) => m.id === c);
        if (!g) return;
        if (r === "vet" && t.money < 50) {
          O("A vet visit costs $50");
          return;
        }
        r === "vet" && t.setMoney((m) => m - 50), j((m) => {
          const M = G(m.petCare[c], r);
          return { ...m, petCare: { ...m.petCare, [c]: M.care } };
        }), t.setPets((m) => m.map((M) => M.id === c ? { ...M, care: e().petCare[c] } : M)), t.setMode("live"), r !== "vet" && E("pet"), r === "play" && R(f(t), { Fun: 12, Social: 4 }), O(`${g.name}: ${r === "vet" ? "checkup complete" : r + "ed"}`), C();
        return;
      }
      if (n.startsWith("activity:")) {
        const r = n.slice(9), c = f(t), g = Ae(t.location, r);
        if (!g) return;
        if (t.money < g.cost) {
          O(`This activity costs $${g.cost}`);
          return;
        }
        if (r === "restaurant")
          (i = t.orderMeal) == null || i.call(t, c), E("social");
        else if (r === "mall")
          (s = t.shopOutfit) == null || s.call(t, c), R(c, { Fun: 10 });
        else if (r === "park")
          R(c, { Fun: 18, Social: 8, Energy: -3 }), E("social");
        else if (r === "park-pet") {
          if (!k) return;
          j((m) => ({ ...m, petCare: { ...m.petCare, [k]: G(m.petCare[k], "play").care } })), R(c, { Fun: 18, Social: 8 }), E("pet"), E("social");
        } else if (r === "vet") {
          if (!k) {
            O("Bring a pet for a checkup");
            return;
          }
          t.setMoney((m) => m - 50), j((m) => ({ ...m, petCare: { ...m.petCare, [k]: G(m.petCare[k], "vet").care } })), O("Checkup complete: health and cleanliness improved");
        } else r === "community" && (t.setMode("live"), t.household.forEach((m) => R(m.id, { Social: 8, Fun: 5 })), t.household.forEach((m, M) => t.household.slice(M + 1).forEach((A) => j((L) => ({ ...Y(L, m, A, "friendship", 5).save })))), E("social"), O("The gathering brought the neighborhood together"));
        t.setMode("live"), C();
        return;
      }
      if (n === "jobs") {
        (v = t.openJobCenter) == null || v.call(t);
        return;
      }
      if (n.startsWith("room:")) {
        const r = n.slice(5), c = (((x = t.getRooms) == null ? void 0 : x.call(t)) || []).find((M) => M.id === r), g = e().roomProfiles[r];
        if (!c || !(g != null && g.type)) return;
        const m = X(c, ((h = t.getLot) == null ? void 0 : h.call(t).objects) || [], g.type);
        if (!m.usable) {
          O(`Add ${g.type.toLowerCase()} furniture first`);
          return;
        }
        R(f(t), { [m.need]: m.amount }), E("room"), t.setMode("live"), O(`${g.type} helped restore ${m.need}`), C();
        return;
      }
      if (n === "goals:start") {
        j((r) => {
          var c;
          return ne(r, ((c = t.gameTime) == null ? void 0 : c.day) || 1);
        }), O("Optional goals started for today"), C();
        return;
      }
      if (n.startsWith("goal:claim:")) {
        const r = n.slice(11);
        let c = 0;
        j((g) => {
          const m = Se(g, r);
          return c = m.reward, m.save;
        }), c ? (t.setMoney((g) => g + c), O(`Goal reward: +$${c}`)) : O("That goal is already claimed or not complete"), C();
        return;
      }
      (n === "build:undo" || n === "build:redo") && (u.apply(n.endsWith("undo") ? "undo" : "redo"), C());
    }
  }
  function ke(n) {
    const t = n.target.closest("[data-action]");
    t && !t.disabled && ge(t.dataset.action);
  }
  function ve(n) {
    var s, v;
    const t = n.target.closest("[data-select]");
    if (!t) return;
    const i = p();
    if (t.dataset.select === "sim" && (b = t.value), t.dataset.select === "pet" && (k = t.value), t.dataset.select === "room") {
      const x = t.dataset.room, h = t.value, r = (((s = i == null ? void 0 : i.getRooms) == null ? void 0 : s.call(i)) || []).find((g) => g.id === x);
      if (!r) return;
      const c = Q(i, r);
      j((g) => ({ ...g, roomProfiles: { ...g.roomProfiles, [c]: { type: h } } })), (v = i == null ? void 0 : i.renameRoom) == null || v.call(i, x, h || `Room ${x.replace("room_", "")}`);
    }
    C();
  }
  function V(n) {
    n.key === "Escape" && d && (d = !1, C(), w == null || w.focus());
  }
  return {
    mount() {
      K(), document.addEventListener("keydown", V);
      const n = new MutationObserver(() => K());
      return n.observe(document.documentElement, { childList: !0, subtree: !0 }), () => {
        n.disconnect(), document.removeEventListener("keydown", V), y == null || y.remove(), w == null || w.remove();
      };
    },
    render: C
  };
}
function Fe() {
  if (document.getElementById("hk-v65-styles")) return;
  const e = document.createElement("style");
  e.id = "hk-v65-styles", e.textContent = `
    .hk65-launch,.hk65-btn{border:1px solid #d8cdbf;background:#fffdf9;color:#30261d;border-radius:999px;padding:8px 11px;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer}
    .hk65-launch{margin-left:5px;white-space:nowrap}.hk65-launch:hover,.hk65-btn:hover{border-color:#4c8a2e;background:#f1f8ea}
    .hk65-btn:focus-visible,.hk65-launch:focus-visible,#hk-v65-panel button:focus-visible,#hk-v65-panel select:focus-visible{outline:3px solid #326719;outline-offset:2px}
    .hk65-btn:disabled{cursor:not-allowed;opacity:.55}.hk65-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .hk65-head strong{font-size:15px}.hk65-head small{display:block;margin-top:3px;color:#66594d;font-size:11px}
    .hk65-close{border:0;border-radius:50%;background:#eee5d9;color:#30261d;width:34px;height:34px;font-size:22px;cursor:pointer}
    #hk-v65-panel{position:fixed;z-index:7100;top:76px;right:12px;width:min(460px,calc(100vw - 24px));max-height:calc(100vh - 92px);overflow:auto;box-sizing:border-box;padding:16px;background:#fffdf9;color:#30261d;border:1px solid #d8cdbf;border-radius:20px;box-shadow:0 14px 40px rgba(43,33,24,.24);font:13px/1.45 system-ui,sans-serif}
    #hk-v65-panel[hidden]{display:none}#hk-v65-panel nav{display:flex;gap:5px;overflow:auto;margin:14px 0 11px;padding:1px}
    #hk-v65-panel nav button{border:0;border-radius:999px;background:#eee5d9;color:#514337;padding:8px 10px;white-space:nowrap;font:700 11px system-ui;cursor:pointer}
    #hk-v65-panel nav button.selected{background:#315e20;color:#fff}#hk-v65-panel nav button:focus-visible{outline:3px solid #315e20}
    .hk65-content{display:grid;gap:9px}.hk65-card{padding:12px;border:1px solid #e3d9cd;border-radius:14px;background:#fff}
    .hk65-card p,.hk65-muted{margin:5px 0;color:#5f5348;font-size:12px}.hk65-card small{display:block;margin-top:7px;color:#51463c;font-size:11px}
    .hk65-stats{margin-top:5px;color:#564b40;font-size:11px}.hk65-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
    .hk65-field{display:grid;gap:4px;margin-top:8px;color:#4a3d31;font-size:11px;font-weight:700}
    .hk65-field select{min-height:34px;border:1px solid #cfc3b5;border-radius:8px;padding:6px 9px;background:#fff;color:#30261d;font:12px system-ui}
    .hk65-meter{height:6px;margin-top:7px;border-radius:8px;background:#ebe4dc;overflow:hidden}.hk65-meter i{display:block;height:100%;border-radius:8px;background:#598a38}
    .hk65-place-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.hk65-place{min-height:58px;border:1px solid #ded4c9;border-radius:12px;background:#fff;color:#30261d;font:700 11px system-ui;cursor:pointer}
    .hk65-place span{display:block;font-size:18px}.hk65-place.active{background:#315e20;color:#fff;border-color:#315e20}
    @media(max-width:560px){#hk-v65-panel{top:auto;right:0;bottom:0;width:100%;max-height:min(78vh,700px);border-radius:20px 20px 0 0;padding:14px}.hk65-place-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.hk65-btn{padding:8px 9px}}
  `, document.head.append(e);
}
let $ = je(), J = null, Z, ee = !1, ze = 0, te = null;
const I = xe(40);
function z() {
  return window.hkSandbox;
}
function H(e = z()) {
  var o;
  return ((o = e == null ? void 0 : e.getLot) == null ? void 0 : o.call(e)) || { walls: [], floors: [], objects: [] };
}
function Te(e = z()) {
  const o = (e == null ? void 0 : e.gameTime) || {};
  return (Number(o.day || 1) - 1) * 1440 + Number(o.hour || 0) * 60 + Number(o.minute || 0);
}
function q() {
  var e;
  try {
    const o = z();
    if (o != null && o.location && ($ = { ...$, lots: { ...$.lots, [o.location]: H(o) } }), $ = ie($), ++ze % 5 === 0)
      try {
        const a = JSON.parse(localStorage.getItem("plumbob_autosave") || "null");
        a && (a.schemaVersion = 3, a.expansion = $, localStorage.setItem("plumbob_autosave", JSON.stringify(a)));
      } catch {
      }
  } catch (o) {
    console.warn("Could not persist humankinda save data", o), (e = z()) == null || e.toast("Could not save sandbox progress. Export a JSON backup.");
  }
}
const U = Le({
  getSave: () => $,
  setSave: (e) => {
    $ = B(e), window.hkExpansion = $;
  },
  onSave: q,
  history: {
    controls: () => `<div class="hk65-actions"><button type="button" class="hk65-btn" data-action="build:undo" ${I.canUndo() ? "" : "disabled"}>↶ Undo</button><button type="button" class="hk65-btn" data-action="build:redo" ${I.canRedo() ? "" : "disabled"}>↷ Redo</button></div>`,
    apply(e) {
      const o = z();
      if (!o) return;
      const a = I[e](H(o));
      a && o.setLot(a), q();
    }
  }
});
function Ie(e) {
  e && typeof e == "object" && ($ = B(e)), window.hkExpansion = $, ie($), U.render();
}
function W() {
  var u, d;
  const e = z();
  if (!e) return !1;
  window.hkLoadExpansion = Ie, window.hkExpansion = $, ee || (U.mount(), ee = !0);
  const o = Te(e), a = { ...$.petCare };
  for (const l of e.pets || [])
    a[l.id] || (a[l.id] = { ...D(), lastGameMinute: o });
  if (Object.keys(a).length !== Object.keys($.petCare).length && ($ = { ...$, petCare: a }), J !== null && o > J && Object.keys($.petCare).length) {
    const l = $e($.petCare, o - J, o);
    $ = { ...$, petCare: l };
  }
  return J = o, $.goals.active && $.goals.day !== (((u = e.gameTime) == null ? void 0 : u.day) || 1) && ($ = ne($, ((d = e.gameTime) == null ? void 0 : d.day) || 1)), te !== e.location ? (I.reset(H(e)), te = e.location) : (e.mode === "build" || e.mode === "furnish") && I.capture(H(e)), q(), U.render(), !0;
}
function oe() {
  if (Fe(), W()) return;
  let e = 0;
  Z = setInterval(() => {
    (W() || ++e > 150) && clearInterval(Z);
  }, 100);
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", oe, { once: !0 }) : oe();
setInterval(() => {
  window.hkSandbox && W();
}, 1e3);

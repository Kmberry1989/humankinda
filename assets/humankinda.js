const B = (e) => JSON.parse(JSON.stringify(e));
function $e(e = 30) {
  const t = [], a = [];
  let u = "";
  return {
    capture(i) {
      const s = B(i), f = JSON.stringify(s);
      f !== u && (u && t.push(JSON.parse(u)), t.length > e && t.shift(), u = f, a.length = 0);
    },
    reset(i) {
      t.length = 0, a.length = 0, u = JSON.stringify(B(i));
    },
    undo(i) {
      if (!t.length) return null;
      a.push(B(i));
      const s = t.pop();
      return u = JSON.stringify(s), B(s);
    },
    redo(i) {
      if (!a.length) return null;
      t.push(B(i));
      const s = a.pop();
      return u = JSON.stringify(s), B(s);
    },
    canUndo: () => t.length > 0,
    canRedo: () => a.length > 0
  };
}
const ne = () => ({ happiness: 60, health: 75, cleanliness: 65, lastGameMinute: null });
function X(e, t) {
  const a = { ...ne(), ...e }, u = {
    feed: { happiness: 8, health: 5 },
    play: { happiness: 20 },
    brush: { cleanliness: 25, happiness: 3 },
    vet: { health: 25, cleanliness: 10 }
  }[t];
  if (!u) return { care: a, error: "That pet care action is unavailable." };
  for (const [i, s] of Object.entries(u)) a[i] = Math.max(0, Math.min(100, a[i] + s));
  return { care: a };
}
function we(e, t, a) {
  if (!Number.isFinite(t) || t <= 0) return e;
  const u = Math.min(72, t / 60), i = {};
  for (const [s, f] of Object.entries(e))
    i[s] = {
      ...f,
      happiness: Math.max(0, f.happiness - u * 0.45),
      cleanliness: Math.max(0, f.cleanliness - u * 0.25),
      health: Math.max(0, f.health - (f.happiness < 20 || f.cleanliness < 15 ? u * 0.12 : 0)),
      lastGameMinute: a
    };
  return i;
}
const Z = [
  { id: "social", label: "Have a meaningful conversation", event: "social", reward: 50 },
  { id: "pet", label: "Care for a pet", event: "pet", reward: 50 },
  { id: "outing", label: "Spend time somewhere new", event: "outing", reward: 50 },
  { id: "home", label: "Use a room that suits the activity", event: "room", reward: 50 }
];
function pe(e, t) {
  if (e.goals.active && e.goals.day === t) return e;
  const a = [...e.goals.history, ...e.goals.items || []].filter((s) => !e.goals.claimed.includes(s.id)), u = Math.abs(t || 1) % Z.length, i = [0, 1, 2].map((s) => {
    const f = Z[(u + s) % Z.length];
    return { ...f, id: `${t}:${f.id}`, done: !1 };
  });
  return { ...e, goals: { active: !0, day: t, items: i, claimed: e.goals.claimed, history: a } };
}
function Se(e, t) {
  return e.goals.active ? {
    ...e,
    goals: {
      ...e.goals,
      items: e.goals.items.map((a) => a.event === t ? { ...a, done: !0 } : a)
    }
  } : e;
}
function Ce(e, t) {
  const a = [...e.goals.items, ...e.goals.history].find((u) => u.id === t);
  return !(a != null && a.done) || e.goals.claimed.includes(t) ? { save: e, reward: 0 } : { save: { ...e, goals: { ...e.goals, claimed: [...e.goals.claimed, t] } }, reward: a.reward || 50 };
}
const fe = 3, he = "humankinda_expansion", je = () => ({
  version: fe,
  relationships: {},
  petCare: {},
  goals: { active: !1, day: null, items: [], claimed: [], history: [] },
  roomProfiles: {},
  lots: {},
  milestones: []
}), _ = (e, t) => {
  const a = Number(e);
  return Number.isFinite(a) ? Math.max(0, Math.min(100, a)) : t;
};
function Y(e) {
  const t = e && typeof e == "object" ? e : {}, a = je(), u = {};
  for (const [p, h] of Object.entries(t.relationships || {}))
    !h || typeof h != "object" || (u[p] = {
      friendship: _(h.friendship, 0),
      romance: _(h.romance, 0),
      family: typeof h.family == "string" ? h.family : h.family ? "family" : "",
      milestones: Array.isArray(h.milestones) ? [...new Set(h.milestones.filter((E) => typeof E == "string"))] : []
    });
  const i = {};
  for (const [p, h] of Object.entries(t.petCare || {}))
    !h || typeof h != "object" || (i[p] = {
      happiness: _(h.happiness, 60),
      health: _(h.health, 75),
      cleanliness: _(h.cleanliness, 65),
      lastGameMinute: Number.isFinite(Number(h.lastGameMinute)) ? Number(h.lastGameMinute) : null
    });
  const s = t.goals && typeof t.goals == "object" ? t.goals : {}, f = s.day !== null && s.day !== void 0 && Number.isFinite(Number(s.day)) ? Number(s.day) : null, g = (Array.isArray(s.items) ? s.items : []).filter((p) => p && typeof p == "object").map((p, h) => {
    const E = { friend: "social", visit: "outing" }[p.event || p.key] || p.event || p.key || "social";
    return { ...p, id: typeof p.id == "string" ? p.id : `${f ?? "legacy"}:${p.key || h}`, event: E, reward: Number(p.reward) || 50, done: !!p.done };
  }), v = Array.isArray(s.claimed) ? s.claimed.map((p) => {
    var h;
    return typeof p == "number" ? (h = g[p]) == null ? void 0 : h.id : p;
  }).filter((p) => typeof p == "string") : [], N = {};
  for (const [p, h] of Object.entries(t.roomProfiles || {}))
    N[p] = typeof h == "string" ? { type: h } : h && typeof h == "object" ? { type: typeof h.type == "string" ? h.type : "" } : { type: "" };
  return {
    ...a,
    ...t,
    version: fe,
    relationships: u,
    petCare: i,
    goals: {
      active: !!s.active,
      day: f,
      items: g,
      claimed: [...new Set(v)],
      history: Array.isArray(s.history) ? s.history.filter((p) => p && typeof p.id == "string") : []
    },
    roomProfiles: N,
    lots: t.lots && typeof t.lots == "object" ? t.lots : {},
    milestones: Array.isArray(t.milestones) ? [...new Set(t.milestones.filter((p) => typeof p == "string"))] : []
  };
}
function Me(e = globalThis.localStorage) {
  let t = null;
  try {
    if (t = JSON.parse(e.getItem(he) || "null"), !t) {
      const a = JSON.parse(e.getItem("plumbob_autosave") || "null");
      t = (a == null ? void 0 : a.expansion) || null;
    }
  } catch {
    t = null;
  }
  return Y(t);
}
function me(e, t = globalThis.localStorage) {
  const a = Y(e);
  return t.setItem(he, JSON.stringify(a)), a;
}
const be = (e, t) => [e, t].sort().join("::");
function ye(e, t, a) {
  return e.relationships[be(t, a)] || {
    friendship: 0,
    romance: 0,
    family: "",
    milestones: []
  };
}
function ie(e, t, a, u, i = 15) {
  if (!t || !a || t.id === a.id) return { save: e, error: "Choose two different Sims." };
  if (!(/* @__PURE__ */ new Set(["friendship", "romance", "family"])).has(u)) return { save: e, error: "That relationship action is unavailable." };
  if (u === "romance" && (t.age !== "Adult" || a.age !== "Adult"))
    return { save: e, error: "Romance is available between adults." };
  const s = be(t.id, a.id), f = ye(e, t.id, a.id), k = { ...f, milestones: [...f.milestones] };
  u === "family" ? k.family = k.family ? "" : "family" : k[u] = Math.min(100, (k[u] || 0) + i);
  for (const [g, v] of [["friendship", [25, 60, 90]], ["romance", [30, 65, 90]]])
    for (const N of v) {
      const p = `${g}:${N}`;
      k[g] >= N && !k.milestones.includes(p) && k.milestones.push(p);
    }
  return {
    save: { ...e, relationships: { ...e.relationships, [s]: k } },
    value: k,
    milestone: k.milestones.find((g) => !f.milestones.includes(g)) || null
  };
}
const Ee = {
  "Living room": { need: "Social", amount: 12, objects: ["sofa"] },
  Bedroom: { need: "Energy", amount: 18, objects: ["bed"] },
  Kitchen: { need: "Hunger", amount: 15, objects: ["fridge", "dining_table"] },
  Bathroom: { need: "Hygiene", amount: 18, objects: ["shower", "toilet"] },
  "Pet space": { need: "Fun", amount: 12, objects: ["cat_tower", "dog_bed", "food_bowls"] },
  "Hobby room": { need: "Fun", amount: 15, objects: ["desk", "bookshelf"] },
  "Community room": { need: "Social", amount: 18, objects: ["sofa", "dining_table"] }
};
function Ae(e, t) {
  let a = !1;
  for (let u = 0, i = t.length - 1; u < t.length; i = u++) {
    const s = t[u], f = t[i];
    s.z > e.z != f.z > e.z && e.x < (f.x - s.x) * (e.z - s.z) / (f.z - s.z || 1e-9) + s.x && (a = !a);
  }
  return a;
}
function Oe(e, t) {
  return t.filter((a) => Ae({ x: a.x, z: a.z }, e.polygon || []));
}
function se(e, t, a) {
  const u = Oe(e, t), i = Ee[a], s = !!(i && i.objects.some((k) => u.some((g) => g.type === k))), f = e.areaSqft < 40 ? "Cramped" : e.areaSqft > 100 ? "Spacious" : "Comfortable";
  return { count: u.length, moodlet: f, type: a, usable: s, need: i == null ? void 0 : i.need, amount: (i == null ? void 0 : i.amount) || 0 };
}
const ge = {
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
function Ne(e, t) {
  var a;
  return e === "park" && t === "park-pet" ? { id: t, cost: 0 } : ((a = ge[e]) == null ? void 0 : a.actions.find((u) => u.id === t)) || null;
}
const ze = ["Living room", "Bedroom", "Kitchen", "Bathroom", "Pet space", "Hobby room", "Community room"], Re = [
  ["home", "Home", "🏡"],
  ["restaurant", "Restaurant", "🍽️"],
  ["mall", "Mall", "🛍️"],
  ["park", "Park", "🌳"],
  ["vet", "Vet clinic", "🩺"],
  ["community", "Community Commons", "🌿"]
], Le = { Hunger: 75, Energy: 80, Fun: 70, Social: 70, Hygiene: 75 }, M = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), A = (e, t, a = "") => `<button type="button" class="hk65-btn" data-action="${M(t)}" ${a}>${e}</button>`, re = (e, t) => `${e.location || "home"}::${t.id}`;
function Pe({ getSave: e, setSave: t, onSave: a, history: u }) {
  let i = !1, s = "life", f = "", k = "", g, v, N = "";
  function p() {
    return window.hkSandbox;
  }
  function h(n) {
    var l;
    const o = (n == null ? void 0 : n.household) || [];
    return o.some((r) => r.id === f) || (f = ((l = o[0]) == null ? void 0 : l.id) || ""), f;
  }
  function E(n) {
    t(n(e())), a();
  }
  function O(n, o) {
    const l = p();
    !l || !n || l.setNeeds((r) => {
      const $ = { ...r }, w = { ...Le, ...(r == null ? void 0 : r[n]) || {} };
      for (const [b, c] of Object.entries(o)) w[b] = Math.max(0, Math.min(100, Number(w[b] || 0) + c));
      return $[n] = w, $;
    });
  }
  function z(n) {
    E((o) => Se(o, n));
  }
  function C(n) {
    var o;
    (o = p()) == null || o.toast(n);
  }
  function G() {
    const n = document.querySelector("header");
    n && (v != null && v.isConnected || (v = document.createElement("button"), v.id = "hk-v65-launch", v.className = "hk65-launch", v.type = "button", v.textContent = "🌱 Life & goals", v.setAttribute("aria-label", "Open the life and goals panel"), v.addEventListener("click", () => {
      var o;
      i = !i, j(), i && ((o = g.querySelector("button:not([disabled])")) == null || o.focus());
    }), n.append(v)), g != null && g.isConnected || (g = document.createElement("section"), g.id = "hk-v65-panel", g.setAttribute("role", "dialog"), g.setAttribute("aria-modal", "false"), g.setAttribute("aria-label", "Life and goals"), document.body.append(g), g.addEventListener("click", xe), g.addEventListener("change", ve)), j());
  }
  function Q(n) {
    const o = n.household || [];
    return o.length ? `<label class="hk65-field">Playing as <select data-select="sim">${o.map((l) => `<option value="${M(l.id)}" ${l.id === h(n) ? "selected" : ""}>${M(l.name)}</option>`).join("")}</select></label>` : "<p>Add a Sim to begin playing.</p>";
  }
  function y(n, o) {
    const l = n.household || [];
    return `${Q(n)}<p class="hk65-muted">Spend time together to build friendship and romance. Family bonds and romance are always optional.</p>` + (l.length < 2 ? '<article class="hk65-card">Create or add another Sim to explore relationships.</article>' : l.map((r, $) => l.slice($ + 1).map((w) => {
      const b = ye(o, r.id, w.id), c = f === r.id ? r : w, d = c.id === r.id ? w : r;
      return `<article class="hk65-card"><strong>${M(r.name)} &amp; ${M(w.name)}</strong><div class="hk65-stats">Friendship ${b.friendship} · Romance ${b.romance}${b.family ? " · Family" : ""}</div><div class="hk65-actions">${A(`💬 Talk to ${M(d.name)}`, `social:friendship:${c.id}:${d.id}`)}${A(`💞 Romance ${M(d.name)}`, `social:romance:${c.id}:${d.id}`, r.age === "Adult" && w.age === "Adult" ? "" : 'disabled title="Romance is for adults"')}${A(b.family ? "Remove family bond" : "Set family bond", `social:family:${c.id}:${d.id}`)}</div>${b.milestones.length ? `<small>Milestones: ${M(b.milestones.join(", "))}</small>` : ""}</article>`;
    }).join("")).join(""));
  }
  function T(n, o) {
    const l = n.pets || [];
    return l.length ? l.map((r) => {
      const $ = { ...ne(), ...o.petCare[r.id] || {} };
      return `<article class="hk65-card"><strong>${r.kind === "cat" ? "🐱" : "🐶"} ${M(r.name)}</strong><div class="hk65-stats">Happiness ${Math.round($.happiness)} · Health ${Math.round($.health)} · Cleanliness ${Math.round($.cleanliness)}</div><div class="hk65-meter"><i style="width:${$.happiness}%"></i></div><div class="hk65-actions">${A("🥣 Feed", `pet:feed:${r.id}`)}${A("🎾 Play", `pet:play:${r.id}`)}${A("🧼 Brush", `pet:brush:${r.id}`)}${A("🩺 Vet visit ($50)", `pet:vet:${r.id}`)}</div></article>`;
    }).join("") : '<article class="hk65-card">Adopt a pet to add care routines and outings to your household.</article>';
  }
  function L(n, o) {
    var $, w;
    const l = (($ = n.getRooms) == null ? void 0 : $.call(n)) || [];
    if (!l.length) return '<article class="hk65-card">Build an enclosed room to give it a purpose. Room bonuses depend on size and furniture.</article>';
    const r = ((w = n.getLot) == null ? void 0 : w.call(n).objects) || [];
    return l.map((b) => {
      const c = o.roomProfiles[re(n, b)] || o.roomProfiles[b.name] || { type: "" }, d = c.type ? se(b, r, c.type) : { count: 0, moodlet: b.areaSqft < 40 ? "Cramped" : b.areaSqft > 100 ? "Spacious" : "Comfortable", usable: !1 }, x = c.type;
      return `<article class="hk65-card"><strong>${M(b.name)}</strong><div class="hk65-stats">${Math.round(b.areaSqft)} sq ft · ${d.moodlet} · ${d.count} furnishings</div><label class="hk65-field">Room purpose <select data-select="room" data-room="${M(b.id)}"><option value="">Unassigned</option>${ze.map((m) => `<option ${x === m ? "selected" : ""}>${m}</option>`).join("")}</select></label>${x ? `<div class="hk65-actions">${A(`${d.usable ? "Use" : "Needs furniture"} · ${x}`, `room:${b.id}`, d.usable ? "" : "disabled")}</div>` : ""}</article>`;
    }).join("");
  }
  function U(n) {
    const o = n.goals;
    if (!o.active) return `<article class="hk65-card"><strong>Optional goals for today</strong><p>Try social time, pet care, an outing, and using a purposeful room. Each finished goal pays $50 when claimed.</p>${A("Start today’s goals", "goals:start")}</article>`;
    const l = [...o.items, ...o.history.filter((r) => r.done && !o.claimed.includes(r.id))];
    return `<p class="hk65-muted">Day ${o.day} · Optional goals · Unclaimed completed goals stay available.</p>` + l.map((r) => `<article class="hk65-card"><strong>${r.done ? "✅" : "🌟"} ${M(r.label)}</strong><div class="hk65-actions">${r.done ? A(o.claimed.includes(r.id) ? "Reward claimed" : "Claim $" + r.reward, `goal:claim:${M(r.id)}`, o.claimed.includes(r.id) ? "disabled" : "") : '<span class="hk65-muted">Make progress during normal play</span>'}</div></article>`).join("");
  }
  function I(n) {
    const o = (n.pets || []).map((l) => `<option value="${M(l.id)}" ${l.id === k ? "selected" : ""}>${M(l.name)}</option>`).join("");
    return `<p class="hk65-muted">Each place has activities that connect to needs, relationships, careers, and goals.</p><div class="hk65-place-grid">${Re.map(([l, r, $]) => `<button class="hk65-place ${n.location === l ? "active" : ""}" type="button" data-action="travel:${l}" ${n.location === l ? 'aria-current="location"' : ""}><span>${$}</span>${r}</button>`).join("")}</div>${o ? `<label class="hk65-field">Pet joining the outing <select data-select="pet">${o}</select></label>` : ""}` + D(n);
  }
  function D(n) {
    var $, w;
    h(n);
    const o = k && (n.pets || []).some((b) => b.id === k) ? k : (w = ($ = n.pets) == null ? void 0 : $[0]) == null ? void 0 : w.id;
    k = o || "";
    const l = (b, c) => A(b, `activity:${c}`), r = ge[n.location];
    if (r) {
      const b = r.actions.filter((d) => !(n.location === "vet" && d.id === "vet")).map((d) => l(d.label, d.id)).join(""), c = r.petAction ? o ? l(n.location === "park" ? `Play with ${n.pets.find((d) => d.id === o).name}` : `Check up ${n.pets.find((d) => d.id === o).name} ($50)`, n.location === "park" ? "park-pet" : "vet") : n.location === "vet" ? '<span class="hk65-muted">Bring a pet for a checkup.</span>' : "" : "";
      return `<article class="hk65-card"><strong>${M(r.title)}</strong><p>${M(r.summary)}</p><div class="hk65-actions">${b}${c}${r.jobs ? A("Open job center", "jobs") : ""}</div></article>`;
    }
    return `<article class="hk65-card"><strong>At home</strong><p>Choose a room purpose and use it to restore the matching need.</p>${A("Open room activities", "tab:rooms")}</article>`;
  }
  function j(n = p()) {
    var w, b;
    if (!g || !n) return;
    const o = e();
    if (g.hidden = !i, !i) return;
    const l = JSON.stringify([s, f, k, n.location, n.mode, n.household, n.pets, n.needs, n.gameTime, n.money, o, (w = n.getRooms) == null ? void 0 : w.call(n), (b = n.getLot) == null ? void 0 : b.call(n)]);
    if (l === N) return;
    N = l;
    const r = [["life", "Relationships"], ["pets", "Pet care"], ["rooms", "Rooms"], ["places", "Places"], ["goals", "Goals"], ["build", "Build"]], $ = {
      life: y(n, o),
      pets: T(n, o),
      rooms: L(n, o),
      places: I(n),
      goals: U(o),
      build: `${u.controls()}<p class="hk65-muted">Undo and redo cover wall, floor, and furnishing edits on the current lot.</p>`
    };
    g.innerHTML = `<header class="hk65-head"><div><strong>🌱 Your sandbox</strong><small>Play at your own pace</small></div><button class="hk65-close" type="button" data-action="close" aria-label="Close panel">×</button></header><nav aria-label="Sandbox systems">${r.map(([c, d]) => `<button type="button" data-tab="${c}" class="${s === c ? "selected" : ""}" aria-current="${s === c ? "page" : "false"}">${d}</button>`).join("")}</nav><div class="hk65-content">${$[s]}</div>`, g.querySelectorAll("[data-tab]").forEach((c) => c.addEventListener("click", () => {
      s = c.dataset.tab, j(n);
    }));
  }
  function K(n) {
    var l;
    const o = p();
    if (!(!o || o.location === n)) {
      if (o.location) {
        const r = (l = o.getLot) == null ? void 0 : l.call(o);
        r && E(($) => ({ ...$, lots: { ...$.lots, [o.location]: r } }));
      }
      o.travel(n), n !== "home" && z("outing"), j();
    }
  }
  function ke(n) {
    var l, r, $, w, b;
    const o = p();
    if (o) {
      if (n === "close") {
        i = !1, j(), v == null || v.focus();
        return;
      }
      if (n.startsWith("tab:")) {
        s = n.slice(4), j();
        return;
      }
      if (n.startsWith("travel:")) {
        K(n.slice(7));
        return;
      }
      if (n.startsWith("social:")) {
        const [, c, d, x] = n.split(":"), m = o.household.find((F) => F.id === d), R = o.household.find((F) => F.id === x);
        let P;
        if (E((F) => (P = ie(F, m, R, c), P.save)), P != null && P.error) {
          C(P.error);
          return;
        }
        o.setMode("live"), O(d, { Social: 12, Fun: c === "romance" ? 8 : 3 }), O(x, { Social: 10, Fun: c === "romance" ? 7 : 2 }), z("social"), C(P.milestone ? `Relationship milestone reached: ${P.milestone}` : c === "family" ? "Family bond updated" : "Relationship grew closer"), j();
        return;
      }
      if (n.startsWith("pet:")) {
        const [, c, d] = n.split(":"), x = o.pets.find((m) => m.id === d);
        if (!x) return;
        if (c === "vet" && o.money < 50) {
          C("A vet visit costs $50");
          return;
        }
        c === "vet" && o.setMoney((m) => m - 50), E((m) => {
          const R = X(m.petCare[d], c);
          return { ...m, petCare: { ...m.petCare, [d]: R.care } };
        }), o.setPets((m) => m.map((R) => R.id === d ? { ...R, care: e().petCare[d] } : R)), o.setMode("live"), c !== "vet" && z("pet"), c === "play" && O(h(o), { Fun: 12, Social: 4 }), C(`${x.name}: ${c === "vet" ? "checkup complete" : c + "ed"}`), j();
        return;
      }
      if (n.startsWith("activity:")) {
        const c = n.slice(9), d = h(o), x = Ne(o.location, c);
        if (!x) return;
        if (o.money < x.cost) {
          C(`This activity costs $${x.cost}`);
          return;
        }
        if (c === "restaurant")
          (l = o.orderMeal) == null || l.call(o, d), z("social");
        else if (c === "mall")
          (r = o.shopOutfit) == null || r.call(o, d), O(d, { Fun: 10 });
        else if (c === "park")
          O(d, { Fun: 18, Social: 8, Energy: -3 }), z("social");
        else if (c === "park-pet") {
          if (!k) return;
          E((m) => ({ ...m, petCare: { ...m.petCare, [k]: X(m.petCare[k], "play").care } })), O(d, { Fun: 18, Social: 8 }), z("pet"), z("social");
        } else if (c === "vet") {
          if (!k) {
            C("Bring a pet for a checkup");
            return;
          }
          o.setMoney((m) => m - 50), E((m) => ({ ...m, petCare: { ...m.petCare, [k]: X(m.petCare[k], "vet").care } })), C("Checkup complete: health and cleanliness improved");
        } else c === "community" && (o.setMode("live"), o.household.forEach((m) => O(m.id, { Social: 8, Fun: 5 })), o.household.forEach((m, R) => o.household.slice(R + 1).forEach((P) => E((F) => ({ ...ie(F, m, P, "friendship", 5).save })))), z("social"), C("The gathering brought the neighborhood together"));
        o.setMode("live"), j();
        return;
      }
      if (n === "jobs") {
        ($ = o.openJobCenter) == null || $.call(o);
        return;
      }
      if (n.startsWith("room:")) {
        const c = n.slice(5), d = (((w = o.getRooms) == null ? void 0 : w.call(o)) || []).find((R) => R.id === c), x = e().roomProfiles[c];
        if (!d || !(x != null && x.type)) return;
        const m = se(d, ((b = o.getLot) == null ? void 0 : b.call(o).objects) || [], x.type);
        if (!m.usable) {
          C(`Add ${x.type.toLowerCase()} furniture first`);
          return;
        }
        O(h(o), { [m.need]: m.amount }), z("room"), o.setMode("live"), C(`${x.type} helped restore ${m.need}`), j();
        return;
      }
      if (n === "goals:start") {
        E((c) => {
          var d;
          return pe(c, ((d = o.gameTime) == null ? void 0 : d.day) || 1);
        }), C("Optional goals started for today"), j();
        return;
      }
      if (n.startsWith("goal:claim:")) {
        const c = n.slice(11);
        let d = 0;
        E((x) => {
          const m = Ce(x, c);
          return d = m.reward, m.save;
        }), d ? (o.setMoney((x) => x + d), C(`Goal reward: +$${d}`)) : C("That goal is already claimed or not complete"), j();
        return;
      }
      (n === "build:undo" || n === "build:redo") && (u.apply(n.endsWith("undo") ? "undo" : "redo"), j());
    }
  }
  function xe(n) {
    const o = n.target.closest("[data-action]");
    o && !o.disabled && ke(o.dataset.action);
  }
  function ve(n) {
    var r, $;
    const o = n.target.closest("[data-select]");
    if (!o) return;
    const l = p();
    if (o.dataset.select === "sim" && (f = o.value), o.dataset.select === "pet" && (k = o.value), o.dataset.select === "room") {
      const w = o.dataset.room, b = o.value, c = (((r = l == null ? void 0 : l.getRooms) == null ? void 0 : r.call(l)) || []).find((x) => x.id === w);
      if (!c) return;
      const d = re(l, c);
      E((x) => ({ ...x, roomProfiles: { ...x.roomProfiles, [d]: { type: b } } })), ($ = l == null ? void 0 : l.renameRoom) == null || $.call(l, w, b || `Room ${w.replace("room_", "")}`);
    }
    j();
  }
  function ae(n) {
    n.key === "Escape" && i && (i = !1, j(), v == null || v.focus());
  }
  return {
    mount() {
      G(), document.addEventListener("keydown", ae);
      const n = new MutationObserver(() => G());
      return n.observe(document.documentElement, { childList: !0, subtree: !0 }), () => {
        n.disconnect(), document.removeEventListener("keydown", ae), g == null || g.remove(), v == null || v.remove();
      };
    },
    render: j
  };
}
function Te() {
  if (document.getElementById("hk-v65-styles")) return;
  const e = document.createElement("style");
  e.id = "hk-v65-styles", e.textContent = `
    header > div:first-child > div:first-child{background-color:transparent!important;background-image:url("./assets/humankinda-mark.png");background-size:cover;background-position:center}
    header > div:first-child > div:first-child>div{display:none}
    #hk-v63-guide,#hk-v63-guide-launch{display:none!important}
    .hk-menu-launch{display:grid;place-items:center;width:30px;height:30px;margin-left:4px;border:0;border-radius:10px;background:#f2e8d8;color:#2b2118;font-size:22px;line-height:1;cursor:pointer}
    .hk-menu-launch:hover{background:#e5efdc}.hk-menu-launch:focus-visible{outline:3px solid #315e20;outline-offset:2px}
    #hk-start-screen{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;padding:22px;box-sizing:border-box;background:radial-gradient(ellipse at 18% 20%,rgba(126,217,87,.18),transparent 36%),radial-gradient(ellipse at 82% 78%,rgba(246,202,104,.18),transparent 32%),rgba(246,239,230,.97);backdrop-filter:blur(10px);color:#2b2118;font-family:system-ui,sans-serif}
    #hk-start-screen[hidden]{display:none}.hk-start-card{width:min(440px,100%);text-align:center;padding:34px 28px 26px;border:1px solid #e2d8ca;border-radius:30px;background:rgba(255,253,249,.9);box-shadow:0 24px 70px rgba(43,33,24,.12)}
    .hk-start-logo{display:block;width:136px;height:136px;object-fit:contain;margin:0 auto 4px}.hk-start-brand{font-size:36px;font-weight:850;letter-spacing:-1.7px;line-height:1.1}
    .hk-start-tagline{margin:9px 0 24px;color:#64574b;font-size:15px}.hk-start-actions{display:grid;gap:9px}
    .hk-start-primary,.hk-start-secondary,.hk-start-continue{min-height:46px;padding:11px 16px;border-radius:14px;font:750 13px system-ui;cursor:pointer}
    .hk-start-primary{border:1px solid #315e20;background:#315e20;color:#fff}.hk-start-primary:hover{background:#244918}
    .hk-start-secondary,.hk-start-continue{border:1px solid #d8cdbf;background:#fff;color:#30261d}.hk-start-secondary:hover,.hk-start-continue:hover{border-color:#598a38;background:#f4f9ef}
    .hk-start-foot{display:block;margin-top:19px;color:#786b5e;font-size:11px}
    .hk-tour-card{position:fixed;left:24px;bottom:24px;width:min(390px,calc(100vw - 32px));box-sizing:border-box;padding:17px 18px;border:1px solid #ddd2c5;border-radius:20px;background:#fffdf9;color:#2b2118;box-shadow:0 14px 40px rgba(43,33,24,.2)}
    .hk-tour-top{display:flex;align-items:center;justify-content:space-between;color:#5b7f3b;font-size:10px;font-weight:800;letter-spacing:.07em}.hk-tour-close{border:0;background:transparent;color:#64574b;font-size:24px;cursor:pointer}
    .hk-tour-card h2{margin:11px 0 3px;font-size:19px;letter-spacing:-.3px}.hk-tour-card p{margin:0;color:#5f5348;font-size:13px}.hk-tour-actions{display:flex;justify-content:flex-end;gap:7px;margin-top:14px}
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
    @media(max-width:560px){#hk-start-screen{padding:14px}.hk-start-card{padding:26px 20px 21px}.hk-start-logo{width:112px;height:112px}.hk-start-brand{font-size:32px}.hk-tour-card{left:10px;bottom:10px;width:calc(100vw - 20px)}#hk-v65-panel{top:auto;right:0;bottom:0;width:100%;max-height:min(78vh,700px);border-radius:20px 20px 0 0;padding:14px}.hk65-place-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.hk65-btn{padding:8px 9px}}
  `, document.head.append(e);
}
const J = [
  { mode: "build", title: "Make a little space", note: "Draw a wall. Add a door when it feels right." },
  { mode: "furnish", title: "Make it yours", note: "Choose a few pieces for your home." },
  { mode: "live", title: "Meet your household", note: "Switch to Live whenever you’re ready." }
];
function Fe() {
  let e, t = !0, a = -1, u = !1, i, s = null;
  const f = () => window.hkSandbox, k = () => !!(localStorage.getItem("plumbob_autosave") || localStorage.getItem("plumbob_saves"));
  function g() {
    const y = f();
    s !== null || typeof (y == null ? void 0 : y.isRunning) != "boolean" || (s = y.isRunning, s && y.setRunning(!1));
  }
  function v() {
    const y = f();
    s !== null && y && y.setRunning(s), s = null;
  }
  function N() {
    const y = document.querySelector("header");
    if (y && !document.getElementById("hk-main-menu-launch")) {
      i = document.createElement("button"), i.id = "hk-main-menu-launch", i.className = "hk-menu-launch", i.type = "button", i.textContent = "⌂", i.setAttribute("aria-label", "Open main menu"), i.title = "Main menu", i.addEventListener("click", p);
      const L = y.querySelector("span.font-extrabold");
      L ? L.after(i) : y.prepend(i);
    }
    let T = !1;
    e != null && e.isConnected ? T && C() : (T = !0, e = document.createElement("section"), e.id = "hk-start-screen", e.setAttribute("role", "dialog"), e.setAttribute("aria-modal", "true"), e.setAttribute("aria-label", "humankinda main menu"), document.body.append(e), e.addEventListener("click", G), C());
  }
  function p() {
    var y;
    g(), t = !0, a = -1, C(), (y = e.querySelector("button")) == null || y.focus();
  }
  function h() {
    t = !1, a = -1, C(), v(), i == null || i.focus();
  }
  function E() {
    var y;
    a = 0, t = !1, (y = f()) == null || y.setMode("build"), v(), C();
  }
  function O() {
    a = -1, t = !1, C(), v(), i == null || i.focus();
  }
  function z() {
    var y;
    if (a >= J.length - 1) {
      O();
      return;
    }
    a += 1, (y = f()) == null || y.setMode(J[a].mode), C();
  }
  function C() {
    if (e && (e.hidden = !t && a < 0, !e.hidden))
      if (t) {
        const y = k() ? '<button type="button" class="hk-start-continue" data-action="continue">Continue your life</button>' : "";
        e.innerHTML = `<div class="hk-start-card"><img class="hk-start-logo" src="./assets/humankinda-mark.png" alt=""><div class="hk-start-brand">humankinda</div><p class="hk-start-tagline">A little life, your way.</p><div class="hk-start-actions"><button type="button" class="hk-start-primary" data-action="tour">Show me around</button><button type="button" class="hk-start-secondary" data-action="play">Explore freely</button>${y}</div><span class="hk-start-foot">Your world. Your pace.</span></div>`;
      } else {
        const y = J[a];
        e.innerHTML = `<article class="hk-tour-card" aria-live="polite"><div class="hk-tour-top"><span>QUICK TOUR · ${a + 1} / ${J.length}</span><button type="button" class="hk-tour-close" data-action="skip" aria-label="Skip tour">×</button></div><h2>${y.title}</h2><p>${y.note}</p><div class="hk-tour-actions"><button type="button" class="hk-start-secondary" data-action="skip">Skip tour</button><button type="button" class="hk-start-primary" data-action="next">${a === J.length - 1 ? "Finish" : "Next"}</button></div></article>`;
      }
  }
  function G(y) {
    var U, I, D, j, K;
    const T = y.target.closest("[data-action]");
    if (!T) return;
    const L = T.dataset.action;
    L === "tour" && E(), L === "play" && ((U = f()) == null || U.setMode("build"), h()), L === "continue" && (localStorage.getItem("plumbob_autosave") ? (D = (I = f()) == null ? void 0 : I.restoreAutosave) == null || D.call(I) : (K = (j = f()) == null ? void 0 : j.openLoad) == null || K.call(j), h()), L === "next" && z(), L === "skip" && O();
  }
  function Q(y) {
    y.key === "Escape" && (t || a >= 0) && (t ? h() : O());
  }
  return {
    mount() {
      if (u) return;
      u = !0, g(), N(), document.addEventListener("keydown", Q), new MutationObserver(() => N()).observe(document.documentElement, { childList: !0, subtree: !0 });
    }
  };
}
let S = Me(), W = null, le, ce = !1, Ie = 0, de = null;
const q = $e(40);
function H() {
  return window.hkSandbox;
}
function V(e = H()) {
  var t;
  return ((t = e == null ? void 0 : e.getLot) == null ? void 0 : t.call(e)) || { walls: [], floors: [], objects: [] };
}
function Be(e = H()) {
  const t = (e == null ? void 0 : e.gameTime) || {};
  return (Number(t.day || 1) - 1) * 1440 + Number(t.hour || 0) * 60 + Number(t.minute || 0);
}
function ee() {
  var e;
  try {
    const t = H();
    if (t != null && t.location && (S = { ...S, lots: { ...S.lots, [t.location]: V(t) } }), S = me(S), ++Ie % 5 === 0)
      try {
        const a = JSON.parse(localStorage.getItem("plumbob_autosave") || "null");
        a && (a.schemaVersion = 3, a.expansion = S, localStorage.setItem("plumbob_autosave", JSON.stringify(a)));
      } catch {
      }
  } catch (t) {
    console.warn("Could not persist humankinda save data", t), (e = H()) == null || e.toast("Could not save sandbox progress. Export a JSON backup.");
  }
}
const He = Fe(), te = Pe({
  getSave: () => S,
  setSave: (e) => {
    S = Y(e), window.hkExpansion = S;
  },
  onSave: ee,
  history: {
    controls: () => `<div class="hk65-actions"><button type="button" class="hk65-btn" data-action="build:undo" ${q.canUndo() ? "" : "disabled"}>↶ Undo</button><button type="button" class="hk65-btn" data-action="build:redo" ${q.canRedo() ? "" : "disabled"}>↷ Redo</button></div>`,
    apply(e) {
      const t = H();
      if (!t) return;
      const a = q[e](V(t));
      a && t.setLot(a), ee();
    }
  }
});
function _e(e) {
  e && typeof e == "object" && (S = Y(e)), window.hkExpansion = S, me(S), te.render();
}
function oe() {
  var u, i;
  const e = H();
  if (!e) return !1;
  window.hkLoadExpansion = _e, window.hkExpansion = S, ce || (te.mount(), He.mount(), ce = !0);
  const t = Be(e), a = { ...S.petCare };
  for (const s of e.pets || [])
    a[s.id] || (a[s.id] = { ...ne(), lastGameMinute: t });
  if (Object.keys(a).length !== Object.keys(S.petCare).length && (S = { ...S, petCare: a }), W !== null && t > W && Object.keys(S.petCare).length) {
    const s = we(S.petCare, t - W, t);
    S = { ...S, petCare: s };
  }
  return W = t, S.goals.active && S.goals.day !== (((u = e.gameTime) == null ? void 0 : u.day) || 1) && (S = pe(S, ((i = e.gameTime) == null ? void 0 : i.day) || 1)), de !== e.location ? (q.reset(V(e)), de = e.location) : (e.mode === "build" || e.mode === "furnish") && q.capture(V(e)), ee(), te.render(), !0;
}
function ue() {
  if (Te(), oe()) return;
  let e = 0;
  le = setInterval(() => {
    (oe() || ++e > 150) && clearInterval(le);
  }, 100);
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ue, { once: !0 }) : ue();
setInterval(() => {
  window.hkSandbox && oe();
}, 1e3);

export const SAVE_VERSION = 3;
export const EXPANSION_KEY = "humankinda_expansion";

const emptySave = () => ({
  version: SAVE_VERSION,
  relationships: {},
  petCare: {},
  goals: { active: false, day: null, items: [], claimed: [], history: [] },
  roomProfiles: {},
  lots: {},
  milestones: [],
});

const clamp = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : fallback;
};

export function normalizeSave(input) {
  const source = input && typeof input === "object" ? input : {};
  const base = emptySave();
  const relationships = {};
  for (const [key, value] of Object.entries(source.relationships || {})) {
    if (!value || typeof value !== "object") continue;
    relationships[key] = {
      friendship: clamp(value.friendship, 0),
      romance: clamp(value.romance, 0),
      family: typeof value.family === "string" ? value.family : value.family ? "family" : "",
      milestones: Array.isArray(value.milestones) ? [...new Set(value.milestones.filter((item) => typeof item === "string"))] : [],
    };
  }
  const petCare = {};
  for (const [id, care] of Object.entries(source.petCare || {})) {
    if (!care || typeof care !== "object") continue;
    petCare[id] = {
      happiness: clamp(care.happiness, 60),
      health: clamp(care.health, 75),
      cleanliness: clamp(care.cleanliness, 65),
      lastGameMinute: Number.isFinite(Number(care.lastGameMinute)) ? Number(care.lastGameMinute) : null,
    };
  }
  const goalData = source.goals && typeof source.goals === "object" ? source.goals : {};
  const day = goalData.day !== null && goalData.day !== undefined && Number.isFinite(Number(goalData.day)) ? Number(goalData.day) : null;
  const legacyGoals = Array.isArray(goalData.items) ? goalData.items : [];
  const items = legacyGoals.filter((item) => item && typeof item === "object").map((item, index) => {
    const event = ({ friend: "social", visit: "outing" })[item.event || item.key] || item.event || item.key || "social";
    return { ...item, id: typeof item.id === "string" ? item.id : `${day ?? "legacy"}:${item.key || index}`, event, reward: Number(item.reward) || 50, done: Boolean(item.done) };
  });
  const claimed = Array.isArray(goalData.claimed) ? goalData.claimed.map((id) => typeof id === "number" ? items[id]?.id : id).filter((id) => typeof id === "string") : [];
  const roomProfiles = {};
  for (const [id, profile] of Object.entries(source.roomProfiles || {})) {
    roomProfiles[id] = typeof profile === "string" ? { type: profile } : profile && typeof profile === "object" ? { type: typeof profile.type === "string" ? profile.type : "" } : { type: "" };
  }
  return {
    ...base,
    ...source,
    version: SAVE_VERSION,
    relationships,
    petCare,
    goals: {
      active: Boolean(goalData.active),
      day,
      items,
      claimed: [...new Set(claimed)],
      history: Array.isArray(goalData.history) ? goalData.history.filter((item) => item && typeof item.id === "string") : [],
    },
    roomProfiles,
    lots: source.lots && typeof source.lots === "object" ? source.lots : {},
    milestones: Array.isArray(source.milestones) ? [...new Set(source.milestones.filter((item) => typeof item === "string"))] : [],
  };
}

export function readSave(storage = globalThis.localStorage) {
  let current = null;
  try {
    current = JSON.parse(storage.getItem(EXPANSION_KEY) || "null");
    if (!current) {
      const legacy = JSON.parse(storage.getItem("plumbob_autosave") || "null");
      current = legacy?.expansion || null;
    }
  } catch {
    current = null;
  }
  return normalizeSave(current);
}

export function writeSave(save, storage = globalThis.localStorage) {
  const normalized = normalizeSave(save);
  storage.setItem(EXPANSION_KEY, JSON.stringify(normalized));
  return normalized;
}

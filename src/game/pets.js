export const defaultPetCare = () => ({ happiness: 60, health: 75, cleanliness: 65, lastGameMinute: null });

export function applyPetCare(care, action) {
  const next = { ...defaultPetCare(), ...care };
  const changes = {
    feed: { happiness: 8, health: 5 },
    play: { happiness: 20 },
    brush: { cleanliness: 25, happiness: 3 },
    vet: { health: 25, cleanliness: 10 },
  }[action];
  if (!changes) return { care: next, error: "That pet care action is unavailable." };
  for (const [key, change] of Object.entries(changes)) next[key] = Math.max(0, Math.min(100, next[key] + change));
  return { care: next };
}

export function decayPetCare(careById, elapsedGameMinutes, nowMinute) {
  if (!Number.isFinite(elapsedGameMinutes) || elapsedGameMinutes <= 0) return careById;
  const hours = Math.min(72, elapsedGameMinutes / 60);
  const next = {};
  for (const [id, care] of Object.entries(careById)) {
    next[id] = {
      ...care,
      happiness: Math.max(0, care.happiness - hours * 0.45),
      cleanliness: Math.max(0, care.cleanliness - hours * 0.25),
      health: Math.max(0, care.health - (care.happiness < 20 || care.cleanliness < 15 ? hours * 0.12 : 0)),
      lastGameMinute: nowMinute,
    };
  }
  return next;
}

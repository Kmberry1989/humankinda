export const relationshipKey = (a, b) => [a, b].sort().join("::");

export function relationFor(save, a, b) {
  return save.relationships[relationshipKey(a, b)] || {
    friendship: 0,
    romance: 0,
    family: "",
    milestones: [],
  };
}

export function advanceRelationship(save, first, second, kind, amount = 15) {
  if (!first || !second || first.id === second.id) return { save, error: "Choose two different Sims." };
  if (!new Set(["friendship", "romance", "family"]).has(kind)) return { save, error: "That relationship action is unavailable." };
  if (kind === "romance" && (first.age !== "Adult" || second.age !== "Adult")) {
    return { save, error: "Romance is available between adults." };
  }
  const key = relationshipKey(first.id, second.id);
  const current = relationFor(save, first.id, second.id);
  const next = { ...current, milestones: [...current.milestones] };
  if (kind === "family") next.family = next.family ? "" : "family";
  else next[kind] = Math.min(100, (next[kind] || 0) + amount);
  for (const [field, thresholds] of [["friendship", [25, 60, 90]], ["romance", [30, 65, 90]]]) {
    for (const threshold of thresholds) {
      const milestone = `${field}:${threshold}`;
      if (next[field] >= threshold && !next.milestones.includes(milestone)) next.milestones.push(milestone);
    }
  }
  return {
    save: { ...save, relationships: { ...save.relationships, [key]: next } },
    value: next,
    milestone: next.milestones.find((item) => !current.milestones.includes(item)) || null,
  };
}

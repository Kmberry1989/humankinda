const definitions = [
  { id: "social", label: "Have a meaningful conversation", event: "social", reward: 50 },
  { id: "pet", label: "Care for a pet", event: "pet", reward: 50 },
  { id: "outing", label: "Spend time somewhere new", event: "outing", reward: 50 },
  { id: "home", label: "Use a room that suits the activity", event: "room", reward: 50 },
];

export function startDailyGoals(save, day) {
  if (save.goals.active && save.goals.day === day) return save;
  const history = [...save.goals.history, ...(save.goals.items || [])].filter((goal) => !save.goals.claimed.includes(goal.id));
  const rotation = Math.abs(day || 1) % definitions.length;
  const todays = [0, 1, 2].map((offset) => {
    const definition = definitions[(rotation + offset) % definitions.length];
    return { ...definition, id: `${day}:${definition.id}`, done: false };
  });
  return { ...save, goals: { active: true, day, items: todays, claimed: save.goals.claimed, history } };
}

export function markGoalEvent(save, event) {
  if (!save.goals.active) return save;
  return {
    ...save,
    goals: {
      ...save.goals,
      items: save.goals.items.map((goal) => goal.event === event ? { ...goal, done: true } : goal),
    },
  };
}

export function claimGoal(save, goalId) {
  const goal = [...save.goals.items, ...save.goals.history].find((item) => item.id === goalId);
  if (!goal?.done || save.goals.claimed.includes(goalId)) return { save, reward: 0 };
  return { save: { ...save, goals: { ...save.goals, claimed: [...save.goals.claimed, goalId] } }, reward: goal.reward || 50 };
}

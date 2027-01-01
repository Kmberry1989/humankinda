export const DESTINATION_ACTIVITIES = {
  restaurant: {
    title: "Restaurant outing",
    summary: "Order a meal for the selected Sim. A meal costs $30.",
    actions: [{ id: "restaurant", label: "Order meal ($30)", cost: 30 }],
  },
  mall: {
    title: "Mall afternoon",
    summary: "Try a new outfit for $50 or visit the job board.",
    actions: [{ id: "mall", label: "Shop for an outfit ($50)", cost: 50 }],
    jobs: true,
  },
  park: {
    title: "Fresh air",
    summary: "Restore Fun and Social. Bring a pet for a fetch or play session.",
    actions: [{ id: "park", label: "Take a walk", cost: 0 }],
    petAction: true,
  },
  vet: {
    title: "Pet clinic",
    summary: "A $50 checkup improves health and cleanliness.",
    actions: [{ id: "vet", label: "Checkup ($50)", cost: 50 }],
    petAction: true,
  },
  community: {
    title: "Community Commons",
    summary: "Connect the neighborhood, meet people, and build your Community Organizer career.",
    actions: [{ id: "community", label: "Host a community gathering", cost: 0 }],
    jobs: true,
  },
};

export function activityFor(location, id) {
  if (location === "park" && id === "park-pet") return { id, cost: 0 };
  return DESTINATION_ACTIVITIES[location]?.actions.find((activity) => activity.id === id) || null;
}

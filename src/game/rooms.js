const roomNeeds = {
  "Living room": { need: "Social", amount: 12, objects: ["sofa"] },
  Bedroom: { need: "Energy", amount: 18, objects: ["bed"] },
  Kitchen: { need: "Hunger", amount: 15, objects: ["fridge", "dining_table"] },
  Bathroom: { need: "Hygiene", amount: 18, objects: ["shower", "toilet"] },
  "Pet space": { need: "Fun", amount: 12, objects: ["cat_tower", "dog_bed", "food_bowls"] },
  "Hobby room": { need: "Fun", amount: 15, objects: ["desk", "bookshelf"] },
  "Community room": { need: "Social", amount: 18, objects: ["sofa", "dining_table"] },
};

export function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    const crosses = (a.z > point.z) !== (b.z > point.z) && point.x < ((b.x - a.x) * (point.z - a.z)) / ((b.z - a.z) || 1e-9) + a.x;
    if (crosses) inside = !inside;
  }
  return inside;
}

export function roomObjects(room, objects) {
  return objects.filter((object) => pointInPolygon({ x: object.x, z: object.z }, room.polygon || []));
}

export function evaluateRoom(room, objects, type) {
  const content = roomObjects(room, objects);
  const spec = roomNeeds[type];
  const hasRequiredFurniture = Boolean(spec && spec.objects.some((kind) => content.some((item) => item.type === kind)));
  const moodlet = room.areaSqft < 40 ? "Cramped" : room.areaSqft > 100 ? "Spacious" : "Comfortable";
  return { count: content.length, moodlet, type, usable: hasRequiredFurniture, need: spec?.need, amount: spec?.amount || 0 };
}

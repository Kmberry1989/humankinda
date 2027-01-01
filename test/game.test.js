import test from "node:test";
import assert from "node:assert/strict";
import { advanceRelationship, relationFor } from "../src/game/relationships.js";
import { applyPetCare, decayPetCare } from "../src/game/pets.js";
import { claimGoal, markGoalEvent, startDailyGoals } from "../src/game/goals.js";
import { evaluateRoom, pointInPolygon } from "../src/game/rooms.js";
import { createLotHistory } from "../src/game/build-history.js";
import { normalizeSave, readSave, writeSave } from "../src/game/save.js";
import { activityFor, DESTINATION_ACTIVITIES } from "../src/game/activities.js";

test("v64 expansion state migrates to the v3 save shape", () => {
  const migrated = normalizeSave({
    version: 2,
    relationships: { "a::b": { friendship: 30, family: true } },
    petCare: { p1: { happiness: 91, health: 80, cleanliness: 62 } },
    goals: { active: true, claimed: [0], items: [{ key: "friend", label: "Talk", done: true }] },
    roomProfiles: { "Room 1": "Bedroom" },
  });
  assert.equal(migrated.version, 3);
  assert.equal(migrated.relationships["a::b"].family, "family");
  assert.equal(migrated.petCare.p1.happiness, 91);
  assert.equal(migrated.goals.items[0].event, "social");
  assert.deepEqual(migrated.goals.claimed, [migrated.goals.items[0].id]);
  assert.equal(migrated.roomProfiles["Room 1"].type, "Bedroom");
});

test("version 3 data is stored beside legacy autosaves without renaming their keys", () => {
  const values = new Map([["plumbob_autosave", JSON.stringify({ expansion: { version: 2, relationships: { "a::b": { friendship: 10 } } } })]]);
  const storage = { getItem: (key) => values.get(key) || null, setItem: (key, value) => values.set(key, value) };
  const migrated = readSave(storage);
  assert.equal(migrated.version, 3);
  const saved = writeSave(migrated, storage);
  assert.equal(saved.version, 3);
  assert.ok(values.has("humankinda_expansion"));
  assert.ok(values.has("plumbob_autosave"));
});

test("relationships grow and romance is adult-only", () => {
  const start = normalizeSave();
  const alex = { id: "a", age: "Adult" }, maya = { id: "b", age: "Adult" }, child = { id: "c", age: "Child" };
  const friendship = advanceRelationship(start, alex, maya, "friendship", 30);
  assert.equal(relationFor(friendship.save, "a", "b").friendship, 30);
  assert.ok(relationFor(friendship.save, "a", "b").milestones.includes("friendship:25"));
  assert.equal(advanceRelationship(start, alex, child, "romance").error, "Romance is available between adults.");
  assert.equal(advanceRelationship(start, alex, maya, "family").value.family, "family");
});

test("pet care actions improve the right care meters and time can lower them", () => {
  const played = applyPetCare({ happiness: 50, health: 50, cleanliness: 50 }, "play").care;
  assert.equal(played.happiness, 70);
  const brushed = applyPetCare(played, "brush").care;
  assert.equal(brushed.cleanliness, 75);
  const decayed = decayPetCare({ p1: brushed }, 120, 300);
  assert.ok(decayed.p1.happiness < brushed.happiness);
  assert.deepEqual(decayPetCare({ p1: brushed }, -10, 100).p1, brushed);
});

test("daily goals are optional, track events, and pay only once", () => {
  let save = normalizeSave();
  assert.equal(save.goals.active, false);
  save = startDailyGoals(save, 1);
  const event = save.goals.items[0].event;
  save = markGoalEvent(save, event);
  const complete = save.goals.items.find((goal) => goal.event === event);
  assert.equal(complete.done, true);
  const firstClaim = claimGoal(save, complete.id);
  assert.equal(firstClaim.reward, 50);
  assert.equal(claimGoal(firstClaim.save, complete.id).reward, 0);
});

test("completed unclaimed goals remain available after the daily reset", () => {
  let save = startDailyGoals(normalizeSave(), 1);
  save = markGoalEvent(save, save.goals.items[0].event);
  const goal = save.goals.items[0];
  save = startDailyGoals(save, 2);
  assert.ok(save.goals.history.some((item) => item.id === goal.id && item.done));
  assert.equal(claimGoal(save, goal.id).reward, 50);
});

test("room evaluation detects furniture inside a room and usable purpose", () => {
  const room = { polygon: [{ x: 0, z: 0 }, { x: 4, z: 0 }, { x: 4, z: 4 }, { x: 0, z: 4 }], areaSqft: 172 };
  assert.equal(pointInPolygon({ x: 2, z: 2 }, room.polygon), true);
  assert.equal(pointInPolygon({ x: 8, z: 2 }, room.polygon), false);
  assert.equal(evaluateRoom(room, [{ type: "bed", x: 2, z: 2 }], "Bedroom").usable, true);
  assert.equal(evaluateRoom(room, [], "Bedroom").moodlet, "Spacious");
});

test("lot history supports undo and redo", () => {
  const history = createLotHistory();
  const original = { walls: [], floors: [], objects: [] };
  const edited = { ...original, objects: [{ type: "sofa", x: 1, z: 1 }] };
  history.capture(original);
  history.capture(edited);
  assert.deepEqual(history.undo(edited), original);
  assert.deepEqual(history.redo(original), edited);
  history.reset({ walls: [{ id: "other-lot" }], floors: [], objects: [] });
  assert.equal(history.canUndo(), false);
});

test("every destination has an activity and prices are enforced centrally", () => {
  for (const location of ["restaurant", "mall", "park", "vet", "community"]) {
    assert.ok(DESTINATION_ACTIVITIES[location]);
    assert.ok(DESTINATION_ACTIVITIES[location].actions.length);
  }
  assert.equal(activityFor("restaurant", "restaurant").cost, 30);
  assert.equal(activityFor("mall", "mall").cost, 50);
  assert.equal(activityFor("park", "park-pet").cost, 0);
});

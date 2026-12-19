import test from "node:test";
import assert from "node:assert/strict";
import { migrate } from "../src/context/api.js";
const account = {
  id: "a",
  rev: 1,
  state: {
    savedLocations: ["a"],
    favoritePoses: [],
    favorites: [],
    savedIdeas: [],
    collections: ["A"],
    recentLocations: [],
    plans: [],
    gallery: [],
    profile: { name: "User" },
  },
};
const raw = JSON.stringify({
  ...account.state,
  profile: { name: "Guest" },
  savedLocations: ["a", "b"],
  collections: ["B"],
  plans: [{ id: "p" }],
});
let stored = raw;
Object.defineProperty(globalThis, "localStorage", {
  value: { getItem: () => stored, setItem: (_, s) => (stored = s) },
});
test("decline retains guest saves", () => {
  globalThis.confirm = () => false;
  assert.equal(migrate(account), undefined);
  assert.equal(stored, raw);
});
test("failed merge retains both copies", async () => {
  globalThis.confirm = () => true;
  globalThis.fetch = async () => new Response("{}", { status: 409 });
  await assert.rejects(migrate(account));
  assert.equal(stored, raw);
  assert.deepEqual(account.state.collections, ["A"]);
});
test("union preserves account and guest profile, clears synced saves", async () => {
  globalThis.fetch = async (_, options) => new Response(options.body);
  const result = await migrate(account);
  assert.deepEqual(result.state.savedLocations, ["a", "b"]);
  assert.deepEqual(result.state.collections, ["A", "B"]);
  assert.equal(result.state.profile.name, "User");
  assert.equal(JSON.parse(stored).profile.name, "Guest");
  assert.deepEqual(JSON.parse(stored).plans, []);
  assert.equal(migrate(result), undefined);
});

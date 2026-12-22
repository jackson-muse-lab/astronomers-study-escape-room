// test.mjs — Node standard-library tests for the escape room.
// Run with: node test.mjs
//
// Covers: wrong-code rejection, lock-chain ordering (nothing opens
// out of sequence), the full winning path, progressive hints, clue
// discoverability (every code is derivable from in-room text), the
// hash screenshot states' underlying state transitions, and a syntax
// check of every JavaScript file in the project.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  createGameState,
  applyAction,
  inspect,
  currentObjective,
  DESK_CODE,
  DOOR_CODE,
} from "./game/src/puzzle-state.js";
import { nextHint, noteStageChange, hintTiersForStage } from "./game/src/hints.js";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
let passed = 0;

function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

// --- Wrong codes are rejected and change nothing ---------------------

check("wrong desk code is rejected", () => {
  const state = createGameState();
  const result = applyAction(state, { type: "enter-desk-code", code: "000" });
  assert.equal(result.success, false);
  assert.equal(result.event, "wrong-code");
  assert.equal(state.deskOpen, false);
  assert.deepEqual(state.inventory, []);
  assert.equal(state.attempts, 1);
});

check("near-miss desk codes are rejected", () => {
  const state = createGameState();
  for (const code of ["134", "341", "31", "3140", ""]) {
    assert.equal(applyAction(state, { type: "enter-desk-code", code }).success, false);
  }
  assert.equal(state.deskOpen, false);
});

// --- The lock chain cannot be skipped --------------------------------

check("cabinet stays locked without the brass key", () => {
  const state = createGameState();
  const result = applyAction(state, { type: "unlock-cabinet" });
  assert.equal(result.success, false);
  assert.equal(state.cabinetOpen, false);
  assert.deepEqual(state.inventory, []);
});

check("vent stays shut without the screwdriver", () => {
  const state = createGameState();
  applyAction(state, { type: "enter-desk-code", code: DESK_CODE });
  const result = applyAction(state, { type: "open-vent" });
  assert.equal(result.success, false);
  assert.equal(state.ventOpen, false);
});

check("door keypad is dead without the fuse, even with the right code", () => {
  const state = createGameState();
  assert.equal(applyAction(state, { type: "insert-fuse" }).success, false);
  const result = applyAction(state, { type: "enter-door-code", code: DOOR_CODE });
  assert.equal(result.success, false);
  assert.equal(result.event, "no-power");
  assert.equal(state.escaped, false);
});

check("wrong door code is rejected after powering", () => {
  const state = createGameState();
  applyAction(state, { type: "enter-desk-code", code: DESK_CODE });
  applyAction(state, { type: "unlock-cabinet" });
  applyAction(state, { type: "open-vent" });
  applyAction(state, { type: "insert-fuse" });
  const result = applyAction(state, { type: "enter-door-code", code: "8470" });
  assert.equal(result.success, false);
  assert.equal(result.event, "wrong-code");
  assert.equal(state.escaped, false);
});

// --- The full winning path -------------------------------------------

check("full escape path: painting code -> key -> screwdriver -> fuse -> clock code", () => {
  const state = createGameState();
  assert.equal(currentObjective(state), "Open the desk drawer.");

  let result = applyAction(state, { type: "enter-desk-code", code: DESK_CODE });
  assert.equal(result.success, true);
  assert.deepEqual(state.inventory, ["brass-key"]);
  assert.equal(state.stage, "desk-open");

  result = applyAction(state, { type: "unlock-cabinet" });
  assert.equal(result.success, true);
  assert.deepEqual(state.inventory, ["brass-key", "screwdriver"]);
  assert.equal(state.stage, "cabinet-open");

  result = applyAction(state, { type: "open-vent" });
  assert.equal(result.success, true);
  assert.deepEqual(state.inventory, ["brass-key", "screwdriver", "fuse"]);
  assert.equal(state.stage, "vent-open");

  result = applyAction(state, { type: "insert-fuse" });
  assert.equal(result.success, true);
  assert.equal(state.doorPowered, true);
  assert.deepEqual(state.inventory, ["brass-key", "screwdriver"]);
  assert.equal(state.stage, "powered");

  result = applyAction(state, { type: "enter-door-code", code: DOOR_CODE });
  assert.equal(result.success, true);
  assert.equal(result.event, "escaped");
  assert.equal(state.escaped, true);
  assert.equal(state.stage, "escaped");
  assert.equal(currentObjective(state), "You escaped the study.");
});

check("repeating a completed step is a harmless failure", () => {
  const state = createGameState();
  applyAction(state, { type: "enter-desk-code", code: DESK_CODE });
  const again = applyAction(state, { type: "enter-desk-code", code: DESK_CODE });
  assert.equal(again.success, false);
  assert.deepEqual(state.inventory, ["brass-key"]); // no duplicate key
});

// --- Clues actually contain the answers ------------------------------

check("painting and desk note make the desk code derivable", () => {
  const state = createGameState();
  const painting = inspect(state, "painting").message;
  assert.match(painting, /three lighthouses/);
  assert.match(painting, /one full moon/);
  assert.match(painting, /four gulls/);
  assert.match(inspect(state, "deskNote").message, /painting counts/);
  assert.equal(DESK_CODE, "314");
});

check("clock and cabinet note make the door code derivable", () => {
  const state = createGameState();
  assert.match(inspect(state, "clock").message, /8:47/);
  const note = inspect(state, "cabinetNote").message;
  assert.match(note, /hour/);
  assert.match(note, /minute/);
  assert.match(note, /vent/);
  assert.equal(DOOR_CODE, "0847");
});

// --- Progressive hints ------------------------------------------------

check("hints escalate within a stage and reset on progress", () => {
  const state = createGameState();
  const tiers = hintTiersForStage(state.stage);
  assert.equal(tiers.length, 3);

  const first = nextHint(state);
  const second = nextHint(state);
  const third = nextHint(state);
  assert.equal(first.text, tiers[0]);
  assert.equal(second.text, tiers[1]);
  assert.equal(third.text, tiers[2]);
  assert.equal(third.isFinalTier, true);
  assert.match(third.text, /314/); // final tier gives the answer
  assert.equal(state.hintsUsed, 3);

  // Extra asks stay on the final tier instead of running off the end.
  assert.equal(nextHint(state).text, tiers[2]);

  applyAction(state, { type: "enter-desk-code", code: DESK_CODE });
  noteStageChange(state);
  const fresh = nextHint(state);
  assert.equal(fresh.tier, 0);
  assert.equal(fresh.text, hintTiersForStage("desk-open")[0]);
});

check("every stage has three hint tiers", () => {
  for (const stage of ["start", "desk-open", "cabinet-open", "vent-open", "powered"]) {
    assert.equal(hintTiersForStage(stage).length, 3, stage);
  }
});

// --- Screenshot hash states rest on real transitions ------------------

check("shot=key state: desk open with brass key in inventory", () => {
  const state = createGameState();
  applyAction(state, { type: "enter-desk-code", code: "314" });
  assert.equal(state.deskOpen, true);
  assert.deepEqual(state.inventory, ["brass-key"]);
});

check("shot=win state: full chain ends escaped", () => {
  const state = createGameState();
  applyAction(state, { type: "enter-desk-code", code: "314" });
  applyAction(state, { type: "unlock-cabinet" });
  applyAction(state, { type: "open-vent" });
  applyAction(state, { type: "insert-fuse" });
  applyAction(state, { type: "enter-door-code", code: "0847" });
  assert.equal(state.escaped, true);
});

// --- Static guarantees -------------------------------------------------

check("no network references anywhere in game/", () => {
  const files = [
    "game/index.html",
    "game/style.css",
    ...readdirSync(path.join(rootDir, "game/src")).map((name) => `game/src/${name}`),
  ];
  for (const file of files) {
    const text = readFileSync(path.join(rootDir, file), "utf8");
    assert.doesNotMatch(text, /https?:\/\//, `${file} must not reference the network`);
    assert.doesNotMatch(text, /url\(\s*['"]?\//, `${file} must use relative paths only`);
  }
});

check("every JavaScript file passes a syntax check", () => {
  const files = [
    "test.mjs",
    ...readdirSync(path.join(rootDir, "game/src"))
      .filter((name) => name.endsWith(".js"))
      .map((name) => `game/src/${name}`),
  ];
  assert.ok(files.length >= 7);
  for (const file of files) {
    execFileSync(process.execPath, ["--check", path.join(rootDir, file)], {
      stdio: "pipe",
    });
  }
});

console.log(`\nAll ${passed} tests passed.`);

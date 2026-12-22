// puzzle-state.js — pure game logic for "The Astronomer's Study".
// No DOM access here, so the same module runs in the browser and in
// Node tests. Every player action goes through applyAction(), which
// returns a result object describing what happened; the UI layer only
// renders state and plays feedback for the returned event.
//
// The clue chain (each step is deducible from something visible):
//   1. The desk note says the painting's counts, in order, open the desk.
//      The painting shows three lighthouses, one moon, four gulls -> 314.
//   2. The desk drawer holds a brass key, which unlocks the cabinet.
//   3. The cabinet holds a screwdriver and a note about the clock.
//   4. The screwdriver opens the wall vent, which hides a fuse.
//   5. The fuse powers the door keypad. The stopped clock reads 8:47,
//      and the cabinet note says "hour, then minute" -> 0847 opens the door.

export const DESK_CODE = "314";
export const DOOR_CODE = "0847";
export const CLOCK_TIME = { hour: 8, minute: 47 };

export const ITEMS = {
  "brass-key": {
    id: "brass-key",
    name: "Brass Key",
    icon: "🗝️",
    description: "A heavy brass key from the desk drawer. It looks like it fits the cabinet.",
  },
  screwdriver: {
    id: "screwdriver",
    name: "Screwdriver",
    icon: "🪛",
    description: "A flat-head screwdriver from the cabinet. Those vent screws look loose.",
  },
  fuse: {
    id: "fuse",
    name: "Glass Fuse",
    icon: "🔌",
    description: "A glass fuse hidden in the vent. The door panel has an empty fuse slot.",
  },
};

export function createGameState() {
  return {
    stage: "start", // start -> desk-open -> cabinet-open -> vent-open -> powered -> escaped
    inventory: [],
    deskOpen: false,
    cabinetOpen: false,
    ventOpen: false,
    doorPowered: false,
    escaped: false,
    attempts: 0,
    hintsUsed: 0,
    startedAt: null,
    finishedAt: null,
  };
}

function ok(state, event, message) {
  return { state, success: true, event, message };
}

function fail(state, event, message) {
  return { state, success: false, event, message };
}

function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

// Inspecting scenery never changes state; it returns the clue text the
// player can reason from. Keeping the text here means tests can assert
// that every code is actually discoverable in the room.
export const CLUES = {
  painting:
    "An oil painting of a harbour at night: three lighthouses along the shore, " +
    "one full moon, and four gulls frozen mid-flight.",
  deskNote:
    "A note in careful handwriting: \"What the painting counts, in the order " +
    "it counts them, opens my desk.\"",
  clock:
    "The wall clock has stopped. Its hands point at 8:47 — frozen at the " +
    "moment the room was sealed.",
  cabinetNote:
    "A note taped inside the cabinet door: \"When the door wakes, it wants " +
    "the hour the room began, then the minute. Mind the vent — I hid a " +
    "spare for the panel in there.\"",
  books:
    "Star charts and tide tables. Someone has underlined the same sentence " +
    "in every book: \"Count what you can see.\"",
  window:
    "Rain streaks the glass. The street below is empty, and the window " +
    "latch is rusted solid. The door is the only way out.",
  door:
    "A steel door with an electronic keypad. The keypad screen is dark — " +
    "no power. Beside it is an empty fuse slot.",
  vent:
    "A metal vent cover held by four flat-head screws. Something glints " +
    "behind the slats.",
  cabinet:
    "A tall oak cabinet with a brass lock. Whatever is inside, the owner " +
    "wanted it kept safe.",
  desk: "A writing desk. The top drawer has a small three-digit keypad lock.",
};

export function inspect(state, target) {
  const text = CLUES[target];
  if (!text) return fail(state, "inspect", "Nothing interesting there.");
  return ok(state, "inspect", text);
}

// The single entry point for every state-changing action.
// action: { type: "enter-desk-code" | "unlock-cabinet" | "open-vent"
//                 | "insert-fuse" | "enter-door-code", code?: string }
export function applyAction(state, action) {
  switch (action.type) {
    case "enter-desk-code": {
      if (state.deskOpen) return fail(state, "already-open", "The desk drawer is already open.");
      state.attempts += 1;
      if (action.code !== DESK_CODE) {
        return fail(state, "wrong-code", "The keypad buzzes angrily. Wrong code.");
      }
      state.deskOpen = true;
      state.stage = "desk-open";
      addItem(state, "brass-key");
      return ok(state, "desk-open", "Click! The drawer slides open — a brass key lies inside.");
    }

    case "unlock-cabinet": {
      if (state.cabinetOpen) return fail(state, "already-open", "The cabinet is already open.");
      if (!hasItem(state, "brass-key")) {
        return fail(state, "locked", "Locked tight. The brass lock needs a brass key.");
      }
      state.cabinetOpen = true;
      state.stage = "cabinet-open";
      addItem(state, "screwdriver");
      return ok(
        state,
        "cabinet-open",
        "The brass key turns with a satisfying clunk. Inside: a screwdriver, and a note.",
      );
    }

    case "open-vent": {
      if (state.ventOpen) return fail(state, "already-open", "The vent cover is already off.");
      if (!hasItem(state, "screwdriver")) {
        return fail(state, "locked", "Four flat-head screws. You need a screwdriver.");
      }
      state.ventOpen = true;
      state.stage = "vent-open";
      addItem(state, "fuse");
      return ok(state, "vent-open", "The cover comes away. Hidden inside the vent: a glass fuse.");
    }

    case "insert-fuse": {
      if (state.doorPowered) return fail(state, "already-open", "The door keypad is already powered.");
      if (!hasItem(state, "fuse")) {
        return fail(state, "no-power", "The keypad is dead. The fuse slot beside it is empty.");
      }
      state.doorPowered = true;
      state.stage = "powered";
      state.inventory = state.inventory.filter((id) => id !== "fuse");
      return ok(state, "powered", "The fuse clicks in. The door keypad flickers to life.");
    }

    case "enter-door-code": {
      if (state.escaped) return fail(state, "already-open", "You are already free.");
      if (!state.doorPowered) {
        return fail(state, "no-power", "The keypad has no power. The code does nothing.");
      }
      state.attempts += 1;
      if (action.code !== DOOR_CODE) {
        return fail(state, "wrong-code", "A harsh beep. The door stays shut.");
      }
      state.escaped = true;
      state.stage = "escaped";
      state.finishedAt = Date.now();
      return ok(state, "escaped", "The bolts retract with a deep thunk. The door swings open — freedom!");
    }

    default:
      return fail(state, "unknown", "That does nothing.");
  }
}

// Ordered list of objectives, used by the hint system and the HUD.
export function currentObjective(state) {
  if (state.escaped) return "You escaped the study.";
  if (!state.deskOpen) return "Open the desk drawer.";
  if (!state.cabinetOpen) return "Find what the brass key unlocks.";
  if (!state.ventOpen) return "Use the screwdriver somewhere.";
  if (!state.doorPowered) return "Bring power back to the door.";
  return "Enter the door code.";
}

// hints.js — progressive hint system.
//
// Hints are tied to the player's current stage. Each stage has three
// tiers: a gentle nudge, a stronger pointer, and finally the explicit
// answer. Asking for another hint at the same stage escalates the tier;
// making progress resets the tier so a new stage starts gentle again.

const HINTS = {
  start: [
    "Look around first. The note on the desk mentions the painting.",
    "Click the painting and count what it shows, in the order the note suggests.",
    "Three lighthouses, one moon, four gulls — the desk code is 314.",
  ],
  "desk-open": [
    "You have a brass key now. What in the room has a brass lock?",
    "The tall cabinet on the right has a brass lock. Click it.",
    "Use the brass key on the cabinet to get the screwdriver.",
  ],
  "cabinet-open": [
    "Read the note inside the cabinet, then look for screws.",
    "The vent near the floor is held by flat-head screws — your screwdriver fits.",
    "Click the vent to unscrew it and take the fuse hidden inside.",
  ],
  "vent-open": [
    "The fuse must power something. What in the room is dead?",
    "The door keypad has an empty fuse slot beside it. Click the door.",
    "Insert the fuse into the door panel to wake the keypad.",
  ],
  powered: [
    "The cabinet note mentioned the hour the room began. What tells time here?",
    "The stopped clock froze when the room was sealed. Hour first, then minute.",
    "The clock reads 8:47, so the door code is 0847.",
  ],
  escaped: ["You are already out. Nice work, detective."],
};

export function hintTiersForStage(stage) {
  return HINTS[stage] ?? HINTS.start;
}

// Returns the next hint for the state and records that it was used.
// state.hintTier tracks escalation within the current stage; the UI
// resets it whenever the stage changes (see noteStageChange).
export function nextHint(state) {
  const tiers = hintTiersForStage(state.stage);
  const tier = Math.min(state.hintTier ?? 0, tiers.length - 1);
  state.hintTier = tier + 1;
  state.hintsUsed += 1;
  return { text: tiers[tier], tier, isFinalTier: tier === tiers.length - 1 };
}

export function noteStageChange(state) {
  state.hintTier = 0;
}

// main.js — wires the pure puzzle logic to the room scene, keypad,
// inventory bar, narration line, hints, sounds, and timer.
// Also implements the #shot=... hash states used for screenshots:
//   #shot=room    fresh room panorama
//   #shot=keypad  desk keypad open, two digits entered
//   #shot=key     desk open, brass key in the inventory
//   #shot=win     escaped, victory overlay showing

import {
  createGameState,
  applyAction,
  inspect,
  currentObjective,
  ITEMS,
} from "./puzzle-state.js";
import { nextHint, noteStageChange } from "./hints.js";
import { renderRoom } from "./room-render.js";
import { renderInventory } from "./inventory.js";
import { createKeypad } from "./keypad.js";
import { sounds, setMuted, isMuted } from "./audio.js";

const roomEl = document.getElementById("room");
const narrationEl = document.getElementById("narration");
const objectiveEl = document.getElementById("objective");
const inventoryEl = document.getElementById("inventory");
const timerEl = document.getElementById("timer");
const toastEl = document.getElementById("toast");
const winOverlay = document.getElementById("win-overlay");
const winStats = document.getElementById("win-stats");

let state = createGameState();
let selectedItemId = null;
let idleTimer = null;
const IDLE_HINT_MS = 45000;

const keypad = createKeypad({
  overlay: document.getElementById("keypad-overlay"),
  titleEl: document.getElementById("keypad-title"),
  displayEl: document.getElementById("keypad-display"),
  gridEl: document.getElementById("keypad-grid"),
  messageEl: document.getElementById("keypad-message"),
  onKeyPress: () => sounds.keyPress(),
});

function narrate(text, kind = "") {
  narrationEl.textContent = text;
  narrationEl.className = "narration" + (kind ? ` ${kind}` : "");
}

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.remove("show");
  void toastEl.offsetWidth;
  toastEl.classList.add("show");
}

function formatTime(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function render() {
  roomEl.innerHTML = renderRoom(state);
  objectiveEl.textContent = `Objective: ${currentObjective(state)}`;
  renderInventory(inventoryEl, state, selectedItemId, (itemId) => {
    selectedItemId = selectedItemId === itemId ? null : itemId;
    sounds.click();
    narrate(`${ITEMS[itemId].name} — ${ITEMS[itemId].description}`);
    render();
    resetIdleTimer();
  });
}

// Applies a puzzle action, then plays the matching feedback: sound,
// narration colour, pickup toast, hint-tier reset on stage change,
// and the victory overlay when the door opens.
function doAction(action) {
  const stageBefore = state.stage;
  const itemsBefore = new Set(state.inventory);
  const result = applyAction(state, action);

  if (result.success) {
    if (state.stage !== stageBefore) noteStageChange(state);
    const gained = state.inventory.filter((id) => !itemsBefore.has(id));
    for (const itemId of gained) toast(`Picked up: ${ITEMS[itemId].name}`);
    if (result.event === "escaped") sounds.win();
    else if (result.event === "powered") sounds.power();
    else if (gained.length > 0) sounds.pickup();
    else sounds.unlock();
    narrate(result.message, "success");
  } else {
    sounds.error();
    narrate(result.message, "error");
  }

  render();
  if (state.escaped) showWin();
  resetIdleTimer();
  return result;
}

function openDeskKeypad(initialEntry = "") {
  keypad.open({
    title: "Desk drawer — 3-digit code",
    length: 3,
    initialEntry,
    onSubmit: (code) => doAction({ type: "enter-desk-code", code }).success,
  });
}

function openDoorKeypad() {
  keypad.open({
    title: "Door keypad — 4-digit code",
    length: 4,
    onSubmit: (code) => doAction({ type: "enter-door-code", code }).success,
  });
}

function handleTarget(target) {
  sounds.click();
  resetIdleTimer();
  switch (target) {
    case "desk":
      if (state.deskOpen) narrate("The drawer is open and empty now. The brass key is yours.");
      else openDeskKeypad();
      break;
    case "cabinet":
      if (state.cabinetOpen) narrate(inspect(state, "cabinetNote").message);
      else {
        const result = doAction({ type: "unlock-cabinet" });
        if (result.success) {
          narrate(`${result.message} ${inspect(state, "cabinetNote").message}`, "success");
        }
      }
      break;
    case "vent":
      if (state.ventOpen) narrate("The vent is empty now — the fuse was the only thing hidden there.");
      else doAction({ type: "open-vent" });
      break;
    case "door":
      if (state.escaped) narrate("The open door. Rain, streetlights, freedom.");
      else if (!state.doorPowered) {
        const result = doAction({ type: "insert-fuse" });
        if (!result.success) narrate(`${result.message} ${inspect(state, "door").message}`, "error");
      } else openDoorKeypad();
      break;
    default:
      narrate(inspect(state, target).message);
  }
}

function showHint() {
  const hint = nextHint(state);
  sounds.click();
  narrate(`Hint: ${hint.text}`, "hint");
  resetIdleTimer();
}

function resetIdleTimer() {
  clearTimeout(idleTimer);
  if (state.escaped) return;
  idleTimer = setTimeout(() => {
    const hint = nextHint(state);
    narrate(`Stuck? Hint: ${hint.text}`, "hint");
    resetIdleTimer();
  }, IDLE_HINT_MS);
}

function showWin() {
  const elapsed = state.finishedAt && state.startedAt ? state.finishedAt - state.startedAt : 0;
  winStats.textContent =
    `Escaped in ${formatTime(elapsed)} · ${state.attempts} code attempt${state.attempts === 1 ? "" : "s"} · ` +
    `${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"} used`;
  const confetti = document.getElementById("confetti");
  confetti.innerHTML = "";
  const colors = ["#ffd76a", "#7ee2a0", "#9fd8ff", "#ff9db0", "#c9a24d"];
  for (let i = 0; i < 48; i += 1) {
    const piece = document.createElement("span");
    piece.style.left = `${(i * 37) % 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${(i % 12) * 0.14}s`;
    piece.style.animationDuration = `${2.4 + (i % 5) * 0.35}s`;
    confetti.appendChild(piece);
  }
  winOverlay.classList.add("visible");
}

function startGame(shot) {
  state = createGameState();
  state.startedAt = Date.now();
  selectedItemId = null;
  winOverlay.classList.remove("visible");
  keypad.close();

  if (shot === "key" || shot === "win") {
    applyAction(state, { type: "enter-desk-code", code: "314" });
  }
  if (shot === "win") {
    applyAction(state, { type: "unlock-cabinet" });
    applyAction(state, { type: "open-vent" });
    applyAction(state, { type: "insert-fuse" });
    state.startedAt = Date.now() - 222000; // a believable 3:42 escape
    state.attempts = 3;
    applyAction(state, { type: "enter-door-code", code: "0847" });
  }

  render();
  if (shot === "keypad") {
    narrate("The desk drawer keypad blinks, waiting for three digits.");
    openDeskKeypad("31");
  } else if (shot === "key") {
    narrate("Click! The drawer slides open — a brass key lies inside.", "success");
    toast("Picked up: Brass Key");
  } else if (shot === "win") {
    narrate("The bolts retract with a deep thunk. The door swings open — freedom!", "success");
    showWin();
  } else {
    narrate(
      "You wake in the astronomer's study. The door is locked, the clock has " +
        "stopped, and rain is hammering the window. Click objects to investigate.",
    );
  }
  resetIdleTimer();
}

roomEl.addEventListener("click", (event) => {
  const hotspot = event.target.closest(".hotspot");
  if (hotspot) handleTarget(hotspot.dataset.target);
});

roomEl.addEventListener("keydown", (event) => {
  const hotspot = event.target.closest?.(".hotspot");
  if (hotspot && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    handleTarget(hotspot.dataset.target);
  }
});

document.addEventListener("keydown", (event) => {
  if (keypad.isOpen() || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === "h" || event.key === "H") showHint();
  if (event.key === "m" || event.key === "M") toggleMute();
});

document.getElementById("hint-button").addEventListener("click", showHint);
document.getElementById("restart-button").addEventListener("click", () => {
  history.replaceState(null, "", location.pathname + location.search);
  startGame("room");
});
document.getElementById("play-again").addEventListener("click", () => {
  history.replaceState(null, "", location.pathname + location.search);
  startGame("room");
});

const muteButton = document.getElementById("mute-button");
function toggleMute() {
  setMuted(!isMuted());
  muteButton.textContent = isMuted() ? "🔇 Sound off" : "🔊 Sound on";
  muteButton.setAttribute("aria-pressed", isMuted() ? "true" : "false");
}
muteButton.addEventListener("click", toggleMute);

setInterval(() => {
  if (!state.startedAt) return;
  const end = state.finishedAt ?? Date.now();
  timerEl.textContent = `⏱ ${formatTime(end - state.startedAt)}`;
}, 500);

const shot = new URLSearchParams(location.hash.slice(1)).get("shot") ?? "room";
startGame(["room", "keypad", "key", "win"].includes(shot) ? shot : "room");

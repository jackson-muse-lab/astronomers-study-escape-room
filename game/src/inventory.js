// inventory.js — renders the player's item bar and handles selection.
// Items are used automatically when the player clicks the right object
// (the puzzle logic checks possession), but selecting an item shows its
// description, which doubles as a gentle hint about where it belongs.

import { ITEMS } from "./puzzle-state.js";

export function renderInventory(container, state, selectedId, onSelect) {
  container.innerHTML = "";
  const label = document.createElement("span");
  label.className = "inventory-label";
  label.textContent = "Inventory";
  container.appendChild(label);

  if (state.inventory.length === 0) {
    const empty = document.createElement("span");
    empty.className = "inventory-empty";
    empty.textContent = "empty — click objects in the room to investigate";
    container.appendChild(empty);
    return;
  }

  for (const itemId of state.inventory) {
    const item = ITEMS[itemId];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "inventory-item" + (itemId === selectedId ? " selected" : "");
    button.dataset.itemId = itemId;
    button.setAttribute("aria-pressed", itemId === selectedId ? "true" : "false");
    button.title = item.description;

    const icon = document.createElement("span");
    icon.className = "inventory-icon";
    icon.textContent = item.icon;
    const name = document.createElement("span");
    name.className = "inventory-name";
    name.textContent = item.name;
    button.append(icon, name);
    button.addEventListener("click", () => onSelect(itemId));
    container.appendChild(button);
  }
}

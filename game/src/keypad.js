// keypad.js — modal numeric keypad used for both the desk drawer
// (3 digits) and the door (4 digits). Supports mouse clicks and the
// physical keyboard (0-9, Backspace, Enter, Escape). The caller owns
// validation: onSubmit(code) returns true to close with success, or
// false to shake, flash red, and clear the entry.

export function createKeypad({ overlay, titleEl, displayEl, gridEl, messageEl, onKeyPress }) {
  let targetLength = 3;
  let entry = "";
  let submitHandler = null;
  let open = false;

  function renderDisplay() {
    const slots = [];
    for (let i = 0; i < targetLength; i += 1) {
      slots.push(entry[i] ?? "·");
    }
    displayEl.textContent = slots.join(" ");
  }

  function setMessage(text, kind = "") {
    messageEl.textContent = text;
    messageEl.className = "keypad-message" + (kind ? ` ${kind}` : "");
  }

  function pressDigit(digit) {
    if (!open || entry.length >= targetLength) return;
    entry += digit;
    onKeyPress?.();
    renderDisplay();
    if (entry.length === targetLength) {
      // Brief pause so the player sees the full code before judging it.
      setTimeout(submit, 180);
    }
  }

  function backspace() {
    entry = entry.slice(0, -1);
    renderDisplay();
  }

  function submit() {
    if (!open || entry.length !== targetLength) return;
    const accepted = submitHandler?.(entry);
    if (accepted) {
      close();
    } else {
      overlay.classList.remove("shake");
      // Restart the shake animation even on repeated failures.
      void overlay.offsetWidth;
      overlay.classList.add("shake");
      setMessage("Wrong code — try again.", "error");
      entry = "";
      renderDisplay();
    }
  }

  function buildGrid() {
    gridEl.innerHTML = "";
    for (const digit of ["1", "2", "3", "4", "5", "6", "7", "8", "9"]) {
      gridEl.appendChild(digitButton(digit));
    }
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "keypad-key utility";
    clear.textContent = "⌫";
    clear.setAttribute("aria-label", "Delete last digit");
    clear.addEventListener("click", backspace);
    gridEl.appendChild(clear);
    gridEl.appendChild(digitButton("0"));
    const enter = document.createElement("button");
    enter.type = "button";
    enter.className = "keypad-key utility";
    enter.textContent = "⏎";
    enter.setAttribute("aria-label", "Submit code");
    enter.addEventListener("click", submit);
    gridEl.appendChild(enter);
  }

  function digitButton(digit) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "keypad-key";
    button.textContent = digit;
    button.addEventListener("click", () => pressDigit(digit));
    return button;
  }

  function onKeyDown(event) {
    if (!open) return;
    if (/^[0-9]$/.test(event.key)) pressDigit(event.key);
    else if (event.key === "Backspace") backspace();
    else if (event.key === "Enter") submit();
    else if (event.key === "Escape") close();
    else return;
    event.preventDefault();
  }

  function openKeypad({ title, length, initialEntry = "", onSubmit }) {
    titleEl.textContent = title;
    targetLength = length;
    entry = initialEntry.slice(0, length);
    submitHandler = onSubmit;
    open = true;
    setMessage("");
    renderDisplay();
    overlay.classList.add("visible");
    document.addEventListener("keydown", onKeyDown);
    gridEl.querySelector(".keypad-key")?.focus();
  }

  function close() {
    open = false;
    overlay.classList.remove("visible", "shake");
    document.removeEventListener("keydown", onKeyDown);
  }

  buildGrid();
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) close();
  });

  return { open: openKeypad, close, isOpen: () => open, pressDigit };
}

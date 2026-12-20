const HOLD_DELAY_MS = 400;
const HOLD_REPEAT_MS = 100;
const EDITOR_GAP_PX = 14;
const SCREEN_MARGIN_PX = 8;
const TIME_UNITS = [
  { label: "hour", name: "hours", ms: HOUR_MS, range: 24 },
  { label: "min", name: "minutes", ms: MINUTE_MS, range: 60 },
  { label: "sec", name: "seconds", ms: SECOND_MS, range: 60 },
];

const isValidLimit = ms => ms >= MIN_LIMIT_MS && ms <= MAX_LIMIT_MS;
const isKeyboardClick = event => event.detail === 0;

function repeatWhileHeld(button, action) {
  let timer;
  const stop = () => clearTimeout(timer);
  const repeat = () => {
    if (button.disabled) return;
    action();
    timer = setTimeout(repeat, HOLD_REPEAT_MS);
  };

  button.onpointerdown = event => {
    if (event.button !== 0) return;
    stop();
    action();
    timer = setTimeout(repeat, HOLD_DELAY_MS);
  };
  button.onpointerup = button.onpointerleave = button.onpointercancel = stop;
  button.onclick = event => {
    if (isKeyboardClick(event)) action();
  };
}

function createStepButton(iconHtml, label, onStep) {
  const button = createButton("step-btn", iconHtml, label);
  button.title = label;
  repeatWhileHeld(button, onStep);
  return button;
}

function createTimeColumn({ label, name, ms, range }, changeBy) {
  const up = createStepButton(ICON.up, "Increase " + name, () => changeBy(ms));
  const down = createStepButton(ICON.down, "Decrease " + name, () => changeBy(-ms));
  const text = document.createElement("div");
  text.setAttribute("aria-live", "polite");
  text.innerHTML = `<div class="time-value"></div><div class="small">${label}</div>`;

  const element = document.createElement("div");
  element.className = "time-column";
  element.append(up, text, down);

  const show = limitMs => {
    text.querySelector(".time-value").textContent = Math.floor(limitMs / ms) % range;
    up.disabled = !isValidLimit(limitMs + ms);
    down.disabled = !isValidLimit(limitMs - ms);
  };
  return { element, show };
}

function placeBeside(editor, button) {
  const target = button.getBoundingClientRect();
  const { width, height } = editor.getBoundingClientRect();
  const middle = target.top + target.height / 2;
  const lowestTop = window.innerHeight - height - SCREEN_MARGIN_PX;
  const top = Math.max(SCREEN_MARGIN_PX, Math.min(middle - height / 2, lowestTop));
  const left = Math.max(SCREEN_MARGIN_PX, target.left - width - EDITOR_GAP_PX);

  editor.style.top = top + window.scrollY + "px";
  editor.style.left = left + "px";
  editor.style.setProperty("--arrow-top", middle - top + "px");
}

function setupTimeEditor(editor, { getLimit, saveLimit }) {
  let site;
  let draftMs;
  let openButton;

  const show = () => columns.forEach(column => column.show(draftMs));
  const changeDraft = step => {
    if (!isValidLimit(draftMs + step)) return;
    draftMs += step;
    show();
  };

  const columns = TIME_UNITS.map(unit => createTimeColumn(unit, changeDraft));
  editor.querySelector(".time-picker").append(...columns.map(column => column.element));
  editor.querySelector(".save").onclick = async () => {
    await saveLimit(site, draftMs);
    editor.hidePopover();
  };
  window.addEventListener("resize", () => {
    if (editor.matches(":popover-open")) placeBeside(editor, openButton);
  });

  const closeForOtherSite = button => {
    if (openButton !== button) editor.hidePopover();
  };
  const placeOnceOpened = button => requestAnimationFrame(() => placeBeside(editor, button));

  return function openOnClick(button, buttonSite) {
    button.popoverTargetElement = editor;
    button.onclick = () => {
      closeForOtherSite(button);
      site = buttonSite;
      draftMs = getLimit(site);
      openButton = button;
      show();
      placeOnceOpened(button);
    };
  };
}

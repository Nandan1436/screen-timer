const icon = (name, size) =>
  `<span class="icon icon-${name}" style="width: ${size}px; height: ${size}px" aria-hidden="true"></span>`;

const ICON = {
  sun: icon("sun", 16),
  moon: icon("moon", 16),
  lock: icon("lock", 14),
  gear: icon("settings", 18),
  up: icon("chevron-up", 18),
  down: icon("chevron-down", 18),
  pencil: icon("pencil", 15),
};

function createButton(className, content, label) {
  const button = document.createElement("button");
  button.className = className;
  button.innerHTML = content;
  button.ariaLabel = label;
  return button;
}

function createRow(site, { onRemove, setupEdit } = {}) {
  const li = document.createElement("li");
  li.innerHTML = `
    <div class="row"><span class="name"></span><span class="status"><span class="time"></span></span></div>
    <div class="track"><div class="fill"></div></div>
    <div class="caption small"></div>`;
  li.querySelector(".name").textContent = site;

  const status = li.querySelector(".status");

  if (setupEdit) {
    const edit = createButton("card-btn edit", ICON.pencil, "Edit time limit for " + site);
    edit.dataset.tooltip = "Edit time limit";
    setupEdit(edit, site);
    status.append(edit);
  }

  if (onRemove) {
    const remove = createButton("card-btn remove", "✕", "Remove " + site);
    remove.title = remove.ariaLabel;
    remove.onclick = () => onRemove(site);
    status.append(remove);
  }

  return {
    li,
    time: li.querySelector(".time"),
    fill: li.querySelector(".fill"),
    caption: li.querySelector(".caption"),
  };
}

function buildRows(list, sites, actions) {
  const rows = {};
  for (const site of sites) rows[site] = createRow(site, actions);
  list.replaceChildren(...Object.values(rows).map(row => row.li));
  return rows;
}

function lockCaption(left, paused) {
  if (paused) return `Lock paused with ${formatTime(left)} left`;
  const unlockAt = new Date(Date.now() + left).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return `Unlocks in ${formatTime(left)} (at ${unlockAt})`;
}

function showLocked(row, left, paused) {
  row.li.className = "locked";
  row.time.innerHTML = ICON.lock + "Locked";
  row.caption.textContent = lockCaption(left, paused);
  row.fill.style.width = (1 - left / BLOCK_MS) * 100 + "%";
}

function showUnlocked(row, usedMs, limitMs) {
  const used = Math.min(usedMs, limitMs);
  row.li.className = "";
  row.time.textContent = `${formatTime(limitMs - used)} left`;
  row.caption.textContent = `${formatTime(used)} of ${formatTime(limitMs)} used`;
  row.fill.style.width = (used / limitMs) * 100 + "%";
}

function updateRows(rows, state) {
  for (const site in rows) {
    const lockLeft = lockTimeLeft(site, state);
    if (lockLeft > 0) showLocked(rows[site], lockLeft, state.paused);
    else showUnlocked(rows[site], state.used[site] || 0, limitOf(site, state));
  }
  document.body.classList.toggle("paused", state.paused);
}

function showStatus(pill, paused) {
  pill.className = paused ? "pill paused" : "pill";
  pill.textContent = paused ? "Stopped" : "Active";
}

function setupThemeToggle(button) {
  button.className = "theme-toggle";
  button.title = "Switch theme";
  button.ariaLabel = "Dark mode";
  button.setAttribute("role", "switch");
  button.innerHTML = `<span class="knob"></span><span class="t-sun">${ICON.sun}</span><span class="t-moon">${ICON.moon}</span>`;

  const applyTheme = theme => {
    document.documentElement.dataset.theme = theme;
    button.setAttribute("aria-checked", theme !== "light");
    button.onclick = () => browser.storage.local.set({ theme: theme === "light" ? "dark" : "light" });
  };

  browser.storage.local.get(DEFAULTS).then(state => applyTheme(state.theme));
  browser.storage.onChanged.addListener(changes => {
    if (changes.theme) applyTheme(changes.theme.newValue);
  });
}

function setupStopButton(button) {
  const card = document.createElement("div");
  card.className = "stop-card";
  card.hidden = true;
  card.setAttribute("role", "group");
  card.setAttribute("aria-label", "Stop all timers?");
  card.innerHTML = `<strong>Stop all timers?</strong>
    <div class="small">Your progress is saved. The time used on each site and any lock time left are kept exactly as they are. Locked sites can be visited while stopped. Everything continues from the same point when you restart.</div>
    <div class="actions"><button class="keep">Cancel</button><button class="stop-btn">Stop timers</button></div>`;
  button.after(card);
  button.classList.add("stop-btn");
  const [cancel, confirm] = card.querySelectorAll("button");

  const showCard = open => {
    card.hidden = !open;
    button.classList.toggle("confirming", open);
  };

  const render = async () => {
    const { paused } = await browser.storage.local.get(DEFAULTS);
    button.classList.toggle("resume", paused);
    button.textContent = paused ? "Restart timer" : "Stop timers";
    if (paused) showCard(false);
  };

  button.onclick = async () => {
    const { paused } = await browser.storage.local.get(DEFAULTS);
    if (paused) return restartTimers();
    showCard(true);
    cancel.focus();
  };
  cancel.onclick = () => {
    showCard(false);
    button.focus();
  };
  confirm.onclick = async () => {
    await stopTimers();
    showCard(false);
    button.focus();
  };
  card.onkeydown = event => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    cancel.click();
  };

  browser.storage.onChanged.addListener(changes => {
    if (changes.paused) render();
  });
  render();
}

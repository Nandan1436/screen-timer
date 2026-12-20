const icon = (name, size) =>
  `<span class="icon icon-${name}" style="width: ${size}px; height: ${size}px" aria-hidden="true"></span>`;

const ICON = {
  sun: icon("sun", 16),
  moon: icon("moon", 16),
  lock: icon("lock", 14),
  gear: icon("settings", 18),
};

function createRow(site, onRemove) {
  const li = document.createElement("li");
  li.innerHTML = `
    <div class="row"><span class="name"></span><span class="status"><span class="time"></span></span></div>
    <div class="track"><div class="fill"></div></div>
    <div class="caption small"></div>`;
  li.querySelector(".name").textContent = site;

  if (onRemove) {
    const remove = document.createElement("button");
    remove.className = "remove";
    remove.textContent = "✕";
    remove.title = remove.ariaLabel = "Remove " + site;
    remove.onclick = () => onRemove(site);
    li.querySelector(".status").append(remove);
  }

  return {
    li,
    time: li.querySelector(".time"),
    fill: li.querySelector(".fill"),
    caption: li.querySelector(".caption"),
  };
}

function buildRows(list, sites, onRemove) {
  const rows = {};
  for (const site of sites) rows[site] = createRow(site, onRemove);
  list.replaceChildren(...Object.values(rows).map(row => row.li));
  return rows;
}

function showLocked(row, until) {
  const left = until - Date.now();
  const unlockAt = new Date(until).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  row.li.className = "locked";
  row.time.innerHTML = ICON.lock + "Locked";
  row.caption.textContent = `Unlocks in ${formatTime(left)} (at ${unlockAt})`;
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
    const until = state.blocked[site] || 0;
    if (until > Date.now()) showLocked(rows[site], until);
    else showUnlocked(rows[site], state.used[site] || 0, limitOf(site, state));
  }
  document.body.classList.toggle("paused", state.paused);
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
  let confirming = false;

  const render = async () => {
    const { paused } = await browser.storage.local.get(DEFAULTS);
    button.className = paused ? "stop-btn resume" : "stop-btn";
    if (paused) button.textContent = "Restart timer";
    else if (confirming) button.textContent = "Click again to confirm stop";
    else button.textContent = "Stop timers";
  };

  button.onclick = async () => {
    const { paused } = await browser.storage.local.get(DEFAULTS);
    if (paused) {
      await browser.storage.local.set({ paused: false });
    } else if (confirming) {
      confirming = false;
      await browser.storage.local.set({ paused: true });
    } else {
      confirming = true;
      setTimeout(() => { confirming = false; render(); }, 4000);
    }
    render();
  };

  browser.storage.onChanged.addListener(changes => {
    if (changes.paused) render();
  });
  render();
}

const list = document.getElementById("list");
const empty = document.getElementById("empty");
const pill = document.getElementById("pill");
const stopButton = document.getElementById("stop");
const settingsButton = document.getElementById("settings");
const themeButton = document.getElementById("theme");

let rows = {};

function showSites(sites) {
  rows = buildRows(list, sites);
  empty.hidden = sites.length > 0;
  stopButton.hidden = sites.length === 0;
}

async function render() {
  const state = await browser.storage.local.get(DEFAULTS);
  updateRows(rows, state);
  pill.className = "pill " + (state.paused ? "paused" : "");
  pill.textContent = state.paused ? "Stopped" : "Active";
}

function openSettings() {
  browser.runtime.openOptionsPage();
  window.close();
}

settingsButton.innerHTML = ICON.gear;
settingsButton.onclick = openSettings;
setupThemeToggle(themeButton);
setupStopButton(stopButton);

browser.storage.onChanged.addListener(changes => {
  if (changes.sites) {
    showSites(changes.sites.newValue);
    render();
  }
});

browser.storage.local.get(DEFAULTS).then(state => {
  showSites(state.sites);
  render();
});
setInterval(render, TICK_MS);

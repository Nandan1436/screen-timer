let state = { ...DEFAULTS };
browser.storage.local.get(DEFAULTS).then(saved => { state = saved; });

function blockPageUrl(from) {
  return browser.runtime.getURL("blocked.html") + "?from=" + encodeURIComponent(from);
}

function isLocked(url) {
  const site = siteOf(url, state.sites);
  return Boolean(site) && !state.paused && (state.blocked[site] || 0) > Date.now();
}

async function redirectLockedTabs() {
  const tabs = await browser.tabs.query({});
  for (const tab of tabs) {
    if (isLocked(tab.url)) browser.tabs.update(tab.id, { url: blockPageUrl(tab.url) });
  }
}

function expireLocks(now) {
  let changed = false;
  for (const site in state.blocked) {
    if (state.blocked[site] <= now) {
      delete state.blocked[site];
      changed = true;
    }
  }
  return changed;
}

async function activeSite() {
  const win = await browser.windows.getLastFocused();
  if (!win.focused) return null;
  const [tab] = await browser.tabs.query({ active: true, windowId: win.id });
  return tab ? siteOf(tab.url, state.sites) : null;
}

function addTime(site, now) {
  state.used[site] = (state.used[site] || 0) + TICK_MS;
  if (state.used[site] >= LIMIT_MS) {
    delete state.used[site];
    state.blocked[site] = now + BLOCK_MS;
    redirectLockedTabs();
  }
}

async function tick() {
  if (state.paused) return;
  const now = Date.now();
  let changed = expireLocks(now);
  const site = await activeSite();
  if (site && !state.blocked[site]) {
    addTime(site, now);
    changed = true;
  }
  if (changed) browser.storage.local.set({ used: state.used, blocked: state.blocked });
}

browser.storage.onChanged.addListener(changes => {
  for (const key in changes) state[key] = changes[key].newValue;
  if (changes.sites || changes.paused) redirectLockedTabs();
});

browser.webRequest.onBeforeRequest.addListener(
  request => (isLocked(request.url) ? { redirectUrl: blockPageUrl(request.url) } : {}),
  { urls: ["<all_urls>"], types: ["main_frame"] },
  ["blocking"]
);

browser.tabs.onUpdated.addListener((tabId, change) => {
  if (change.url && isLocked(change.url)) browser.tabs.update(tabId, { url: blockPageUrl(change.url) });
});

setInterval(tick, TICK_MS);

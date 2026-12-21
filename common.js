const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;

const DEFAULT_LIMIT_MS = 10 * MINUTE_MS;
const MIN_LIMIT_MS = MINUTE_MS;
const MAX_LIMIT_MS = 24 * HOUR_MS - SECOND_MS;
const BLOCK_MS = 30 * MINUTE_MS;
const TICK_MS = SECOND_MS;

const DEFAULTS = {
  sites: [],
  limits: {},
  used: {},
  blocked: {},
  paused: false,
  pausedAt: 0,
  theme: "dark",
};

const limitOf = (site, state) => state.limits[site] || DEFAULT_LIMIT_MS;

const lockTimeLeft = (site, state) => (state.blocked[site] || 0) - (state.pausedAt || Date.now());

async function stopTimers() {
  await browser.storage.local.set({ paused: true, pausedAt: Date.now() });
}

async function restartTimers() {
  const { blocked, pausedAt } = await browser.storage.local.get(DEFAULTS);
  const stoppedMs = pausedAt ? Date.now() - pausedAt : 0;
  for (const site in blocked) blocked[site] += stoppedMs;
  await browser.storage.local.set({ paused: false, pausedAt: 0, blocked });
}

function normalizeSite(input) {
  try {
    const text = input.trim();
    const url = new URL(text.includes("://") ? text : "https://" + text);
    return url.hostname.toLowerCase().replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

function siteOf(url, sites) {
  let host;
  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) return null;
    host = parsed.hostname.toLowerCase();
  } catch {
    return null;
  }
  return sites.find(site => host === site || host.endsWith("." + site)) || null;
}

function formatTime(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = n => String(n).padStart(2, "0");
  return hours ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
}

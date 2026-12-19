const LIMIT_MS = 10 * 60 * 1000;
const BLOCK_MS = 60 * 60 * 1000;
const TICK_MS = 1000;

const DEFAULTS = {
  sites: [],
  used: {},
  blocked: {},
  paused: false,
  theme: "dark",
};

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

const RING_LENGTH = 2 * Math.PI * 75;

const bar = document.getElementById("bar");
const big = document.getElementById("big");
const title = document.getElementById("title");
const message = document.getElementById("msg");
const backLink = document.getElementById("back");
const stopButton = document.getElementById("stop");

const from = new URLSearchParams(location.search).get("from") || "";
if (/^https?:/.test(from)) backLink.href = from;
bar.style.strokeDasharray = RING_LENGTH;

async function render() {
  const state = await browser.storage.local.get(DEFAULTS);
  document.documentElement.dataset.theme = state.theme;

  const site = siteOf(from, state.sites);
  const left = ((site && state.blocked[site]) || 0) - Date.now();
  const locked = left > 0;

  big.textContent = formatTime(left);
  bar.style.strokeDashoffset = RING_LENGTH * (1 - Math.max(0, left) / BLOCK_MS);
  stopButton.hidden = !locked;

  if (state.paused) {
    title.textContent = "Timer stopped";
    message.textContent = "You can visit this site again.";
  } else if (locked) {
    title.textContent = site ? `Your 10 minutes on ${site} are up` : "Your 10 minutes are up";
    message.textContent = "This site is locked for an hour. Go do something else.";
  } else {
    title.textContent = "Unlocked";
    message.textContent = "You can visit this site again.";
  }
  backLink.hidden = !backLink.href || (locked && !state.paused);
}

setupStopButton(stopButton);
render();
setInterval(render, TICK_MS);

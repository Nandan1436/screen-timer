const list = document.getElementById("list");
const empty = document.getElementById("empty");
const form = document.getElementById("add");
const siteInput = document.getElementById("site");
const themeButton = document.getElementById("theme");

let rows = {};

function showSites(sites) {
  rows = buildRows(list, sites, removeSite);
  empty.hidden = sites.length > 0;
}

async function render() {
  updateRows(rows, await browser.storage.local.get(DEFAULTS));
}

async function addSite(event) {
  event.preventDefault();
  const site = normalizeSite(siteInput.value);
  if (!site) return;
  const { sites } = await browser.storage.local.get(DEFAULTS);
  if (!sites.includes(site)) await browser.storage.local.set({ sites: [...sites, site] });
  siteInput.value = "";
}

async function removeSite(site) {
  const { sites } = await browser.storage.local.get(DEFAULTS);
  await browser.storage.local.set({ sites: sites.filter(s => s !== site) });
}

form.onsubmit = addSite;
setupThemeToggle(themeButton);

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

const list = document.getElementById("list");
const empty = document.getElementById("empty");
const pill = document.getElementById("pill");
const form = document.getElementById("add");
const siteInput = document.getElementById("site");
const themeButton = document.getElementById("theme");
const timeEditor = document.getElementById("time-editor");
const removeDialog = document.getElementById("remove-dialog");
const removeTitle = document.getElementById("remove-title");
const removeButton = document.getElementById("remove-confirm");

let state = DEFAULTS;
let rows = {};

function showSites(sites) {
  timeEditor.hidePopover();
  rows = buildRows(list, sites, { onRemove: confirmRemove, setupEdit });
  empty.hidden = sites.length > 0;
}

async function render() {
  state = await browser.storage.local.get(DEFAULTS);
  updateRows(rows, state);
  showStatus(pill, state.paused);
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
  const { sites, limits } = await browser.storage.local.get(DEFAULTS);
  delete limits[site];
  await browser.storage.local.set({ sites: sites.filter(s => s !== site), limits });
}

function confirmRemove(site) {
  removeTitle.textContent = `Remove ${site}?`;
  removeButton.onclick = () => removeSite(site);
  removeDialog.showModal();
}

async function saveLimit(site, limitMs) {
  const { limits } = await browser.storage.local.get(DEFAULTS);
  await browser.storage.local.set({ limits: { ...limits, [site]: limitMs } });
}

const setupEdit = setupTimeEditor(timeEditor, { getLimit: site => limitOf(site, state), saveLimit });
form.onsubmit = addSite;
setupThemeToggle(themeButton);

browser.storage.onChanged.addListener(changes => {
  if (changes.sites) showSites(changes.sites.newValue);
  if (changes.sites || changes.limits || changes.paused) render();
});

browser.storage.local.get(DEFAULTS).then(({ sites }) => {
  showSites(sites);
  render();
});
setInterval(render, TICK_MS);

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const SITE = "a.com";
const MINUTE = 60;
const minutesMs = minutes => minutes * 60 * 1000;

async function startTimer(initial = {}) {
  let now = 1e12;
  let tick;
  let notify;
  const stored = { sites: [SITE], ...initial };
  const redirects = [];
  const ignoreEvent = { addListener() {} };

  const set = async values => {
    const changes = {};
    for (const key in values) {
      stored[key] = structuredClone(values[key]);
      changes[key] = { newValue: structuredClone(values[key]) };
    }
    notify(changes);
  };
  const browser = {
    storage: {
      local: { get: async defaults => structuredClone({ ...defaults, ...stored }), set },
      onChanged: { addListener: listener => { notify = listener; } },
    },
    runtime: { getURL: page => "ext://" + page },
    windows: { getLastFocused: async () => ({ focused: true, id: 1 }) },
    tabs: {
      query: async () => [{ id: 1, url: `https://${SITE}/` }],
      update: (id, { url }) => redirects.push(url),
      onUpdated: ignoreEvent,
    },
    webRequest: { onBeforeRequest: ignoreEvent },
  };
  class FakeDate extends Date {
    static now() { return now; }
  }

  const context = vm.createContext({ browser, URL, Date: FakeDate, setInterval: run => { tick = run; } });
  for (const file of ["common.js", "background.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), context);
  }
  await new Promise(setImmediate);

  const browse = async seconds => {
    for (let i = 0; i < seconds; i++) {
      now += 1000;
      await tick();
    }
  };
  const isLocked = (site = SITE) => (stored.blocked?.[site] || 0) > now;
  const { stopTimers, restartTimers } = context;
  return { stored, redirects, set, browse, isLocked, stopTimers, restartTimers };
}

test("locks and redirects after the default 10 minutes", async () => {
  const timer = await startTimer();
  await timer.browse(10 * MINUTE - 1);
  assert(!timer.isLocked());
  await timer.browse(1);
  assert(timer.isLocked());
  assert.equal(timer.redirects.length, 1);
});

test("lowering the limit below the time used locks at once", async () => {
  const timer = await startTimer();
  await timer.browse(8 * MINUTE);
  await timer.set({ limits: { [SITE]: minutesMs(5) } });
  await new Promise(setImmediate);
  assert(timer.isLocked());
  assert.equal(timer.redirects.length, 1);
});

test("lowering the limit above the time used leaves the difference", async () => {
  const timer = await startTimer();
  await timer.browse(8 * MINUTE);
  await timer.set({ limits: { [SITE]: minutesMs(9) } });
  await timer.browse(MINUTE - 1);
  assert(!timer.isLocked());
  await timer.browse(1);
  assert(timer.isLocked());
});

test("raising the limit keeps the time used", async () => {
  const timer = await startTimer();
  await timer.browse(4 * MINUTE);
  await timer.set({ limits: { [SITE]: minutesMs(15) } });
  await timer.browse(11 * MINUTE - 1);
  assert(!timer.isLocked());
  await timer.browse(1);
  assert(timer.isLocked());
});

test("changing the limit does not change a running lock", async () => {
  const timer = await startTimer();
  await timer.browse(10 * MINUTE);
  const until = timer.stored.blocked[SITE];
  await timer.set({ limits: { [SITE]: minutesMs(60) } });
  await timer.set({ limits: { [SITE]: minutesMs(1) } });
  await timer.browse(5);
  assert.equal(timer.stored.blocked[SITE], until);
});

test("another site's limit has no effect", async () => {
  const timer = await startTimer({ sites: [SITE, "b.com"] });
  await timer.browse(8 * MINUTE);
  await timer.set({ limits: { "b.com": minutesMs(1) } });
  assert(!timer.isLocked());
  assert(!timer.isLocked("b.com"));
});

test("while stopped, a lowered limit waits for the restart", async () => {
  const timer = await startTimer();
  await timer.browse(8 * MINUTE);
  await timer.stopTimers();
  await timer.set({ limits: { [SITE]: minutesMs(5) } });
  await timer.browse(5);
  assert(!timer.isLocked());
  await timer.restartTimers();
  assert(timer.isLocked());
});

test("stopping pauses the lock and restarting continues it", async () => {
  const timer = await startTimer();
  await timer.browse(10 * MINUTE);
  await timer.browse(20 * MINUTE);
  await timer.stopTimers();
  await timer.browse(120 * MINUTE);
  const redirectsBefore = timer.redirects.length;
  await timer.restartTimers();
  await new Promise(setImmediate);
  assert.equal(timer.redirects.length, redirectsBefore + 1);
  await timer.browse(40 * MINUTE - 1);
  assert(timer.isLocked());
  await timer.browse(1);
  assert(!timer.isLocked());
});

test("restarting without a saved stop time leaves locks unchanged", async () => {
  const timer = await startTimer();
  await timer.browse(10 * MINUTE);
  const until = timer.stored.blocked[SITE];
  await timer.set({ paused: true });
  await timer.browse(MINUTE);
  await timer.restartTimers();
  assert.equal(timer.stored.blocked[SITE], until);
});

test("a site already over its limit at startup locks when used", async () => {
  const timer = await startTimer({ used: { [SITE]: minutesMs(8) }, limits: { [SITE]: minutesMs(5) } });
  await timer.browse(1);
  assert(timer.isLocked());
});

<p align="center">
  <img src="icons/icon.png" alt="Screen Timer hourglass logo" width="96">
</p>

<h1 align="center">Screen Timer</h1>

A Firefox extension that limits time on distracting websites. Each site you add gets **10 minutes** of browsing. When the time is used up, that site is locked for **1 hour**.

Time only counts while you are actually looking at the site. It pauses when you switch tabs, close the tab, minimize Firefox, or switch to another app.

## Features

- **Separate timer per site.** YouTube, Facebook and LinkedIn each get their own 10 minutes.
- **Counts only active use.** The timer runs only while the site is the visible tab in the focused Firefox window.
- **One-hour lock.** Open tabs on a locked site switch to a lock page, and new visits are redirected there until the hour is over.
- **Emergency stop.** "Stop timers" turns off all counting and blocking. It needs two clicks, so it is not triggered by accident. "Restart timer" turns it back on.
- **Dark and light themes,** switched with the sun/moon toggle.
- **Private.** Everything is stored locally in Firefox. Nothing is sent anywhere.

## Screenshots

### Popup

Lists each site's time left, which sites are locked and when they unlock, plus the theme toggle, settings and "Stop timers".

<p align="center">
  <img src="docs/screenshots/popup-dark.png" alt="Popup in dark mode" width="300">
  &nbsp;
  <img src="docs/screenshots/popup-light.png" alt="Popup in light mode" width="300">
</p>

### Settings page

Opens in its own tab from the gear icon. Add sites (a domain like `youtube.com` or any full link) and remove them with ✕.

<p align="center">
  <img src="docs/screenshots/settings-dark.png" alt="Settings page in dark mode" width="400">
  &nbsp;
  <img src="docs/screenshots/settings-light.png" alt="Settings page in light mode" width="400">
</p>

### Lock page

Shown instead of a locked site, with a countdown until it unlocks.

<p align="center">
  <img src="docs/screenshots/locked.png" alt="Lock page" width="500">
</p>

## Setup

### Try it (temporary install)

1. Download or clone this repository.
2. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and select `manifest.json` in this folder.
4. Click the puzzle-piece icon in the toolbar, then right-click **Screen Timer** → **Pin to Toolbar**.

A temporary add-on is removed when Firefox closes, so you would need to load it again each time.

## How to use

1. Click the hourglass in the toolbar, then the gear icon to open Settings.
2. Add the sites you want to limit.
3. Browse normally. The popup shows how much time each site has left.
4. After 10 minutes on a site, it locks for an hour. Other sites keep their own time.
5. In an emergency, click **Stop timers** twice (in the popup or on the lock page). Click **Restart timer** when you are done.

## Good to know

- Time is not reset daily. A site's 10 minutes start over only after its lock ends.
- Leaving a listed site open on screen while away from the computer still counts as time.
- Removing a site stops blocking it straight away, even during a lock.

## Permissions

| Permission | Why it is needed |
|---|---|
| `tabs` | To see which site is in the active tab |
| `webRequest`, `webRequestBlocking`, `<all_urls>` | To redirect visits to a locked site to the lock page |
| `storage` | To save your sites, times and theme locally |

## Project structure

```
manifest.json    Extension settings for Firefox
background.js    Counts time and blocks locked sites
common.js        Shared limits and helpers
ui.js            Shared site cards, theme toggle and stop button
popup.html/js    Toolbar popup
options.html/js  Settings page
blocked.html/js  Lock page
style.css        Styles and color themes
icons/           Extension icon and UI icons
docs/            README screenshots
```

To change the limits, edit `LIMIT_MS` (browsing time) and `BLOCK_MS` (lock time) in `common.js`.

## Credits

Sun, moon, lock and settings icons from [Lucide](https://lucide.dev) (ISC license).

<p align="center">
  <img src="icons/icon.png" alt="Screen Timer hourglass logo" width="96">
</p>

<h1 align="center">Screen Timer</h1>

<p align="center">Spend less time on distracting sites.</p>


<p align="center">
  <a href="https://addons.mozilla.org/addon/screen-timer/">
    <img src="https://img.shields.io/badge/Firefox-Install%20Add--on-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white" alt="Install Screen Timer from Firefox Add-ons">
  </a>
</p>

A Firefox extension that limits time on distracting websites. Each site you add gets **10 minutes** of browsing by default, and you can change that in Settings. When the time is used up, that site is locked for **30 minutes**.

Time only counts while you are actually looking at the site. It pauses when you switch tabs, close the tab, minimize Firefox, or switch to another app.

## Features

- **Separate timer per site.** YouTube, Facebook and LinkedIn each get their own time.
- **Adjustable browsing time.** Pick anything from 1 minute to just under 24 hours. Each site has its own limit.
- **Counts only active use.** The timer runs only while the site is the visible tab in the focused Firefox window.
- **30-minute lock.** Open tabs on a locked site switch to a lock page, and new visits are redirected there until the 30 minutes are over.
- **Emergency stop.** "Stop timers" turns off all counting and blocking. It first shows a short note that your time used and locks are kept, and asks you to confirm. "Restart timer" turns it back on, and any locks continue from where they stopped.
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

Opens in its own tab from the gear icon. A **How it works** box sums up the rules. Add sites (a domain like `youtube.com` or any full link) and remove them with ✕, which asks you to confirm. Each site's time limit can be edited: use the up and down buttons (hold one to change it faster), then **Save**. The label next to the title shows whether timers are active or stopped.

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
3. Edit a site's time to change how long you can use it before it locks.
4. Browse normally. The popup shows how much time each site has left.
5. When a site's time is used up, it locks for 30 minutes. Other sites keep their own time.
6. In an emergency, click **Stop timers** (in the popup or on the lock page), then **Stop timers** again on the note that appears. Click **Restart timer** when you are done.

## Good to know

- Time is not reset daily. A site's time starts over only after its lock ends.
- Changing a site's limit keeps the time already used. If that is already over the new limit, the site locks as soon as you save. On a locked site, the new limit applies after it unlocks.
- Removing a site also forgets its limit, so adding it again starts at 10 minutes.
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
time-editor.*    Time limit editor on the settings page (script and styles)
blocked.html/js  Lock page
style.css        Styles and color themes
icons/           Extension icon and UI icons
docs/            README screenshots
```

After changing any file, click **Reload** on the add-on in `about:debugging`; refreshing the settings page does not update the background timer.

Each site's browsing time is set on the Settings page. To change the default, edit `DEFAULT_LIMIT_MS` in `common.js`. To change the lock time, edit `BLOCK_MS` in the same file.

## Credits

Sun, moon, lock, settings, chevron and pencil icons from [Lucide](https://lucide.dev) (ISC license).

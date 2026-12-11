# peertube-plugin-install-prompt

[![npm](https://img.shields.io/npm/v/peertube-plugin-install-prompt)](https://www.npmjs.com/package/peertube-plugin-install-prompt) [![downloads](https://img.shields.io/npm/dm/peertube-plugin-install-prompt)](https://www.npmjs.com/package/peertube-plugin-install-prompt)

One install banner for PeerTube's web app, on every browser that can install it.

PeerTube ships a web app manifest, so phones and desktop browsers can install an instance like an
app. Few people find the option: Chrome's own prompt comes and goes by its own rules, and Safari
has no prompt at all. This plugin offers the install in one place, the same way everywhere.

Status: 0.1.0, running on its first instance.

## What it does

- **A banner from the second visit**, at the bottom of the page: "Install {instance name}", with
  "Install" and "Not now". A new visit starts after 30 minutes away, as web analytics count it.
  Watch pages stay clear.
- **"Install app" in the left menu** (Quick access), any time, for people who dismissed the banner
  or want it now. Its page offers the install dialog or shows the steps at once.
- **Chromium browsers** (Chrome, Edge, Samsung Internet, on phones and desktops): the browser's own
  install prompt (`beforeinstallprompt`) is held back, so the plugin's is the only one, and
  "Install" opens the browser's install dialog. The banner waits until the browser offers that
  dialog; until then, the menu page points to the browser menu.
- **iPhone and iPad**, any browser: "Install" shows the steps: Share, then Add to Home Screen.
- **Other Android browsers** (Firefox...): "Install" shows the steps through the browser menu.
- **Never inside the installed app.** Nor in the browser once the app is known to be installed:
  installed through the plugin, or opened once where app and browser share storage (Android).
  Chromium offering its install dialog again (the app was removed) brings the offers back.
  "Not now" and a declined install dialog wait 30 days.
- Client only: no server code, no settings. Text in English and Arabic.

## Not included (deliberate scope)

- Desktop browsers without an install dialog (Firefox, Safari on macOS): no banner and no menu
  link; the page, if opened, says to use Chrome, Edge or a phone.
- The manifest itself (name, colours, icons) stays PeerTube's.
- Hiding the official PeerTube app's "Open in the application?" banner: that is PeerTube's
  `client.open_in_app` configuration.

License: AGPL-3.0.

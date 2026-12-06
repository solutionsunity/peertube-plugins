# peertube-plugin-vertical-feed

[![npm](https://img.shields.io/npm/v/peertube-plugin-vertical-feed)](https://www.npmjs.com/package/peertube-plugin-vertical-feed) [![downloads](https://img.shields.io/npm/dm/peertube-plugin-vertical-feed)](https://www.npmjs.com/package/peertube-plugin-vertical-feed)

A vertical feed made of PeerTube's own watch page: portrait videos fill the screen, and a swipe
moves to the next one.

Status: 0.1.0, running on its first instance and tested there on a phone.

## Principle

Extend the watch page, do not build a second player. Playback, controls, captions, quality, views,
likes, comments and sharing are PeerTube's own, untouched. The plugin adds a mode on top.

## What is in the feed

Every local video that is **portrait** (PeerTube's stored `aspectRatio`, width / height, below 1),
public, published and not blocked. No length limit, no tagging: the shape of the file decides.

## What it does

- **Vertical mode.** When a portrait video opens on the watch page on a touch device, PeerTube's
  player fills the window, with its normal control bar. A close button leaves the mode and shows the
  regular watch page (description, comments). The plugin gets the player from
  `action:video-watch.player.loaded`.
- **Up next is portrait.** For a portrait video, the plugin adds every non-portrait video to the
  exclusions of PeerTube's recommendations (`filter:api.recommendations.videos.list.params`). The
  listing itself, with every visibility rule, stays PeerTube's. PeerTube's own *next video* then
  leads through the feed: its control-bar button, its autoplay-next, and the swipe below.
- **Swipe up: next.** The plugin calls PeerTube's own next-video handler, taken from the player's
  load options (`filter:internal.video-watch.player.load-options.result`). PeerTube navigates inside
  the app, so sound and the session carry on.
- **Swipe down: previous.** Browser history back.
- **At the end of a video** the feed moves to the next one.
- **Entry.** A left-menu link opens the newest portrait video; the link is shown only while at
  least one exists. Any portrait video opened anywhere on the site enters vertical mode too.
- **Overlay** inside the player: title and channel, and the close button.
- **Setting**: the menu label (default "Vertical"; an instance may name it as it likes).
- **Server**: the recommendations filter, and one route giving the newest portrait video for the
  menu link. Both read PeerTube's database through the plugin interface.

## Limits

- Moving between videos reloads PeerTube's player: about a second, not an instant preloaded swipe.
- The exclusion list holds every non-portrait video id: fine for thousands of videos, heavy beyond.
  An orientation filter in PeerTube's lists (below) would remove it.
- Desktop and landscape screens are unchanged: portrait videos play on the normal
  watch page, and "up next" still follows portrait videos.

## Not included (deliberate scope)

- Ordering other than newest first (subscriptions, per-viewer mix).
- A maximum length setting.
- Keeping portrait videos out of the regular lists.
- Remote (federated) videos.

## Core PR candidates

- An orientation filter on PeerTube's video lists (`aspectRatio` is stored but cannot be filtered).
- A previous-video handler outside playlists.

License: AGPL-3.0.

# peertube-plugin-vertical-feed

A vertical feed made of PeerTube's own watch page: portrait videos fill the screen, and a swipe
moves to the next one.

Status: in design.

## Principle

Extend the watch page, do not build a second player. Playback, controls, captions, quality, views,
likes, comments and sharing are PeerTube's own, untouched. The plugin adds a mode on top.

## What is in the feed

Every local video that is **portrait** (PeerTube's stored `aspectRatio`, width / height, below 1),
public, published and not blocked. No length limit, no tagging: the shape of the file decides.

## Version 1

- **Vertical mode.** When a portrait video opens on the watch page on a touch device, the plugin
  puts PeerTube's player in video.js "full window" mode: the player fills the screen, with its
  normal control bar. A close button leaves the mode and shows the regular watch page (description,
  comments). The plugin gets the player from `action:video-watch.player.loaded`.
- **Up next is portrait.** For a portrait video, the plugin makes PeerTube's recommendations other
  portrait videos, newest first (`filter:api.recommendations.videos.list.result`, which receives the
  current video). PeerTube's own *next video* then leads through the feed: its control-bar button,
  its autoplay-next, and the swipe below.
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
  menu link. Candidates are selected from PeerTube's database through the plugin interface.

## Limits

- Moving between videos reloads PeerTube's player: about a second, not an instant preloaded swipe.
- Desktop and landscape screens are unchanged in version 1: portrait videos play on the normal
  watch page, and "up next" still follows portrait videos.

## To settle while building

- The form in which the recommendations filter must return videos (PeerTube formats the list
  itself, so the plugin has to hand back videos PeerTube can format).
- Behaviour on real iPhone and Android browsers: full-window layout around the address bar, and
  swipe against the control bar's own gestures.

## Not in version 1 (deliberate scope)

- Ordering other than newest first (subscriptions, per-viewer mix).
- A maximum length setting.
- Keeping portrait videos out of the regular lists.
- Remote (federated) videos.

## Core PR candidates

- An orientation filter on PeerTube's video lists (`aspectRatio` is stored but cannot be filtered).
- A previous-video handler outside playlists.

License: AGPL-3.0.

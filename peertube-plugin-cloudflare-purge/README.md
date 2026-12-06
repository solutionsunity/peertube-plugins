# peertube-plugin-cloudflare-purge

[![npm](https://img.shields.io/npm/v/peertube-plugin-cloudflare-purge)](https://www.npmjs.com/package/peertube-plugin-cloudflare-purge) [![downloads](https://img.shields.io/npm/dm/peertube-plugin-cloudflare-purge)](https://www.npmjs.com/package/peertube-plugin-cloudflare-purge)

A "purge the media cache" button for moderators and administrators.

When PeerTube's public media is served through Cloudflare (for example an R2 bucket behind a custom
domain with a long edge TTL), a deleted video's files are gone from storage but Cloudflare's edge
may keep serving its copies, to anyone holding the direct link, until they expire. After a takedown,
a moderator presses the button and Cloudflare drops its copies.

Status: 0.1.0, running on its first instance.

## When a purge is needed

Only after a **takedown**: content deleted because it must stop being reachable. Nothing else needs
one. PeerTube stores every file under a fresh random name and deletes the old file on any rewrite,
so edits, re-transcoding, new thumbnails and replaced files never leave stale content at a live URL.

Deleting is the takedown. Blocking a video or making it private removes no file from storage.

## What it does

- **Page** for moderators and administrators (`/p/cache-purge`), linked from the left menu's
  Administration section: a *Purge media cache* button, and when and by whom the last purge was run.
- The button purges everything cached for the media hostname. Files still in storage are simply
  fetched again on the next view.
- **Settings** (administrators): Cloudflare API token (Zone Read and Cache Purge on the zone), and
  the media hostname, e.g. `media.example.com`. The zone is looked up from the hostname.

## Install

From the instance's admin panel (Plugins/Themes, search "cloudflare"), or
`npm run plugin:install -- --npm-name peertube-plugin-cloudflare-purge`. Then fill the two settings.

## Not included (deliberate scope)

Automatic purging. PeerTube has no takedown signal: a delete looks the same whether it is cleanup or
a takedown. If it is ever built:

- Trigger candidates: `action:api.video.deleted` when the deleter is not the owner;
  `action:api.video.file-updated`; `action:api.video-caption.deleted`. Channel or account deletion,
  studio edits and re-transcoding fire no per-file hook.
- `action:api.video.deleted` fires before the storage deletion finishes. Purge, confirm Cloudflare
  answers 404 for the video's files, and repeat until it does; otherwise the next viewer re-caches
  the file.
- Core PR candidate: a hook fired after every media file removal, carrying its URL.

License: AGPL-3.0.

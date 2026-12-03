# peertube-plugin-cloudflare-purge

Purge files from Cloudflare's cache when PeerTube removes them from object storage.

When PeerTube deletes or replaces a video file, caption or image in object storage, this plugin
purges its public URL from Cloudflare, so the edge stops serving it.

Status: planned.

- Acts on v9 hooks: `action:api.video.deleted`, `action:api.video.updated`,
  `action:api.video.file-updated`, `action:api.video-caption.deleted`,
  `action:api.video-channel.deleted`, `action:api.user.deleted`.
- Settings: Cloudflare API token (Zone Read + Cache Purge), media hostname. The zone ID is looked up.
- Gap: files removed by background jobs (re-transcoding, pruning) fire no hook.
  Core PR candidate: a hook for every object-storage removal.

License: AGPL-3.0.

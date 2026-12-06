# PeerTube plugins by Solutions Unity

PeerTube plugins, one per folder. Each folder is its own npm package, versioned and released on its own.

| Plugin | What it does | Status |
|---|---|---|
| [`peertube-plugin-cloudflare-purge`](peertube-plugin-cloudflare-purge/) | A "purge the media cache" button for moderators and administrators. | 0.1.0 |
| [`peertube-plugin-native-share`](peertube-plugin-native-share/) | Open the device's share sheet from PeerTube's Share dialog, in one tap on phones. | 0.1.0 |
| [`peertube-plugin-vertical-feed`](peertube-plugin-vertical-feed/) | A vertical feed made of PeerTube's own watch page: portrait videos fill the screen, swipe for the next. | 0.1.0 |
| [`peertube-plugin-mail-headers`](peertube-plugin-mail-headers/) | Add custom `X-` headers to every email PeerTube sends (e.g. Amazon SES tenant and configuration set). | 0.1.0 |

## Layout

```
peertube-plugin-<name>/
├── package.json      npm name = folder name; "engine": { "peertube": ">=x.y.z" }
├── main.js           server side (hooks, settings)
├── client/           client scripts, if any
└── README.md         install, settings, behaviour
```

## Release

Each plugin carries its own version; npm is the release record and each folder's `CHANGELOG.md`
holds the notes.

- To release: raise `version` in the plugin's `package.json`, add its entry to `CHANGELOG.md`, push
  to `main`. [`publish.yml`](.github/workflows/publish.yml) publishes every plugin whose version is
  not on npm yet, then tags the commit `<name>-v<version>`, e.g. `cloudflare-purge-v1.0.0`.
- A version that reaches `main` is published: npm versions cannot be taken back.
- A plugin's first version is published by hand from its folder (`npm publish`); npm's trusted
  publisher can be set only on an existing package.
- Names stay unscoped: PeerTube installs only packages named `peertube-plugin-*` or `peertube-theme-*`.
  Ownership goes to the organisation after the first publish:
  `npm access grant read-write suco:developers <package>`.
- Once on npm, a plugin appears in PeerTube's plugin index and in every instance's admin search.

## License

AGPL-3.0, as PeerTube.

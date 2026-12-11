# PeerTube plugins by Solutions Unity

PeerTube plugins, one per folder. Each folder is its own npm package, versioned and released on its own.

| Plugin | What it does | npm |
|---|---|---|
| [`peertube-plugin-cloudflare-purge`](peertube-plugin-cloudflare-purge/) | A "purge the media cache" button for moderators and administrators. | [![npm](https://img.shields.io/npm/v/peertube-plugin-cloudflare-purge)](https://www.npmjs.com/package/peertube-plugin-cloudflare-purge) [![downloads](https://img.shields.io/npm/dm/peertube-plugin-cloudflare-purge)](https://www.npmjs.com/package/peertube-plugin-cloudflare-purge) |
| [`peertube-plugin-native-share`](peertube-plugin-native-share/) | Open the device's share sheet from PeerTube's Share dialog, in one tap on phones. | [![npm](https://img.shields.io/npm/v/peertube-plugin-native-share)](https://www.npmjs.com/package/peertube-plugin-native-share) [![downloads](https://img.shields.io/npm/dm/peertube-plugin-native-share)](https://www.npmjs.com/package/peertube-plugin-native-share) |
| [`peertube-plugin-vertical-feed`](peertube-plugin-vertical-feed/) | A vertical feed made of PeerTube's own watch page: portrait videos fill the screen, swipe for the next. | [![npm](https://img.shields.io/npm/v/peertube-plugin-vertical-feed)](https://www.npmjs.com/package/peertube-plugin-vertical-feed) [![downloads](https://img.shields.io/npm/dm/peertube-plugin-vertical-feed)](https://www.npmjs.com/package/peertube-plugin-vertical-feed) |
| [`peertube-plugin-install-prompt`](peertube-plugin-install-prompt/) | One install banner for the web app on every browser that can install it, from the second visit. | [![npm](https://img.shields.io/npm/v/peertube-plugin-install-prompt)](https://www.npmjs.com/package/peertube-plugin-install-prompt) [![downloads](https://img.shields.io/npm/dm/peertube-plugin-install-prompt)](https://www.npmjs.com/package/peertube-plugin-install-prompt) |
| [`peertube-plugin-mail-headers`](peertube-plugin-mail-headers/) | Add custom `X-` headers to every email PeerTube sends (e.g. Amazon SES tenant and configuration set). | [![npm](https://img.shields.io/npm/v/peertube-plugin-mail-headers)](https://www.npmjs.com/package/peertube-plugin-mail-headers) [![downloads](https://img.shields.io/npm/dm/peertube-plugin-mail-headers)](https://www.npmjs.com/package/peertube-plugin-mail-headers) |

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

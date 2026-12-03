# PeerTube plugins by Solutions Unity

PeerTube plugins, one per folder. Each folder is its own npm package, versioned and released on its own.

| Plugin | What it does |
|---|---|

## Layout

```
peertube-plugin-<name>/
├── package.json      npm name = folder name; "engine": { "peertube": ">=x.y.z" }
├── main.js           server side (hooks, settings)
├── client/           client scripts, if any
└── README.md         install, settings, behaviour
```

## Release

- Tag per plugin: `<name>-v<version>`, e.g. `cloudflare-purge-v1.0.0`.
- Publish from the plugin's folder: `npm publish`.
- Names stay unscoped: PeerTube installs only packages named `peertube-plugin-*` or `peertube-theme-*`.
  Ownership goes to the organisation after the first publish:
  `npm access grant read-write solutionsunity:<team> <package>`.
- Once on npm, a plugin appears in PeerTube's plugin index and in every instance's admin search.

## License

AGPL-3.0, as PeerTube.

# Changelog

## 0.1.2 (2026-12-07)

Engine `>=9.0.0`: the plugin index reads only a minimum version, and the range `>=9.0.0-rc.1 <9.1.0` hid the plugin from 9.0.0 instances. Unsupported versions are still caught at startup, which logs an error and sends mail unchanged.

## 0.1.1 (2026-12-06)

README: npm version and downloads badges. First release through the publish workflow.

## 0.1.0 (2026-12-06)

First release. Custom `X-` headers on every email PeerTube sends, set one per line in the plugin settings and checked live.

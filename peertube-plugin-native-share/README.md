# peertube-plugin-native-share

Open the device's share sheet from PeerTube's Share button.

On devices with the Web Share API, the Share button opens the system share sheet (WhatsApp,
Telegram, ...) with the video title and link. PeerTube's Share dialog stays as the fallback and
on desktop. The shared URL comes from `filter:share.video-url.build.result`, so start time and
playlist options carry over.

Status: planned. Core PR candidate: the same behaviour in PeerTube's Share dialog.

License: AGPL-3.0.

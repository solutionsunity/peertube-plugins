# peertube-plugin-native-share

A "Share via…" button in PeerTube's Share dialog that opens the device's own share sheet.

PeerTube's Share dialog offers a link, a QR code and an embed code. On a phone, people expect the
system share sheet: WhatsApp, Telegram, Messages, and whatever else is installed. This plugin adds
that as one button.

Status: 0.1.0, running on its first instance. The automatic sheet is verified in a browser with a
stand-in for the share sheet; on real iPhone and Android devices it is still to be confirmed.

## What it does

- **One tap on phones.** When the Share dialog opens (`action:modal.share.shown`), the plugin opens
  the system share sheet at once, on touch devices that support the Web Share API. Browsers allow
  this for a few seconds after a tap, and the dialog opens within that time. The dialog stays
  underneath: dismissing the sheet leaves the link, QR code and embed options at hand.
- **A "Share via…" button** at the top of the dialog, wherever the Web Share API exists. It is the
  second tap when a browser refuses the automatic sheet, the way back to the sheet after dismissing
  it, and the only way on desktop browsers, where the sheet never opens by itself.
- Shares the title and the video's or playlist's link. The button shares the link the dialog
  currently shows, so the dialog's options (start time, playlist position) carry over.
- Where the Web Share API is missing, the dialog is unchanged.
- Client only: no server code, no settings. Label in English and Arabic.

To verify on real devices before release: that iOS Safari and Android Chrome accept the automatic
sheet. If one refuses, that browser gets the two-tap path.

## Not included (deliberate scope)

- Replacing the Share button itself. PeerTube gives plugins no hook on it; the dialog hook is the
  plugin interface, and it is enough for one tap.
- Sharing from embedded players.

## Core PR candidate

The same button in PeerTube's own Share dialog.

License: AGPL-3.0.

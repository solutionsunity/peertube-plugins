# peertube-plugin-mail-headers

[![npm](https://img.shields.io/npm/v/peertube-plugin-mail-headers)](https://www.npmjs.com/package/peertube-plugin-mail-headers) [![downloads](https://img.shields.io/npm/dm/peertube-plugin-mail-headers)](https://www.npmjs.com/package/peertube-plugin-mail-headers)

Add custom headers to every email PeerTube sends.

Mail providers read instructions from message headers: Amazon SES takes the tenant and the
configuration set from `X-SES-TENANT` and `X-SES-CONFIGURATION-SET`; other providers have their own.
PeerTube has no setting for extra headers. This plugin adds one.

Status: 0.1.0, running on its first instance (PeerTube 9.0).

## What it does

- **Setting** (administrators): a list of headers, one per line, as `Name: value`. Any number of
  lines. Example:

  ```
  X-SES-TENANT: my-tenant
  X-SES-CONFIGURATION-SET: my-configuration-set
  ```

- Every outgoing email gets these headers: notifications, password resets, contact form, emails
  sent by other plugins.
- **Only `X-` headers.** A header name must start with `X-`: the prefix mail providers use for
  their instruction headers (`X-SES-*`, `X-Mailgun-*`, `X-PM-*`, `X-SMTPAPI`), and one PeerTube
  never sets itself. So a custom header can never collide with, or replace, a header PeerTube or
  the mail standard owns (From, To, Subject, Date, Message-ID, Content-Type).
- A line that is not `X-Name: value` is never sent. The settings page says so as you type, with
  the reason, and the server logs a warning. (PeerTube has no way for a plugin to refuse a save.)
- Changing the setting applies at once, without a restart.

## Not included (deliberate scope)

Headers outside `X-`, such as `List-Unsubscribe` or `Feedback-ID`. They describe the message rather
than instruct the provider, and some would need per-email values.

## How it attaches (a deliberate decision)

PeerTube's plugin interface offers no hook on an outgoing message: plugins can change the subject
and the HTML template, nothing else. PeerTube sends mail through nodemailer, whose own plugin
interface (`transporter.use('compile', …)`) exists for exactly this. The plugin attaches there.

To reach PeerTube's transporter the plugin imports PeerTube's internal mailer module. That one step
goes around the plugin interface, and it can break when PeerTube changes its internals. So:

- the plugin checks at startup that it attached, and logs an error if it could not;
- the supported PeerTube versions are pinned in `package.json` and widened only after testing.

## Core PR (after this plugin runs in production)

A server hook on the outgoing message, e.g. `filter:email.send-options.result`, or a
`smtp.headers` setting. When PeerTube has it, this plugin moves to it and the internal import goes.

License: AGPL-3.0.

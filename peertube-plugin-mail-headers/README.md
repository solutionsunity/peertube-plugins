# peertube-plugin-mail-headers

Add headers to PeerTube's outgoing email.

Lets an instance add headers to every outgoing email, e.g. Amazon SES configuration set or
tenant headers.

Status: blocked. PeerTube v9 has no hook for email headers (only
`filter:email.subject.result`, `filter:email.template-path.result`). Core PR first: a filter on
mail options/headers; then this plugin.

License: AGPL-3.0.

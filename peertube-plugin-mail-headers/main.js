// Add the configured X- headers to every email PeerTube sends.
//
// PeerTube has no plugin hook on an outgoing message. It sends through nodemailer, whose plugin interface
// (transporter.use('compile', ...)) exists for this. PeerTube's transporter is reached by importing PeerTube's
// internal mailer module: the one step that goes around the plugin interface. It is checked and reported below.

const { existsSync, realpathSync } = require('fs')
const { dirname, join } = require('path')
const { pathToFileURL } = require('url')

// Shared with later registrations of this plugin in the same process: nodemailer plugins cannot be removed,
// so the compile step is attached once and reads the current headers from here.
const STATE = Symbol.for('peertube-plugin-mail-headers')

const ROLE_ADMINISTRATOR = 0
const HEADER_LINE = /^(X-[A-Za-z0-9-]+)\s*:\s*(\S.*)$/

// One header per line, "X-Name: value". Only X- headers: the namespace of provider instructions, never used by
// PeerTube or the mail standard, so a custom header cannot replace one of theirs.
function parseHeaders (text) {
  const headers = {}
  const errors = []

  String(text || '').split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim()
    if (!line) return

    const match = HEADER_LINE.exec(line)
    if (!match) {
      const reason = !line.includes(':') ? 'Expected "X-Name: value".'
        : /^X-[A-Za-z0-9-]+\s*:\s*$/.test(line) ? 'The header has no value.'
        : 'The header name must start with "X-" and use letters, digits and hyphens only.'
      errors.push({ line: index + 1, text: line, reason })
      return
    }
    headers[match[1]] = match[2]
  })

  return { headers, errors }
}

async function findTransporter () {
  // PeerTube's code root is the directory above the running script that contains core/lib/emailer.js
  let dir = dirname(realpathSync(require.resolve(process.argv[1])))
  while (!existsSync(join(dir, 'core', 'lib', 'emailer.js'))) {
    if (dir === dirname(dir)) throw new Error('PeerTube mailer module not found.')
    dir = dirname(dir)
  }

  const { Emailer } = await import(pathToFileURL(join(dir, 'core', 'lib', 'emailer.js')).href)
  return Emailer.Instance.transporter
}

async function register ({ registerSetting, settingsManager, getRouter, peertubeHelpers }) {
  const logger = peertubeHelpers.logger

  registerSetting({
    name: 'headers',
    label: 'Headers',
    type: 'input-textarea',
    private: true,
    descriptionHTML: 'One per line, as <code>X-Name: value</code>. Added to every email PeerTube sends. ' +
      'Only names starting with <code>X-</code> are accepted; other lines are not sent.'
  })

  const apply = async text => {
    const { headers, errors } = parseHeaders(text)
    for (const e of errors) logger.warn(`Mail header line ${e.line} is not sent: ${e.reason}`, { line: e.text })
    return headers
  }

  let transporter
  try {
    transporter = await findTransporter()
  } catch (err) {
    logger.error('Mail headers are NOT added: cannot reach PeerTube\'s mail transporter. This PeerTube version may have changed its internals.', { err })
    return
  }

  // No transporter: email is not configured, or this is a command-line process that sends no mail
  if (transporter) {
    if (!transporter[STATE]) {
      transporter[STATE] = { headers: {} }
      transporter.use('compile', (mail, callback) => {
        mail.data.headers = Object.assign({}, mail.data.headers, transporter[STATE].headers)
        callback()
      })
    }

    transporter[STATE].headers = await apply(await settingsManager.getSetting('headers'))
    settingsManager.onSettingsChange(async settings => { transporter[STATE].headers = await apply(settings.headers) })
    logger.info('Mail headers attached to PeerTube\'s mail transporter.', { names: Object.keys(transporter[STATE].headers) })
  }

  // The settings page checks its text against the same rule as it is typed
  const router = getRouter()
  router.post('/check', async (req, res) => {
    const user = await peertubeHelpers.user.getAuthUser(res)
    if (!user || user.role !== ROLE_ADMINISTRATOR) return res.sendStatus(403)

    const { headers, errors } = parseHeaders(req.body && req.body.text)
    res.json({ names: Object.keys(headers), errors })
  })

  unregisterState = () => { if (transporter && transporter[STATE]) transporter[STATE].headers = {} }
}

let unregisterState = () => {}

async function unregister () {
  unregisterState()
}

module.exports = { register, unregister }

// Purge Cloudflare's cached copies of the instance's media hostname, on a moderator's request.

const CLOUDFLARE_API = 'https://api.cloudflare.com/client/v4'
const LAST_PURGE = 'last-purge'
const ROLE_MODERATOR = 1 // PeerTube user roles: 0 administrator, 1 moderator, 2 user

async function register ({ registerSetting, settingsManager, storageManager, getRouter, peertubeHelpers }) {
  const logger = peertubeHelpers.logger

  registerSetting({
    name: 'api-token',
    label: 'Cloudflare API token',
    type: 'input-password',
    private: true,
    descriptionHTML: 'Needs <em>Zone: Read</em> and <em>Cache Purge: Purge</em> on the zone of the media hostname.'
  })
  registerSetting({
    name: 'media-hostname',
    label: 'Media hostname',
    type: 'input',
    private: true,
    descriptionHTML: 'The hostname Cloudflare serves your media from, e.g. <code>media.example.com</code>.'
  })

  const router = getRouter()

  // Everything here is for moderators and administrators only
  router.use(async (req, res, next) => {
    const user = await peertubeHelpers.user.getAuthUser(res)
    if (!user || user.role > ROLE_MODERATOR) return res.status(403).json({ error: 'Moderators and administrators only.' })
    res.locals.purgeUser = user
    next()
  })

  router.get('/status', async (req, res) => {
    res.json({ lastPurge: await storageManager.getData(LAST_PURGE) || null })
  })

  router.post('/purge', async (req, res) => {
    const token = await settingsManager.getSetting('api-token')
    const hostname = ((await settingsManager.getSetting('media-hostname')) || '').trim().toLowerCase()
    if (!token || !hostname) return res.status(400).json({ error: 'Set the Cloudflare API token and the media hostname in the plugin settings first.' })

    try {
      const zoneId = await findZoneId(token, hostname)
      await cloudflare(token, `/zones/${zoneId}/purge_cache`, { hosts: [ hostname ] })

      const lastPurge = { at: new Date().toISOString(), by: res.locals.purgeUser.username, hostname }
      await storageManager.storeData(LAST_PURGE, lastPurge)
      logger.info(`Cloudflare cache of ${hostname} purged by ${lastPurge.by}.`)
      res.json({ lastPurge })
    } catch (err) {
      logger.error('Cannot purge the Cloudflare cache.', { err })
      res.status(502).json({ error: err.message })
    }
  })
}

async function unregister () {}

// The zone is the registrable domain above the hostname: try media.example.com, then example.com, ...
async function findZoneId (token, hostname) {
  const labels = hostname.split('.')
  for (let i = 0; i < labels.length - 1; i++) {
    const name = labels.slice(i).join('.')
    const zones = await cloudflare(token, `/zones?name=${encodeURIComponent(name)}`)
    if (zones.length !== 0) return zones[0].id
  }
  throw new Error(`No Cloudflare zone visible to this token for ${hostname}.`)
}

async function cloudflare (token, path, body) {
  const response = await fetch(CLOUDFLARE_API + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  })
  const json = await response.json().catch(() => ({}))
  if (!json.success) {
    const reason = (json.errors || []).map(e => e.message).join('; ') || `HTTP ${response.status}`
    throw new Error(`Cloudflare: ${reason}`)
  }
  return json.result
}

module.exports = { register, unregister }

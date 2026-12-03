// Server side of the vertical feed:
// - for a portrait video, PeerTube's own recommendations ("up next") become portrait videos only;
// - one route gives the newest portrait video, for the menu link.
//
// PeerTube stores each video's aspect ratio (width / height) but cannot filter its lists by it. So the plugin
// reads which local videos are NOT portrait and hands them to PeerTube as exclusions: the listing itself, with
// every visibility rule, stays PeerTube's.

const PRIVACY_PUBLIC = 1
const STATE_PUBLISHED = 1

async function register ({ registerHook, registerSetting, getRouter, peertubeHelpers }) {
  const select = sql => peertubeHelpers.database.query(sql, { type: 'SELECT' })

  registerSetting({
    name: 'menu-label',
    label: 'Menu label',
    type: 'input',
    private: false,
    default: 'Vertical',
    descriptionHTML: 'The name of the feed in the left menu.'
  })

  registerHook({
    target: 'filter:api.recommendations.videos.list.params',
    handler: async params => {
      const video = params.video
      if (!video || !isPortrait(video.aspectRatio)) return params

      const others = await select('SELECT "id" FROM "video" WHERE "aspectRatio" IS NULL OR "aspectRatio" >= 1')
      return { ...params, excludeVideoIds: [ ...(params.excludeVideoIds || []), ...others.map(row => row.id) ] }
    }
  })

  getRouter().get('/latest', async (req, res) => {
    const rows = await select(
      'SELECT "video"."uuid" FROM "video" ' +
      'WHERE "video"."remote" IS FALSE AND "video"."aspectRatio" < 1 ' +
      `AND "video"."privacy" = ${PRIVACY_PUBLIC} AND "video"."state" = ${STATE_PUBLISHED} ` +
      'AND NOT EXISTS (SELECT 1 FROM "videoBlacklist" WHERE "videoBlacklist"."videoId" = "video"."id") ' +
      'ORDER BY "video"."publishedAt" DESC LIMIT 1'
    )
    res.json({ uuid: rows.length !== 0 ? rows[0].uuid : null })
  })
}

async function unregister () {}

function isPortrait (aspectRatio) {
  return typeof aspectRatio === 'number' && aspectRatio < 1
}

module.exports = { register, unregister }

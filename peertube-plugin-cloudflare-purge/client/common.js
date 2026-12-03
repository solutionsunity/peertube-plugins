// "Purge media cache" page for moderators and administrators, and its left-menu link.

const ROUTE = 'cache-purge'
const ROLE_MODERATOR = 1 // PeerTube user roles: 0 administrator, 1 moderator, 2 user

function register ({ registerHook, registerClientRoute, peertubeHelpers }) {
  const canPurge = () => {
    const user = peertubeHelpers.isLoggedIn() && peertubeHelpers.getUser()
    return !!user && user.role.id <= ROLE_MODERATOR
  }

  registerHook({
    target: 'filter:left-menu.links.create.result',
    handler: async sections => {
      if (!canPurge()) return sections

      const link = { path: `/p/${ROUTE}`, icon: 'refresh', label: await peertubeHelpers.translate('Purge media cache') }
      const admin = sections.find(s => s.key === 'admin')
      if (admin) admin.links.push(link)
      else sections.push({ key: 'cache-purge', title: await peertubeHelpers.translate('Administration'), links: [ link ] })
      return sections
    }
  })

  registerClientRoute({
    route: ROUTE,
    parentRoute: '/',
    onMount: ({ rootEl }) => mountPage(rootEl, peertubeHelpers, canPurge)
  })
}

async function mountPage (rootEl, peertubeHelpers, canPurge) {
  const t = peertubeHelpers.translate
  const api = peertubeHelpers.getBaseRouterRoute()
  const call = (path, method = 'GET') => fetch(api + path, { method, headers: peertubeHelpers.getAuthHeader() })
    .then(async response => {
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error || `HTTP ${response.status}`)
      return body
    })

  rootEl.innerHTML = `
    <div class="cache-purge margin-content">
      <h1></h1>
      <p class="cache-purge-intro"></p>
      <p class="cache-purge-last"></p>
      <button type="button" class="peertube-button primary-button"></button>
    </div>`
  const [ title, intro, last, button ] = [ 'h1', '.cache-purge-intro', '.cache-purge-last', 'button' ].map(s => rootEl.querySelector(s))

  title.textContent = await t('Purge media cache')

  if (!canPurge()) {
    intro.textContent = await t('This page is for moderators and administrators.')
    button.remove()
    return
  }

  intro.textContent = await t('After deleting a video that must stop being reachable, purge the media cache: the delivery network drops its copies of every media file. Files still in storage are fetched again on the next view.')
  button.textContent = await t('Purge media cache')

  const showLast = async lastPurge => {
    last.textContent = lastPurge
      ? `${await t('Last purge:')} ${new Date(lastPurge.at).toLocaleString()} (${lastPurge.by})`
      : await t('No purge has been run yet.')
  }

  call('/status').then(({ lastPurge }) => showLast(lastPurge)).catch(err => peertubeHelpers.notifier.error(err.message))

  button.addEventListener('click', async () => {
    button.disabled = true
    try {
      const { lastPurge } = await call('/purge', 'POST')
      await showLast(lastPurge)
      peertubeHelpers.notifier.success(await t('Media cache purged.'))
    } catch (err) {
      peertubeHelpers.notifier.error(err.message)
    } finally {
      button.disabled = false
    }
  })
}

export { register }

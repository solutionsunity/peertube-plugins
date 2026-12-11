// Install the web app, the same way on every browser that can:
// - Chromium (Chrome, Edge, Samsung Internet): the browser's own prompt (beforeinstallprompt) is held
//   back so this plugin's is the only one, and "Install" opens the browser's install dialog;
// - iPhone and iPad, any browser: the steps, Share → Add to Home Screen;
// - Android browsers without the event (Firefox...): the steps through the browser menu.
// Two entry points: a banner from the second visit (never on watch pages), and "Install app" in the
// left menu, any time. Nothing shows inside the installed app, nor in its browser once it is known
// to be installed.

const STORE_KEY = 'install-prompt'
const ROUTE = 'install-app'
const MIN_VISITS = 2
const VISIT_GAP_MS = 30 * 60 * 1000 // a new visit after 30 minutes away, as web analytics count it
const SNOOZE_MS = 30 * 24 * 3600 * 1000

function register ({ registerHook, registerClientRoute, peertubeHelpers }) {
  // The installed app shares storage with its browser on Android: it tells the browser tabs
  if (isInstalledApp()) return saveState({ ...loadState(), installed: true })

  const t = peertubeHelpers.translate
  let installEvent = null
  let banner = null

  const state = loadState()
  if (Date.now() - (state.lastSeen || 0) > VISIT_GAP_MS) state.visits = (state.visits || 0) + 1
  state.lastSeen = Date.now()
  saveState(state)

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    installEvent = event
    saveState({ ...loadState(), installed: false }) // the browser offers it only when not installed
    refreshBanner()
  })

  window.addEventListener('appinstalled', () => {
    saveState({ ...loadState(), installed: true })
    hideBanner()
  })

  registerHook({
    target: 'filter:left-menu.links.create.result',
    handler: async sections => {
      if (!platform() || loadState().installed) return sections
      const link = { path: `/p/${ROUTE}`, icon: 'download', label: await t('Install app') }
      const quickAccess = sections.find(s => s.key === 'quick-access')
      if (quickAccess) quickAccess.links.push(link)
      return sections
    }
  })

  registerClientRoute({ route: ROUTE, parentRoute: '/', onMount: ({ rootEl }) => mountPage(rootEl) })

  registerHook({
    target: 'action:router.navigation-end',
    handler: () => {
      saveState({ ...loadState(), lastSeen: Date.now() })
      refreshBanner()
    }
  })
  refreshBanner()

  // Which way this browser installs: 'prompt' (install dialog), 'chromium' (dialog not offered yet:
  // its menu), 'ios' or 'android' (steps); null when it cannot install
  function platform () {
    if (installEvent) return 'prompt'
    if (isIOS()) return 'ios'
    if ('onbeforeinstallprompt' in window) return 'chromium'
    if (/Android/i.test(navigator.userAgent)) return 'android'
    return null
  }

  async function appName () {
    return (await peertubeHelpers.getServerConfig()).instance.name
  }

  // The banner: only once the browser can act on it at once (dialog or steps), from the second visit
  function refreshBanner () {
    const s = loadState()
    const show = [ 'prompt', 'ios', 'android' ].includes(platform()) && !s.installed &&
      (s.snoozedUntil || 0) < Date.now() && s.visits >= MIN_VISITS && !isWatchPage() &&
      window.location.pathname !== `/p/${ROUTE}`
    if (!show) return hideBanner()
    if (!banner) showBanner()
  }

  function hideBanner () {
    if (banner) banner.remove()
    banner = null
  }

  function snooze () {
    saveState({ ...loadState(), snoozedUntil: Date.now() + SNOOZE_MS })
    hideBanner()
  }

  async function showBanner () {
    banner = element('aside', { className: 'install-prompt' })
    const current = banner
    const [ name, title, text, install, notNow ] = await Promise.all([
      appName(), t('Install {name}'), t('Open it from your home screen, like an app.'), t('Install'), t('Not now')
    ])
    if (banner !== current) return // hidden while loading

    banner.setAttribute('aria-label', title.replace('{name}', name))
    const icon = appIcon()
    if (icon) banner.append(icon)

    const message = element('p', { className: 'install-prompt-text' })
    message.append(element('strong', { textContent: title.replace('{name}', name) }), element('span', { textContent: text }))
    const later = button(notNow, 'secondary-button', snooze)
    const primary = button(install, 'primary-button', async () => {
      if (await openInstallDialog()) return hideBanner()
      message.replaceChildren(await steps()) // no dialog in this browser: the steps instead of the text
      later.textContent = await t('Close')
      primary.remove()
    })
    const actions = element('div', { className: 'install-prompt-actions' })
    actions.append(later, primary)
    const body = element('div', { className: 'install-prompt-body' })
    body.append(message, actions)
    banner.append(body)
    document.body.append(banner)
  }

  // The page behind the menu link: the person asked, so the steps show at once
  async function mountPage (rootEl) {
    const name = await appName()
    const page = element('div', { className: 'install-prompt-page margin-content' })
    const icon = appIcon()
    if (icon) page.append(icon)
    page.append(element('h1', { textContent: (await t('Install {name}')).replace('{name}', name) }))
    rootEl.replaceChildren(page)

    const how = platform()
    if (!how) {
      page.append(element('p', { textContent: (await t('This browser cannot install {name}. Open it in Chrome or Edge, or on your phone.')).replace('{name}', name) }))
      return
    }

    page.append(element('p', { textContent: await t('Open it from your home screen, like an app.') }))
    if (how !== 'prompt') return page.append(element('p', {}, [ await steps() ]))

    const primary = button(await t('Install'), 'primary-button', async () => {
      if (await openInstallDialog()) primary.replaceWith(element('p', { textContent: await t('Installed.') }))
    })
    page.append(primary)
  }

  // Opens the browser's install dialog; false when this browser has none to offer
  async function openInstallDialog () {
    if (!installEvent) return false
    const event = installEvent
    installEvent = null
    event.prompt()
    const { outcome } = await event.userChoice
    if (outcome === 'accepted') saveState({ ...loadState(), installed: true })
    else snooze()
    return true
  }

  async function steps () {
    const ios = platform() === 'ios'
    const text = ios
      ? await t('Tap Share {icon} (it may be under ⋯), then Add to Home Screen.')
      : await t('Open the browser menu {icon}, then Install or Add to Home screen.')
    const [ before, after ] = text.split('{icon}')
    const span = element('span')
    span.append(before, ios ? shareIcon() : element('span', { className: 'install-prompt-glyph', textContent: '⋮' }), after || '')
    return span
  }
}

function isInstalledApp () {
  return window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    navigator.standalone === true
}

function isIOS () {
  // iPadOS reports itself as a Mac; touch tells them apart
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

function isWatchPage () {
  return /^\/(w|videos\/watch)\//.test(window.location.pathname)
}

function loadState () {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {}
  } catch {
    return {}
  }
}

function saveState (state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state))
}

function element (tag, props, children = []) {
  const el = Object.assign(document.createElement(tag), props)
  el.append(...children)
  return el
}

function button (label, kind, onClick) {
  const b = element('button', { type: 'button', className: `peertube-button ${kind}`, textContent: label })
  b.addEventListener('click', onClick)
  return b
}

function appIcon () {
  const link = document.querySelector('link[rel="apple-touch-icon"]')
  return link && element('img', { className: 'install-prompt-icon', src: link.href, alt: '' })
}

// The share glyph of Apple's platforms: a square with an arrow leaving it upwards
function shareIcon () {
  const span = element('span', { className: 'install-prompt-glyph' })
  span.innerHTML = '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" aria-hidden="true" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M12 3v12M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>'
  return span
}

export { register }

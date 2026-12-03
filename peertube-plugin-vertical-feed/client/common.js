// Vertical mode of PeerTube's watch page.
// A portrait video on a touch device fills the screen in PeerTube's own player; swipe up goes to PeerTube's
// "next video" (portrait, thanks to the server side), swipe down goes back. Nothing of the player is replaced.

const SWIPE_MIN_PX = 70

function register ({ registerHook, peertubeHelpers }) {
  let playNext = null        // PeerTube's own next-video handler, from the player's load options
  let closedVideoId = null   // the viewer left vertical mode on this video: do not force it back

  registerHook({
    target: 'filter:left-menu.links.create.result',
    handler: async sections => {
      const { uuid } = await fetch(peertubeHelpers.getBaseRouterRoute() + '/latest').then(r => r.json()).catch(() => ({}))
      if (!uuid) return sections

      const settings = await peertubeHelpers.getSettings()
      const link = { path: `/w/${uuid}`, icon: 'film', label: settings['menu-label'] || 'Vertical' }
      const quick = sections.find(s => s.key === 'quick-access')
      if (quick) quick.links.push(link)
      else sections.unshift({ key: 'vertical-feed', title: link.label, links: [ link ] })
      return sections
    }
  })

  registerHook({
    target: 'filter:internal.video-watch.player.load-options.result',
    handler: options => {
      playNext = options && options.nextVideo && options.nextVideo.enabled ? options.nextVideo.handler : null
      return options
    }
  })

  registerHook({
    target: 'action:video-watch.player.loaded',
    handler: async ({ player, video }) => {
      const el = player.el()
      const vertical = isPortrait(video) && window.matchMedia('(pointer: coarse)').matches && closedVideoId !== video.id

      if (!vertical) return leave(player)

      player.enterFullWindow()
      el.classList.add('vertical-feed')
      await drawOverlay(el, video, peertubeHelpers, () => { closedVideoId = video.id; leave(player) })

      // The player object survives from one video to the next: attach once
      if (el.dataset.verticalFeed) return
      el.dataset.verticalFeed = 'on'

      const next = () => { if (el.classList.contains('vertical-feed') && playNext) playNext() }

      let start = null
      el.addEventListener('touchstart', e => { start = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null }, { passive: true })
      el.addEventListener('touchend', e => {
        if (!start || !el.classList.contains('vertical-feed')) return
        const dx = e.changedTouches[0].clientX - start.x
        const dy = e.changedTouches[0].clientY - start.y
        start = null
        if (Math.abs(dy) < SWIPE_MIN_PX || Math.abs(dy) < Math.abs(dx) * 1.5) return

        if (dy < 0) next()
        else window.history.back()
      }, { passive: true })

      player.on('ended', next)
    }
  })
}

function isPortrait (video) {
  return typeof video.aspectRatio === 'number' && video.aspectRatio < 1
}

function leave (player) {
  const el = player.el()
  if (!el.classList.contains('vertical-feed')) return

  el.classList.remove('vertical-feed')
  el.querySelector('.vertical-feed-overlay')?.remove()
  player.exitFullWindow()
}

async function drawOverlay (el, video, peertubeHelpers, onClose) {
  el.querySelector('.vertical-feed-overlay')?.remove()

  const overlay = document.createElement('div')
  overlay.className = 'vertical-feed-overlay'

  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'vertical-feed-close'
  close.setAttribute('aria-label', await peertubeHelpers.translate('Close'))
  close.textContent = '✕'
  close.addEventListener('click', onClose)

  const caption = document.createElement('div')
  caption.className = 'vertical-feed-caption'
  const title = document.createElement('div')
  title.className = 'vertical-feed-title'
  title.textContent = video.name
  const channel = document.createElement('div')
  channel.className = 'vertical-feed-channel'
  channel.textContent = video.channel ? video.channel.displayName : ''
  caption.append(title, channel)

  overlay.append(close, caption)
  el.append(overlay)
}

export { register }

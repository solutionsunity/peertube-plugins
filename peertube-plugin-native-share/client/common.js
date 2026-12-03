// Web Share API on top of PeerTube's Share dialog:
// - on touch devices the system share sheet opens as soon as the dialog does (one tap);
// - a "Share via…" button in the dialog opens it again, with the link the dialog currently shows.

function register ({ registerHook, peertubeHelpers }) {
  if (typeof navigator.share !== 'function') return

  registerHook({
    target: 'action:modal.share.shown',
    handler: async ({ video, playlist }) => {
      const body = document.querySelector('ngb-modal-window .modal-body')
      if (!body) return

      const subject = video || playlist
      const title = subject ? (subject.name || subject.displayName) : document.title
      const canonicalUrl = video
        ? `${window.location.origin}/w/${video.shortUUID}`
        : playlist ? `${window.location.origin}/w/p/${playlist.shortUUID}` : window.location.href

      // The dialog keeps its current link (with start time and other options) in a "...-url" input
      const dialogUrl = () => {
        const input = [ ...body.querySelectorAll('input[id$="-url"]') ].find(i => i.offsetParent !== null && i.value)
        return input ? input.value : canonicalUrl
      }

      const share = url => navigator.share({ title, url }).catch(err => {
        // AbortError: the person closed the sheet. NotAllowedError: the browser wants a tap; the button is there for it.
        if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') console.error('Native share failed.', err)
      })

      if (!body.querySelector('.native-share-button')) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'native-share-button peertube-button primary-button'
        button.textContent = await peertubeHelpers.translate('Share via…')
        button.addEventListener('click', () => share(dialogUrl()))
        body.prepend(button)
      }

      // Browsers allow the sheet for a few seconds after a tap: the tap that opened the dialog still counts
      if (window.matchMedia('(pointer: coarse)').matches) share(canonicalUrl)
    }
  })
}

export { register }

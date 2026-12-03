// On this plugin's settings page: say, as the text is typed, which lines will not be sent and why.

function register ({ registerHook, peertubeHelpers }) {
  registerHook({
    target: 'action:admin-plugin-settings.init',
    handler: ({ npmName }) => {
      if (npmName !== 'peertube-plugin-mail-headers') return

      const textarea = document.querySelector('textarea#headers')
      if (!textarea) return

      const report = document.createElement('div')
      report.className = 'mail-headers-report'
      textarea.insertAdjacentElement('afterend', report)

      let timer
      const check = () => {
        clearTimeout(timer)
        timer = setTimeout(async () => {
          const response = await fetch(peertubeHelpers.getBaseRouterRoute() + '/check', {
            method: 'POST',
            headers: { ...peertubeHelpers.getAuthHeader(), 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: textarea.value })
          })
          if (!response.ok) return

          const { names, errors } = await response.json()
          report.replaceChildren(
            ...errors.map(e => line('mail-headers-error', `Line ${e.line} will not be sent: ${e.reason}`)),
            line('mail-headers-ok', names.length ? `Sent on every email: ${names.join(', ')}` : 'No header is sent.')
          )
        }, 300)
      }

      textarea.addEventListener('input', check)
      check()
    }
  })
}

function line (className, text) {
  const el = document.createElement('div')
  el.className = className
  el.textContent = text
  return el
}

export { register }

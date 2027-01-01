/* Only coarse event totals. No account, form, answer, query or visitor data. */
;(() => {
  if (location.origin !== 'https://reway.com.au' || navigator.doNotTrack === '1' ||
      navigator.globalPrivacyControl || navigator.webdriver) return
  const sent = new Set()
  const count = action => {
    if (sent.has(action)) return
    sent.add(action)
    try {
      fetch('/_count/' + action, {
        method: 'POST', mode: 'same-origin', credentials: 'omit',
        referrerPolicy: 'origin', keepalive: true, redirect: 'error'
      }).catch(() => {})
    } catch { /* No feature depends on measurement. */ }
  }
  document.addEventListener('click', e => {
    const target = e.target
    if (target.closest('#free-reading [data-retry]')) count('trial-start')
    if (target.closest('#free-reading a[href*="from=reading-trial"]')) count('trial-register')
    if (target.closest('#trends a[href*="homeaffairs.gov.au/"]')) count('source-open')
  })
  document.addEventListener('toggle', e => {
    if (e.target.matches?.('#trends details[open][data-interacted]')) count('trend-open')
  }, true)
  document.addEventListener('click', e => {
    e.target.closest('#trends summary')?.parentElement.setAttribute('data-interacted', '')
  })
  document.addEventListener('reway-trial-finish', () => count('trial-complete'))
  document.addEventListener('reway-verified', () => {
    count(new URLSearchParams(location.search).get('from') === 'reading-trial' ? 'trial-signup' : 'signup')
  })
  document.addEventListener('reway-contact-sent', () => count('contact-sent'))
})()

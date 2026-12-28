const versions = document.querySelector('.versions')
const topics = document.querySelectorAll('[data-exam]')
// replaceState preserves the reading position and does not fire hashchange.
function setReadingPosition(id) {
  const hash = '#' + id
  if (location.hash === hash) return
  history.replaceState(history.state, '', hash)
  for (const link of document.querySelectorAll('a[data-language]')) link.hash = hash
}
function selectVersion(version) {
  for (const button of versions.children) {
    button.setAttribute('aria-pressed', String(button.dataset.version === version))
  }
  for (const item of topics) {
    item.hidden = item.dataset.exam !== 'both' && item.dataset.exam !== version
  }
}
function openTopic() {
  const item = document.getElementById(location.hash.slice(1))
  if (!item?.matches('[data-exam]')) return
  if (item.hidden) selectVersion(item.dataset.exam)
  item.open = true
  item.scrollIntoView()
}
versions.hidden = false
for (const button of versions.children) {
  button.addEventListener('click', () => {
    selectVersion(button.dataset.version)
    const current = document.getElementById(location.hash.slice(1))
    if (current?.matches('[data-exam][hidden]')) setReadingPosition(current.parentElement.id)
  })
}
for (const item of topics) {
  item.addEventListener('toggle', () => {
    if (item.hidden) return
    if (item.open) setReadingPosition(item.id)
    else if (location.hash === '#' + item.id) setReadingPosition(item.parentElement.id)
  })
}
selectVersion('academic')
openTopic()
window.addEventListener('hashchange', openTopic)

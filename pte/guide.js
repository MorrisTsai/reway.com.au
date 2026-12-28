const versions = document.querySelector('.versions')
const topics = document.querySelectorAll('[data-exam]')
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
  button.addEventListener('click', () => selectVersion(button.dataset.version))
}
selectVersion('academic')
openTopic()
window.addEventListener('hashchange', openTopic)

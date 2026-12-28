const filter = document.querySelector('#occupation-filter')
const list = document.querySelector('#occupation-list')
const counter = document.querySelector('#occupation-count')
const entries = Array.from(list.children, row => ({
  row,
  text: [row.querySelector('span').textContent,...Array.from(row.querySelectorAll('a[href*="/pr/#find/"], small'),a=>a.textContent)].join(' ').toLowerCase(),
  aliases: row.dataset.alias.split('|').map(label => ({label, key:label.toLowerCase()}))
}))
function filterOccupations() {
  const terms = filter.value.normalize('NFKC').trim().toLowerCase().split(/\s+/)
  let matches = 0
  for (const entry of entries) {
    const {row, text, aliases} = entry
    const missing = terms.filter(term => !text.includes(term))
    const match = missing.length && aliases.find(({key}) => missing.every(term => key.includes(term)))
    const show = match || missing.every(term => aliases.some(({key}) => key.includes(term)))
    row.hidden = !show
    if (match && !entry.hint) {
      entry.hint = document.createElement('small')
      row.querySelector('span').append(entry.hint)
    }
    const hint = match ? ' · '+match.label : ''
    if (entry.hint && entry.hint.textContent !== hint) entry.hint.textContent = hint
    if (!row.hidden) matches++
  }
  list.scrollTop = 0
  counter.textContent = matches + ' / ' + entries.length
}
filter.addEventListener('input', filterOccupations)
window.addEventListener('pageshow', () => {
  if (filter.value || entries.some(({row}) => row.hidden)) filterOccupations()
  else counter.textContent = entries.length + ' / ' + entries.length
})

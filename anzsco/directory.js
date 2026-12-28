const filter = document.querySelector('#occupation-filter')
const list = document.querySelector('#occupation-list')
const counter = document.querySelector('#occupation-count')
const entries = Array.from(list.children, row => ({
  row,
  text: (row.textContent+' '+(row.dataset.alias||'')).toLowerCase()
}))
function filterOccupations() {
  const terms = filter.value.trim().toLowerCase().split(/\s+/)
  let matches = 0
  for (const {row, text} of entries) {
    row.hidden = !terms.every(term => text.includes(term))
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

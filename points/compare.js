// Illustrative 2026 Schedule 6D comparison, separate from the personalised assessment.
const baseScore = document.getElementById('base-score')
const totals = document.querySelectorAll('.point-totals strong')
function refreshComparison() {
  const base = baseScore.valueAsNumber
  const valid = baseScore.validity.valid && Number.isSafeInteger(base + 15) && base >= 0 && base % 5 === 0
  baseScore.setAttribute('aria-invalid', String(!valid))
  document.getElementById('invalid-base').hidden = valid
  totals.forEach((item, i) => {
    item.textContent = valid ? String(base + [0, 5, 15][i]) : '—'
  })
}
baseScore.addEventListener('input', refreshComparison)
window.addEventListener('pageshow', refreshComparison)

// Read the published thresholds so the table and interactive result cannot drift.
{
  const box = document.querySelector('#pte-calculator')
  const inputs = [...box.querySelectorAll('input')]
  const labels = inputs.map(input => input.labels[0].textContent.trim())
  const result = box.querySelector('#pte-result')
  const en = document.documentElement.lang.startsWith('en')
  const levels = [...document.querySelectorAll('#pte-academic tbody tr')].map(row => {
    const [name,...numbers] = [...row.cells].map(cell => cell.textContent.trim())
    const points = Number(numbers.pop())
    return {name,points,minimum:numbers.map(Number)}
  })
  function refreshPte() {
    const values = inputs.map(input => input.value.trim().normalize('NFKC'))
    const errors = []
    values.forEach((v,i) => {
      const invalid = v !== '' && !/^(?:[1-8]\d|90)$/.test(v)
      inputs[i].setAttribute('aria-invalid', String(invalid))
      if (invalid) errors.push(labels[i])
    })
    result.toggleAttribute('data-invalid', !!errors.length)
    if (errors.length) {
      result.textContent = errors.join(en ? ', ' : '、') + (en ? ' — use whole scores from 10 to 90.' : '请填写 10 至 90 的整数。')
      return
    }
    if (values.includes('')) {
      result.textContent = values.every(v => !v) ? '' : en ? 'Enter all four scores.' : '请填完四项成绩。'
      return
    }
    const scores = values.map(Number)
    const next = levels.findIndex(level => level.minimum.some((min,i) => scores[i] < min))
    const current = levels[next === -1 ? levels.length - 1 : next - 1]
    const lines = [current ? current.name + (en ? ' English · ' + current.points + ' points' : ' · 英语加分 ' + current.points + ' 分')
      : en ? 'Below the Competent English thresholds.' : '尚未达到 Competent English 的四项门槛。']
    if (next !== -1) for (const level of levels.slice(next)) {
      const gaps = level.minimum.map((min,i) => min > scores[i] ? labels[i] + ' +' + (min - scores[i]) : '').filter(Boolean)
      lines.push((en ? 'To reach ' : '达到 ') + level.name + (en ? ' — ' : ' 还需 ') + gaps.join(en ? ', ' : '、'))
    }
    result.textContent = lines.join('\n')
  }
  function fillPte(values) {
    inputs.forEach((input,i) => { input.value = values[i] ?? '' })
    refreshPte()
  }
  box.addEventListener('input', refreshPte)
  box.querySelector('#pte-example').addEventListener('click', () => fillPte([70,72,85,87]))
  box.querySelector('#pte-clear').addEventListener('click', () => { fillPte([]); inputs[0].focus() })
  window.addEventListener('pageshow', refreshPte)
  refreshPte()
  box.hidden = false
}

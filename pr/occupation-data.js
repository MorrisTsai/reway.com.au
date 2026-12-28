// Both the finder and planner need the same three public snapshots. Share the
// downloads while keeping each consumer's validation and mutable rows separate.
let snapshots
export async function occupationData() {
  snapshots ??= Promise.all(['catalog','labels','search-index'].map(async name => {
    const response = await fetch(new URL(name + '.json', import.meta.url), {cache:'no-cache'})
    if (!response.ok) throw Error('Occupation data unavailable: ' + name)
    return response.text()
  }))
  return (await snapshots).map(value => JSON.parse(value))
}

// Drain small batches within one frame budget. Non-browser callers can
// consume the same generator synchronously for offline checks.
export async function runSteps(steps) {
  let start = performance.now()
  for (;;) {
    const step = steps.next()
    if (step.done) return step.value
    if (performance.now() - start >= 8) {
      await yieldForInput()
      start = performance.now()
    }
  }
}

// Let the browser handle input and paint between CPU-heavy setup steps.
export function yieldForInput() {
  return globalThis.scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve, 0))
}

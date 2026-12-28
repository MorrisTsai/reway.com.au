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

// Let the browser handle input and paint between CPU-heavy setup steps.
export function yieldForInput() {
  return globalThis.scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve, 0))
}

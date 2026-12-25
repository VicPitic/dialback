/** Passes through only the document, whatever the model wraps around it. */
export function documentOnly() {
  let started = false, ended = false, held = ''
  return (chunk: string): string => {
    if (ended) return ''
    held += chunk
    if (!started) {
      const at = held.search(/<!doctype html|<html/i)
      if (at < 0) return ''
      held = held.slice(at)
      started = true
    }
    const end = held.search(/<\/html>/i)
    if (end >= 0) { ended = true; return held.slice(0, end + 7) }
    // Hold back a tail that could be the start of </html>.
    const keep = Math.max(0, held.length - 6)
    const out = held.slice(0, keep)
    held = held.slice(keep)
    return out
  }
}

// Short-term limits against hammering, kept in memory. See quota.ts for free rebuilds.
import { isIPv6 } from 'node:net'

const DAY = 24 * 60 * 60_000

export class Limiter {
  #max: number
  #window: number
  #hits = new Map<string, number[]>()

  constructor(max: number, window = DAY) { this.#max = max; this.#window = window }

  #recent(who: string, now: number) { return (this.#hits.get(who) ?? []).filter((t) => now - t < this.#window) }

  full(who: string, now = Date.now()) { return this.#max > 0 && this.#recent(who, now).length >= this.#max }

  /** Records a use and returns a function that takes it back. */
  use(who: string, now = Date.now()): () => void {
    if (!(this.#max > 0)) return () => {}
    if (this.#hits.size > 20_000) for (const k of this.#hits.keys()) if (!this.#recent(k, now).length) this.#hits.delete(k)
    this.#hits.set(who, [...this.#recent(who, now), now])
    return () => {
      const list = this.#hits.get(who), at = list?.indexOf(now) ?? -1
      if (at >= 0) list!.splice(at, 1)
    }
  }
}

/** One IPv6 household usually holds a whole /64, so count that as one visitor. */
export function visitor(ip: string): string {
  if (!isIPv6(ip)) return ip
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)
  if (mapped) return mapped[1]
  const [head, tail] = ip.toLowerCase().split('::')
  const left = head ? head.split(':') : [], right = tail ? tail.split(':') : []
  const full = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right]
  return full.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':') + '::/64'
}

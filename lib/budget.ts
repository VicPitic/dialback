// A hard ceiling on what the hosted site may spend on the Anthropic API.
//
// Before a call, its worst possible cost is added to the ledger on disk. When it
// ends, the ledger is corrected to the real cost. If the process dies in between,
// the worst case stays on the books, so the ledger can run high but never low.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { UserError } from './page.ts'

/** US dollars per million tokens. A model must be listed here to run with a budget. */
const PRICES: Record<string, { input: number; cacheWrite: number; cacheRead: number; output: number }> = {
  'claude-sonnet-5-6': { input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 },
  'claude-opus-5-6': { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 },
}

export interface Tokens { input_tokens: number; cache_creation_input_tokens?: number | null; cache_read_input_tokens?: number | null; output_tokens: number }

export function cost(model: string, t: Tokens): number {
  const p = PRICES[model]
  if (!p) throw new Error(`No price listed for ${model}. Add it to lib/budget.ts to use it with BUDGET_USD.`)
  return (t.input_tokens * p.input + (t.cache_creation_input_tokens ?? 0) * p.cacheWrite
    + (t.cache_read_input_tokens ?? 0) * p.cacheRead + t.output_tokens * p.output) / 1e6
}

/** The most a call can cost. A token is at least one byte, so bytes are a safe bound on input. */
export const worstCase = (model: string, prompt: string, maxTokens: number) =>
  cost(model, { input_tokens: 0, cache_creation_input_tokens: Buffer.byteLength(prompt) + 1000, output_tokens: maxTokens })

export class Budget {
  limit: number
  spent = 0
  #file: string

  constructor(limit: number, dir: string) {
    if (!(limit > 0)) throw new Error('BUDGET_USD must be a number above 0.')
    this.limit = limit
    mkdirSync(dir, { recursive: true })
    this.#file = join(dir, 'spend.json')
    let saved: string | null = null
    try { saved = readFileSync(this.#file, 'utf8') } catch (e: any) { if (e.code !== 'ENOENT') throw e }
    if (saved !== null) {
      // An unreadable ledger must stop the server, not quietly start again from zero.
      this.spent = JSON.parse(saved).spent
      if (!Number.isFinite(this.spent) || this.spent < 0) throw new Error(`${this.#file} is damaged.`)
    }
    this.#save()
  }

  /** Books the worst case and returns a function that settles it, once, to the real cost. */
  reserve(worst: number): (actual: number) => void {
    if (this.spent + worst > this.limit)
      throw new UserError('The free budget for this site is used up. Backdate is open source, so you can run it with your own key.', 'budget')
    this.#add(worst)
    let open = true
    return (actual) => {
      if (!open) return
      open = false
      this.#add(Math.min(actual, worst) - worst)
    }
  }

  #add(usd: number) {
    this.spent = Math.max(0, this.spent + usd)
    this.#save()
  }

  #save() {
    writeFileSync(`${this.#file}.tmp`, JSON.stringify({ spent: Number(this.spent.toFixed(6)), limit: this.limit }))
    renameSync(`${this.#file}.tmp`, this.#file)
  }
}

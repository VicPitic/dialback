// How many free rebuilds each visitor has had, in total. Kept on disk when there is a
// DATA_DIR, so a restart does not hand out new ones. Visitors are stored as a keyed hash.
import { createHmac, randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export class Quota {
  max: number
  #db: DatabaseSync
  #secret: string

  /** A max of 0 means no limit. */
  constructor(max: number, dir?: string) {
    if (!Number.isInteger(max) || max < 0) throw new Error('FREE_REBUILDS must be a whole number.')
    this.max = max
    if (dir) mkdirSync(dir, { recursive: true })
    this.#db = new DatabaseSync(dir ? join(dir, 'quota.db') : ':memory:')
    this.#db.exec('create table if not exists used (visitor text primary key, n integer); create table if not exists secret (value text)')
    if (!this.#db.prepare('select 1 from secret').get()) this.#db.prepare('insert into secret values (?)').run(randomBytes(32).toString('hex'))
    this.#secret = String(this.#db.prepare('select value from secret').get()!.value)
  }

  #key(who: string) { return createHmac('sha256', this.#secret).update(who).digest('hex') }

  empty(who: string) {
    return this.max > 0 && Number(this.#db.prepare('select n from used where visitor = ?').get(this.#key(who))?.n ?? 0) >= this.max
  }

  /** Counts one rebuild and returns a function that takes it back, once. */
  use(who: string): () => void {
    if (!this.max) return () => {}
    const key = this.#key(who)
    this.#db.prepare('insert into used values (?, 1) on conflict do update set n = n + 1').run(key)
    let open = true
    return () => {
      if (open) this.#db.prepare('update used set n = n - 1 where visitor = ?').run(key)
      open = false
    }
  }
}

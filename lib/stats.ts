// First-party analytics: a SQLite file next to the budget ledger and a page at /stats.
// No cookies, no addresses that were entered, no IP addresses. A visitor is a hash that
// uses a new random salt each day, so nobody can be followed from one day to the next.
import { createHash, randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { FIRST, LAST } from '../public/years.js'

export interface Event { name: string; year?: number; style?: string; seconds?: number; reason?: string; referrer?: string }

const today = () => new Date().toISOString().slice(0, 10)

export class Stats {
  #db: DatabaseSync

  constructor(dir: string) {
    mkdirSync(dir, { recursive: true })
    this.#db = new DatabaseSync(join(dir, 'stats.db'))
    this.#db.exec(`
      create table if not exists events (day text, at integer, name text, visitor text, year integer, style text, seconds integer, reason text, referrer text);
      create index if not exists by_name on events (name, day);
      create table if not exists salt (day text primary key, value text);`)
  }

  #salt(day: string): string {
    const row = this.#db.prepare('select value from salt where day = ?').get(day)
    if (row) return String(row.value)
    const value = randomBytes(16).toString('hex')
    this.#db.exec('delete from salt')
    this.#db.prepare('insert into salt values (?, ?)').run(day, value)
    return value
  }

  record(who: string, e: Event) {
    const day = today()
    const visitor = createHash('sha256').update(this.#salt(day) + who).digest('hex').slice(0, 16)
    this.#db.prepare('insert into events values (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(day, Date.now(), e.name, visitor, e.year ?? null, e.style ?? null, e.seconds ?? null, e.reason ?? null, e.referrer ?? null)
  }

  #rows(sql: string, ...args: string[]) { return this.#db.prepare(sql).all(...args) as Record<string, any>[] }

  report(days = 30) {
    const list = Array.from({ length: days }, (_, i) => new Date(Date.now() - (days - 1 - i) * 864e5).toISOString().slice(0, 10))
    const from = list[0]
    const daily = new Map(this.#rows(`select day, count(distinct case when name = 'view' then visitor end) visitors, sum(name = 'view') views, sum(name = 'done') done
      from events where day >= ? group by day`, from).map((r) => [r.day, r]))
    const years = new Map(this.#rows(`select year, count(*) n from events where name = 'done' and day >= ? group by year`, from).map((r) => [r.year, r.n]))
    const count = Object.fromEntries(this.#rows('select name, count(*) n from events where day >= ? group by name', from).map((r) => [r.name, r.n]))
    const top = (column: string, name: string) =>
      this.#rows(`select ${column} label, count(*) n from events where name = ? and day >= ? and ${column} is not null group by 1 order by n desc limit 10`, name, from)
    const own = this.#rows(`select count(*) n from events where name = 'done' and reason = 'own key' and day >= ?`, from)[0].n as number
    return {
      own,
      count: count as Record<string, number>,
      seconds: this.#rows(`select round(avg(seconds)) s from events where name = 'done' and day >= ?`, from)[0].s as number | null,
      days: list.map((day) => ({ day, visitors: 0, views: 0, done: 0, ...daily.get(day) })),
      years: Array.from({ length: LAST - FIRST + 1 }, (_, i) => ({ year: FIRST + i, n: years.get(FIRST + i) ?? 0 })),
      styles: top(`year || ' ' || style`, 'done'), referrers: top('referrer', 'view'), problems: top('reason', 'failed'), turnedAway: top('reason', 'turned away'),
    }
  }
}

const esc = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const num = (n: number) => n.toLocaleString('en-US')

function bars(title: string, data: { label: string; tick: string; n: number }[]) {
  const max = Math.max(1, ...data.map((d) => d.n))
  return `<section><h2>${title}</h2><div class="plot"><span class="max">${num(max)}</span><ol class="bars">${data.map((d) =>
    `<li tabindex="0" aria-label="${esc(d.label)}: ${num(d.n)}"><i style="height:${(d.n / max) * 100}%"></i><span class="tip"><b>${num(d.n)}</b> ${esc(d.label)}</span><small>${esc(d.tick)}</small></li>`).join('')}</ol></div></section>`
}
const table = (title: string, rows: Record<string, any>[]) =>
  `<section><h2>${title}</h2>${rows.length ? `<table>${rows.map((r) => `<tr><td>${esc(r.label)}</td><td>${num(r.n)}</td></tr>`).join('')}</table>` : '<p>Nothing yet.</p>'}</section>`

export function statsPage(r: ReturnType<Stats['report']>, budget: { spent: number; limit: number } | null): string {
  const short = (day: string) => new Date(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
  const of = (k: string) => r.count[k] ?? 0
  const tiles: [string, string, string][] = [
    ['Visits', num(of('view')), `${num(r.days.at(-1)!.visitors)} today`],
    ['Pages rebuilt', num(of('done')), r.seconds ? `${r.seconds}s on average, ${num(r.own)} with own key` : ''],
    ['Code taken', num(of('download') + of('copy')), `${num(of('download'))} downloads, ${num(of('copy'))} copies`],
    ['Did not finish', num(of('failed') + of('stopped')), `${num(of('failed'))} failed, ${num(of('stopped'))} stopped`],
  ]
  if (budget) tiles.push(['Spent', `$${budget.spent.toFixed(2)}`, `of $${budget.limit}`])
  return `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Dialback stats</title><style>
*{box-sizing:border-box;margin:0}body{max-width:1080px;margin:auto;padding:32px 24px 64px;background:#f3f3f1;color:#141414;font:15px/1.4 "Helvetica Neue",Arial,sans-serif}
h1{font-size:22px}h1+p{color:#62625e}h2{font-size:15px;margin-bottom:12px}section{margin-top:40px;min-width:0}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:24px;margin-top:28px;padding:0}.tiles div{border-top:1px solid #141414;padding-top:10px}
dt{color:#62625e}dd{margin:0;color:#62625e;font-size:13px}dd b{display:block;font-size:34px;line-height:1.2;color:#141414}
.plot{position:relative;padding-top:18px}.max{position:absolute;top:0;left:0;color:#62625e;font-size:12px}
.bars{display:flex;gap:2px;height:160px;padding:0;margin-bottom:24px;list-style:none;border-top:1px solid #d3d3ce;border-bottom:1px solid #8b8b85}
.bars li{position:relative;flex:1;min-width:0;display:flex;align-items:flex-end;justify-content:center}.bars i{width:100%;max-width:24px;background:#141414;border-radius:4px 4px 0 0}
.bars li:is(:hover,:focus-visible) i{background:#ff3b1f}.bars li:focus{outline:none}.bars small{position:absolute;top:calc(100% + 5px);white-space:nowrap;font-size:12px;color:#62625e}
.tip{position:absolute;bottom:calc(100% + 6px);z-index:1;padding:6px 10px;border-radius:4px;background:#141414;color:#fff;font-size:13px;white-space:nowrap;visibility:hidden}
.bars li:is(:hover,:focus-visible) .tip{visibility:visible}.bars li:nth-child(-n+4) .tip{left:0}.bars li:nth-last-child(-n+4) .tip{right:0}
.tables{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:0 32px}table{width:100%;border-collapse:collapse}td{padding:7px 0;border-top:1px solid #d3d3ce}td:last-child{text-align:right;font-variant-numeric:tabular-nums}
details{margin-top:40px}summary{cursor:pointer;font-weight:700}details table{margin-top:12px}th{text-align:right;font-weight:400;color:#62625e}th:first-child{text-align:left}details td:not(:first-child){text-align:right;font-variant-numeric:tabular-nums}
@media(max-width:700px){.bars li:not(:nth-child(5n+1)) small{display:none}}
</style><h1>Dialback</h1><p>Last ${r.days.length} days, UTC</p>
<dl class="tiles">${tiles.map(([k, v, sub]) => `<div><dt>${k}</dt><dd><b>${v}</b>${sub}</dd></div>`).join('')}</dl>
${bars('Visitors per day', r.days.map((d, i) => ({ label: `visitors, ${short(d.day)}`, tick: i % 5 ? '' : short(d.day), n: d.visitors })))}
${bars('Pages rebuilt per day', r.days.map((d, i) => ({ label: `rebuilt, ${short(d.day)}`, tick: i % 5 ? '' : short(d.day), n: d.done })))}
${bars('Years people pick', r.years.map((y) => ({ label: `in ${y.year}`, tick: y.year % 5 ? '' : String(y.year), n: y.n })))}
<div class="tables">${table('Where visits come from', r.referrers)}${table('Styles', r.styles)}${table('Why rebuilds failed', r.problems)}${table('Turned away', r.turnedAway)}</div>
<details><summary>Daily numbers</summary><table><tr><th>Day<th>Visits<th>Visitors<th>Rebuilt</tr>${r.days.toReversed().map((d) =>
    `<tr><td>${short(d.day)}</td><td>${num(d.views)}</td><td>${num(d.visitors)}</td><td>${num(d.done)}</td></tr>`).join('')}</table></details></html>`
}

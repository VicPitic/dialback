// Reduces a page's HTML to an outline of what it says and shows.
import * as cheerio from 'cheerio'

export type Outline = ReturnType<typeof outline>

const clean = (s: string | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()
const MAX_OUTLINE = 12_000
const MAX_IMAGES = 24
const MAX_CSS = 1_000_000

export function outline(html: string, base: string) {
  const $ = cheerio.load(html)
  const abs = (href: string | undefined) => {
    if (!href) return ''
    try {
      const u = new URL(href, base)
      return /^(https?|mailto|tel):$/.test(u.protocol) ? u.href : ''
    } catch { return '' }
  }
  const short = (url: string) => (url.length <= 600 ? url : '')
  const meta = (name: string) => clean($(`meta[name="${name}"],meta[property="${name}"]`).first().attr('content'))
  // Everything that ends up in the prompt has a size limit: a page could otherwise run up the bill.
  const title = (clean($('title').first().text()) || meta('og:title') || new URL(base).hostname).slice(0, 200)

  // A small inline SVG in the header is nearly always the logo; pass it through intact.
  const svg = $('header svg, nav svg, a[href="/"] svg').filter((_, el) => {
    const vb = ($(el).attr('viewBox') ?? '').split(/[\s,]+/).map(Number)
    return $.html(el).length < 5000 && $(el).find('path,text,polygon,circle').length > 0 && (vb[2] / vb[3] > 1.6 || $(el).closest('a[href="/"]').length > 0)
  }).first()
  const logo = svg.length ? $.html(svg).replace(/\s(class|style|data-[\w-]+)="[^"]*"/g, '').replace(/var\([^()]*\)/g, 'currentColor') : ''

  $('script,style,noscript,template,iframe,svg,dialog,[hidden],[aria-hidden="true"]:not(:has(img))').remove()
  const seen = new Set<string>()
  const lines: string[] = []
  let images = 0
  const add = (line: string, key = line) => {
    if (seen.has(key)) return
    seen.add(key)
    lines.push(line)
  }
  const image = (el: any) => {
    const $el = $(el)
    const set = ($el.attr('srcset') ?? $el.attr('data-srcset') ?? '').split(/,\s+/).map((s) => s.trim().split(/\s+/)[0]).filter(Boolean)
    const plain = $el.attr('data-src') ?? $el.attr('src') ?? ''
    const src = abs(plain && !plain.startsWith('data:') ? plain : set.at(-1))
    if (!src || src.length > 600 || images >= MAX_IMAGES || seen.has(src)) return
    const [w, h] = [Number($el.attr('width')), Number($el.attr('height'))]
    if ((w && w < 24) || (h && h < 16)) return
    images++
    add(`[image "${clean($el.attr('alt')).slice(0, 120)}"${w && h ? ` ${w}x${h}` : ''} ${src}]`, src)
  }
  // A sentence with links in it stays one line.
  const sentence = ($el: cheerio.Cheerio<any>) => {
    const $copy = $el.clone()
    $copy.find('a').each((_, a) => { const t = clean($(a).text()); $(a).replaceWith(t ? ` [${t}](${abs($(a).attr('href'))}) ` : ' ') })
    return clean($copy.text()).replace(/\) ([.,;:!?])/g, ')$1')
  }
  const label = ($el: cheerio.Cheerio<any>) => clean($el.text()) || clean($el.attr('aria-label'))

  // Depth-first walk: text is emitted by the smallest element that owns it.
  const INLINE = new Set(['a', 'abbr', 'b', 'br', 'code', 'em', 'i', 'mark', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'wbr'])
  const inlineOnly = (el: any): boolean => (el.children ?? []).every((c: any) =>
    c.type !== 'tag' || (INLINE.has(c.name) && inlineOnly(c)))
  const walk = (el: any) => {
    for (const c of el.children ?? []) {
      if (c.type === 'text') { const t = clean(c.data); if (t.length > 1) add(t); continue }
      if (c.type !== 'tag') continue
      const $c = $(c), tag = c.name as string
      if (tag === 'img') { image(c); continue }
      if (tag === 'nav') {
        // Mega menus would drown the page itself; the first links are the ones that matter.
        lines.push('<nav>')
        $c.find('img').slice(0, 1).each((_, i) => image(i))
        $c.find('a').filter((_, a) => clean($(a).text()).length > 1 && clean($(a).text()).length < 32).slice(0, 12)
          .each((_, a) => add(`[link "${clean($(a).text())}" ${abs($(a).attr('href'))}]`))
        continue
      }
      if (tag === 'header' || tag === 'footer' || tag === 'section') lines.push(`<${tag}>`)
      if (/^h[1-6]$/.test(tag)) { $c.find('img').each((_, i) => image(i)); const t = label($c); if (t) add(`${'#'.repeat(Number(tag[1]))} ${t}`) }
      else if (tag === 'button') { const t = label($c); if (t && t.length < 80) add(`[button "${t}"]`) }
      else if (tag === 'input' || tag === 'textarea') { const p = $c.attr('placeholder'); if (p) add(`[input "${clean(p)}"]`) }
      else if (tag === 'a' && inlineOnly(c)) { const t = label($c); if (t) add(`[link "${t.slice(0, 160)}" ${abs($c.attr('href'))}]`) }
      else if (['p', 'li', 'blockquote', 'dt', 'dd', 'td', 'th', 'figcaption', 'span', 'div'].includes(tag) && c.children.length && inlineOnly(c) && ($c.children('a').length === 0 || clean($c.clone().children('a').remove().end().text()).length > 12)) {
        const t = sentence($c); if (t.length > 1) add(`${tag === 'li' ? '- ' : tag === 'blockquote' ? '> ' : ''}${t}`)
      } else walk(c)
    }
  }
  walk($('body')[0] ?? { children: [] })

  const body = lines.filter((l, i) => !(/^<\w+>$/.test(l) && /^<\w+>$/.test(lines[i + 1] ?? '<x>')))
  const words = body.filter((l) => !l.startsWith('<') && !l.startsWith('[image')).join(' ').length
  return {
    title, words, logo,
    description: (meta('description') || meta('og:description')).slice(0, 500),
    theme: meta('theme-color').slice(0, 40), social: short(abs(meta('og:image'))),
    body: body.join('\n').slice(0, MAX_OUTLINE),
    css: cheerio.load(html)('style').text().slice(0, MAX_CSS),
    sheets: cheerio.load(html)('link[rel="stylesheet"]').map((_, l) => abs($(l).attr('href'))).get().filter(short).slice(0, 4),
  }
}

/** The saturated colours a stylesheet leans on, most used first. */
export function brandColors(css: string): string[] {
  const count = new Map<string, number>()
  for (const [, h] of css.matchAll(/#([\da-f]{6}|[\da-f]{3})\b/gi)) {
    const hex = (h.length === 3 ? [...h].map((c) => c + c).join('') : h).toLowerCase()
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
    if (Math.max(r, g, b) - Math.min(r, g, b) < 60) continue
    count.set(`#${hex}`, (count.get(`#${hex}`) ?? 0) + 1)
  }
  return [...count].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c]) => c)
}

// Tags that belong to one deployment, not to the project: its address and its analytics.
// Nothing is added unless these variables are set.
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

export function head(env: Record<string, string | undefined>): string {
  const tags: string[] = []
  if (env.SITE_URL) {
    const site = esc(env.SITE_URL.replace(/\/+$/, ''))
    tags.push(
      `<link rel="canonical" href="${site}/">`,
      `<meta property="og:url" content="${site}/">`,
      `<meta property="og:image" content="${site}/og.png">`,
      '<meta name="twitter:card" content="summary_large_image">',
    )
  }
  if (env.LITEANALYTICS_HOST)
    tags.push(`<script defer data-host="${esc(env.LITEANALYTICS_HOST)}" src="https://liteanalytics.com/lite.js"></script>`)
  return tags.map((t) => t + '\n').join('')
}

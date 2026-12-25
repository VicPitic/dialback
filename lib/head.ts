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
    // Pinned, because visitors can type an API key into this page. If Lite Analytics changes the
    // file, browsers skip it until the new version has been read and the hash updated:
    // curl -s https://liteanalytics.com/lite.js | openssl dgst -sha384 -binary | base64
    tags.push(`<script defer data-host="${esc(env.LITEANALYTICS_HOST)}" src="https://liteanalytics.com/lite.js" integrity="sha384-FeXtSIKzrcetq21FZ1ujbZu95ei4zPJGdSGnV6c5KjOIrUWSMX4YRGtLGYtl0xtZ" crossorigin="anonymous"></script>`)
  if (Number(env.FREE_REBUILDS)) tags.push('<meta name="limited" content="yes">')
  return tags.map((t) => t + '\n').join('')
}

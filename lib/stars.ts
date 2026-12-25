// The repository's star count, asked for once an hour here so that visitors' browsers never contact GitHub.
const REPO = 'https://api.github.com/repos/VicPitic/dialback'
let stars = 0, asked = -Infinity, asking: Promise<void> | null = null

async function ask() {
  try {
    const res = await fetch(REPO, { signal: AbortSignal.timeout(4000), headers: { accept: 'application/vnd.github+json', 'user-agent': 'dialback' } })
    const count = res.ok ? (await res.json()).stargazers_count : null
    if (Number.isInteger(count)) stars = count
  } catch { /* keep the last count */ }
}

export async function starCount() {
  if (Date.now() - asked > 60 * 60_000) {
    asked = Date.now()
    asking = ask().finally(() => { asking = null })
  }
  await asking
  return stars
}

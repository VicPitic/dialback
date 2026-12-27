// Streams text from Claude. Uses the API when there is a key, otherwise the
// signed-in Claude Code CLI on this machine, which is handy for local use.
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { createInterface } from 'node:readline'
import Anthropic from '@anthropic-ai/sdk'
import { Budget, cost, worstCase } from './budget.ts'
import { UserError } from './page.ts'

const MODEL = process.env.MODEL || 'claude-opus-5-6'
const EFFORT = (process.env.EFFORT || 'low') as 'low' | 'medium' | 'high'
const hasKey = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN)

// Pages run to about 8,000 tokens; this leaves room without letting one run away.
const MAX_TOKENS = 24_000

function openBudget() {
  if (!process.env.BUDGET_USD) return null
  if (!hasKey) throw new Error('BUDGET_USD needs ANTHROPIC_API_KEY.')
  if (!process.env.DATA_DIR) throw new Error('BUDGET_USD needs DATA_DIR, a folder that survives restarts.')
  worstCase(MODEL, '', 0) // fails now if the model has no listed price
  return new Budget(Number(process.env.BUDGET_USD), process.env.DATA_DIR)
}
export const budget = openBudget()

export const backend = hasKey ? `Anthropic API, ${MODEL}` : `Claude Code CLI, ${MODEL}`

/** With a visitor's own key the call is billed to them and never touches the budget.
 *  onBilled is called once the model has started, which is when the call starts to cost money. */
export const generate = (system: string, user: string, signal: AbortSignal, ownKey?: string, onBilled = () => {}) =>
  ownKey || hasKey ? viaApi(system, user, signal, ownKey, onBilled) : viaCli(system, user, signal)

function checkStop(reason: string | null | undefined) {
  if (reason === 'refusal') throw new UserError('The model declined to rebuild this page. Try another address.')
  if (reason === 'max_tokens') throw new UserError('This one ran too long and was cut off. Regenerate to try again.')
}

async function* viaApi(system: string, user: string, signal: AbortSignal, ownKey: string | undefined, onBilled: () => void): AsyncGenerator<string> {
  const settle = ownKey ? undefined : budget?.reserve(worstCase(MODEL, system + user, MAX_TOKENS))
  const started = Date.now()
  let input: Anthropic.Usage | null = null
  // Set to the real cost as soon as it is known.
  let spent: number | null = null
  try {
    const stream = new Anthropic(ownKey ? { apiKey: ownKey, authToken: null } : {}).messages.stream({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      output_config: { effort: EFFORT },
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: user }],
    }, { signal })
    for await (const e of stream) {
      if (e.type === 'message_start') { input = e.message.usage; onBilled() }
      if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') yield e.delta.text
    }
    const { usage, stop_reason } = await stream.finalMessage()
    if (settle) spent = cost(MODEL, usage)
    checkStop(stop_reason)
  } catch (e) {
    // Turned away before anything was generated, so nothing was billed.
    if (e instanceof Anthropic.APIError && e.status && !input) spent = 0
    if (ownKey && e instanceof Anthropic.APIError && e.status && e.status < 500) {
      // Never pass this error on to the log: it belongs to someone else's account.
      if (e.status === 401 || e.status === 403) throw new UserError('Anthropic did not accept that API key. Check it and try again.', 'key')
      if (e.status === 402 || /credit balance/i.test(e.message)) throw new UserError('That API key has no credit left. Add some in the Claude Console, or use another key.', 'key')
      if (e.status === 429) throw new UserError('Your API key has reached its rate limit. Wait a minute and try again.')
      throw new UserError(`Anthropic turned the request down (${e.status}). Check that your key can use ${MODEL}.`, 'key')
    }
    if (e instanceof Anthropic.AuthenticationError) throw new UserError('The Anthropic API key was rejected. Check ANTHROPIC_API_KEY.')
    if (e instanceof Anthropic.RateLimitError) throw new UserError('Too many requests right now. Wait a minute and regenerate.')
    throw e
  } finally {
    if (settle) {
      // Stopped midway: the final count never arrives, so assume far faster writing than the model manages.
      if (spent === null && input)
        spent = cost(MODEL, { ...input, output_tokens: Math.min(MAX_TOKENS, Math.ceil((Date.now() - started) / 1000) * 400) })
      settle(spent ?? Infinity)
    }
  }
}

async function* viaCli(system: string, user: string, signal: AbortSignal): AsyncGenerator<string> {
  // The prompt holds scraped text, so the CLI runs with no tools, settings or MCP servers.
  const child = spawn('claude', [
    '-p', '--model', MODEL, '--effort', EFFORT, '--tools', '', '--setting-sources', '', '--strict-mcp-config',
    '--disable-slash-commands', '--no-session-persistence', '--system-prompt', system,
    '--output-format', 'stream-json', '--include-partial-messages', '--verbose',
  ], { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'pipe'] })
  const kill = () => child.kill('SIGTERM')
  signal.addEventListener('abort', kill, { once: true })
  const failed = new Promise<never>((_, reject) => child.once('error', () =>
    reject(new UserError('No model available. Set ANTHROPIC_API_KEY, or install and sign in to Claude Code.'))))
  failed.catch(() => {})
  let stderr = ''
  child.stderr.on('data', (d) => { stderr = (stderr + d).slice(-2000) })
  child.stdin.on('error', () => {})
  child.stdin.end(user)
  try {
    const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]()
    let finished = false
    while (true) {
      const { value, done } = await Promise.race([lines.next(), failed])
      if (done) break
      let m: any
      try { m = JSON.parse(value) } catch { continue }
      if (m.type === 'stream_event') {
        const e = m.event
        if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') yield e.delta.text
        if (e.type === 'message_delta') checkStop(e.delta.stop_reason)
      } else if (m.type === 'result') {
        if (m.is_error) throw new UserError(`Claude Code stopped: ${String(m.result ?? m.subtype).slice(0, 200)}`)
        finished = true
      }
    }
    if (!finished && !signal.aborted) throw new Error(`claude exited early: ${stderr}`)
  } finally {
    signal.removeEventListener('abort', kill)
    kill()
  }
}

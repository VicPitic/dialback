# Dialback

Your landing page, rebuilt the way another year would have built it.

Enter an address and pick a year from 1995 to 2025. Dialback reads the page and writes it again as one HTML file, using the layouts, type and details of that year. Regenerate moves on to another style from the same year. Copy or download the source of any version and do what you like with it.

**Try it: [dialback.up.railway.app](https://dialback.up.railway.app)**. You get two free rebuilds, then you can go on with your own Anthropic API key.

![vic.ceo rebuilt in 1996, 2003, 2009 and 2013](docs/examples.png)

## Run it

You need Node 22.18 or newer.

```bash
git clone https://github.com/VicPitic/dialback.git
cd dialback
npm install
npm start        # http://localhost:4195
```

With `ANTHROPIC_API_KEY` set (in the shell, or in `.env`, see [.env.example](.env.example)) it uses the Anthropic API. Without a key it uses the [Claude Code](https://code.claude.com/docs) CLI signed in on your machine.

| Variable | Default | |
|---|---|---|
| `MODEL` | `claude-opus-5-6` | The hosted site uses `claude-sonnet-5-6`: about 30 seconds and 5 to 6 cents a page |
| `EFFORT` | `low` | `medium` thinks for longer before writing |
| `PORT`, `HOST` | `4195`, `127.0.0.1` | |
| `CHROME_PATH` | Chrome, if installed | Reads pages that only appear after JavaScript runs |

## Change what a year means

[`public/years.js`](public/years.js) is the archive: a one-line note and four styles for each year. A style is a short brief that names structure, type, colour and furniture. If you were there and a year is wrong, or it is missing the style you remember, please send a pull request.

The rest is small:

- `public/looks.css` draws each year's numeral and stage.
- `lib/page.ts` fetches the page and `lib/outline.ts` reduces it to text, links, images, logo and colours.
- `lib/prompt.ts` holds the design rules and `lib/model.ts` streams from Claude.
- The result is written into a sandboxed frame as it arrives. Finished versions stay in the browser's local storage.

`npm test` runs the tests and `npm run check` checks the types. There is no build step.

## Host it

Every rebuild costs money, so set limits before you share a link. They are all off by default.

| Variable | |
|---|---|
| `BUDGET_USD` | The most this copy may ever spend on the API. Once it is reached, rebuilds stop |
| `DATA_DIR` | A folder that survives restarts. Holds the spending ledger, the free rebuild counts and the stats |
| `FREE_REBUILDS` | Rebuilds per visitor, in total. After that they can use their own API key, which is billed to them and does not count towards the budget |
| `MAX_RUNNING` | Rebuilds at the same time. With `FREE_REBUILDS` set, each visitor can have two of them |
| `CLIENT_IP_HEADER` | The header in which your proxy puts the visitor's IP, such as `x-real-ip`. Without it, everyone behind a proxy counts as one visitor. Only name a header that the proxy overwrites |
| `STATS_PASSWORD` | Turns on `/stats` (user `admin`) |
| `SITE_URL` | Public address, for link previews |
| `LITEANALYTICS_HOST` | Adds the [Lite Analytics](https://liteanalytics.com) script |

There is a `Dockerfile`. Run one instance only, because the ledger is a file. The budget books the worst possible cost before each call and corrects it afterwards, so it can stop a little early but not late. A spending limit in the Claude Console is a good second lock.

The image leaves Chrome out on purpose. Fetches made by the server are kept away from private networks, but a browser would make its own.

**Privacy.** With `DATA_DIR` set, the server counts visits, rebuilds and downloads by year and style. With `FREE_REBUILDS` set, it also keeps a keyed hash of each visitor's IP address, to count their free rebuilds. It sets no cookies and does not store IP addresses themselves, API keys, or the addresses people enter. With `LITEANALYTICS_HOST` set, Lite Analytics also counts visits; the address a visitor enters is cut off before anything is sent to it. A visitor's API key stays in their browser tab, passes through the server with each rebuild, and is not logged. The text of the page being rebuilt is sent to Anthropic.

## Licence

[MIT](LICENSE). What you generate is based on someone's landing page, so use your own, or ask.

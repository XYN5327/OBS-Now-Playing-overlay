# Songify Now Playing — OBS Widget

A "Now Playing" overlay for OBS that reads live track data from
[Songify](https://songify.rocks/)'s local web server and displays the current
Spotify track (cover art, title, artist, progress) as a browser-source
overlay. It also pops up a small card whenever a viewer requests a song.

---

## Files

| File | Purpose |
|---|---|
| `server.js` | Small Node.js server. Serves the widget page and proxies Songify's local API on the same origin (avoids CORS/`file://` issues). |
| `songify-now-playing.html` | The widget itself. |
| `package.json` | Optional — lets you run `npm start`. No external dependencies. |

---

## Setup

1. Requires **Node.js 18+** (uses the built-in `fetch`). Check with:
   ```
   node -v
   ```
2. Put all three files in the same folder.
3. In Songify: **Settings → Web Server** → turn it on, note the port (default in this project is `22345`).
4. Start the server:
   ```
   node server.js
   ```
   You should see:
   ```
   Widget page:        http://localhost:5500/
   Proxying data from:  http://localhost:22345/
   ```
5. In OBS: **Add Source → Browser Source**
   - URL: `http://localhost:5500/` (plus any options below)
   - Leave **"Local file" unchecked** — the widget needs to be served over `http://`, not opened directly as a file, or Songify data requests will be blocked.
   - Width/height: match your canvas resolution for crisp text (e.g. `2560×1440` for a 2K canvas).
   - Enable transparent background.

If your Songify port isn't `22345`, either edit `SONGIFY_URL` near the top of `server.js`, or run:
```
SONGIFY_URL=http://localhost:YOURPORT/ node server.js
```

---

## Configuration (URL parameters)

All options are set by adding `?param=value` to the Browser Source URL in OBS.
Combine multiple with `&` — only use `?` once, right after the path:

```
http://localhost:5500/?style=large&scale=1.6&accent=static&accent_color=ffffff
```

### `style` — visual layout

| Value | Description |
|---|---|
| `glass` *(default)* | Compact glass bar: small cover thumbnail, title/artist, thin progress line. |
| `large` | Bigger tilted album art overlapping the card, bold title, elapsed/remaining time, progress line. |
| `vibrant` | Colorful card with accent-tinted title, animated waveform, elapsed/remaining time, full-width progress bar. |
| `player` | glass mixed with vibrant|


Example: `?style=vibrant`

### `scale` — widget size

A multiplier applied to every dimension (fonts, padding, cover size, etc).
Useful because OBS stretches a small Browser Source up to fill a big canvas,
which blurs it — instead, set the Browser Source's width/height to your full
canvas resolution and use `scale` to size the widget correctly within it.

- Default: `1.4` (roughly right for a 2560×1440 / 2K canvas)
- `1` ≈ sized for 1080p
- `2`–`3` ≈ sized for 4K

Example: `?scale=1.8`

Also settable without a URL param by editing `scale` saved in the browser's
local storage, but the URL param is simpler and always wins if present.

### `accent` — dynamic vs. static color

Controls whether the accent color (progress bar, title highlights,
equalizer/waveform) is sampled live from each song's album cover, or fixed.

| Value | Behavior |
|---|---|
| `dynamic` *(default)* | Samples a color from each new song's cover art automatically. |
| `static` | Always uses the fixed accent color — never changes per song. |

Example: `?accent=static`

To change the *default* permanently, edit this line near the top of the
`<script>` block in `songify-now-playing.html`:
```js
const DYNAMIC_ACCENT_ENABLED_DEFAULT = true; // set to false to default to static
```

### `accent_color` — set the static/fallback color

Sets the accent color directly.

- If `accent=static`, this is the color used permanently.
- If `accent=dynamic` (or left as default), this is just the starting color
  shown before the first cover loads — after that, the sampled color takes over.

**Important:** a literal `#` in a URL starts the "fragment" and never reaches
the page, so either:
- Leave off the `#` — `accent_color=ffffff` (the widget adds `#` automatically), or
- URL-encode it — `accent_color=%23ffffff`

Examples:
```
?accent=static&accent_color=ffffff
?accent=dynamic&accent_color=%23ffffff
```

### Background color change in OBS properties Custom CSS add this

- r is red g is green b is blue and a is alpha(opacity)
```
:root{
    --bg-glass: rgba(18, 18, 25, 1);
  }
```


To change the CSS default permanently (used when no `accent_color` param is
given), edit `--accent` in the `:root { ... }` block at the top of the file.

### `server` — override the data source

Points the widget at a different endpoint than the Node proxy's default
(`/api/now-playing`). Rarely needed unless you're not using `server.js`.

Example: `?server=http://localhost:22345/`

---

## Behavior notes

- **Hides after 5 seconds** of no song / paused playback, instead of
  disappearing instantly — avoids flicker on brief pauses. Reappears
  immediately once playback resumes.
- **Marquee scroll**: if a title or artist is too long to fit, it slides left
  to reveal the rest, pauses, and slides back — speed scales with how much
  text overflows.
- **Universal font stack** (Noto Sans + JP/KR/SC) so non-Latin titles
  (Japanese, Korean, Chinese, Thai, etc.) render correctly instead of showing
  missing-glyph boxes.
- **Song request popup**: shows a small card (cover, requester name, title,
  artist) for 3–5 seconds whenever a new song request appears in Songify's
  queue. Requests made by `Spotify` (auto-queued tracks, not real chat
  requests) are ignored. Each request only pops up once — already-seen
  requests are remembered across reloads (stored in the browser's local
  storage), and the currently-playing track is excluded so it doesn't
  re-trigger a popup for itself.

---

## Troubleshooting
- **Blank page in OBS**: make sure you're using the URL (`http://localhost:5500/`)
  and **not** the "Local file" checkbox — `file://` pages are commonly blocked
  from reaching `localhost` by the browser's network security policy.
- **Red debug box appears**: it shows the exact error (can't reach server,
  bad JSON, wrong URL) — read it for the specific cause rather than guessing.
- **Stale widget after editing files**: OBS's browser source can cache
  aggressively. Right-click the source in OBS → **"Refresh cache of current
  page"** instead of just reopening Properties.
- **Cover art not showing**: confirm Songify's web server is actually running
  and reachable at the port configured in `server.js`.
- **Check Request**: use &reset_requests=1 to check the lastest request
  
---
# You can custom or change anything you want as long as you not selling these stuff because this is just a simple vibe coded project must be a free :)

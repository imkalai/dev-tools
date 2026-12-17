# Metrics Hub: Obsidian UI handover

**Audience:** GitHub Copilot (agent mode, Claude Opus 5.5) and the developer driving it.
**Goal:** restyle and extend the existing Metrics Hub app (local path `Develop/metrics-hub`, served at `127.0.0.1:8000/metrics-hub`) so it looks and behaves like the **Obsidian** prototype.
**Source of truth for the look:** `obsidian.html` and `data.js` in `Metrics Hub Obsidian source.zip` (imkalai/dev-tools). When this document and the prototype disagree, the prototype wins.
**Scope:** this is a UI change. The data model (business metric, then definitions in code) stays as described in `HANDOVER.md` of imkalai/metrics-hub. This document replaces §5 "UI specification" of that handover.

---

## 0. Ground rules

1. **Port the design, not the sample data.** Every number on screen must come from the app's own API or metastore. `data.js` shows the shapes the UI needs, not values to hard-code.
2. **Keep the app's stack.** Rebuild the Obsidian components in whatever the app already uses (server-rendered HTML, a single generated HTML file, a JS framework). Don't add a framework just for this.
3. **One screen at a time.** Finish each step in §8 and pass its checks before you start the next one.
4. **Branding:** the "MH" mark is a neutral placeholder. Do not add the bank's logo, name or trademark styling from public sources; the team applies approved brand assets internally.
5. **Escape everything** that comes from data before it goes into HTML (metric names, code, file paths, user input in search and the assistant).
6. **Label illustrative values** (example conflict, sample values) as "Illustrative example · sample values" until real values flow.
7. **Accessibility:** every interactive element is a real `button`, `a`, `select` or `input`, or has `role`, `tabindex` and an Enter handler. Honour `prefers-reduced-motion`. Text contrast at least 4.5:1.

---

## 1. Design tokens

Copy these exactly. Light is the default; dark is applied with `data-theme="dark"` on `<html>` and stored in `localStorage["mh-theme"]` (same key the app already uses).

```css
:root{color-scheme:light;
 --bg:#f2f3f1; --card:#fff; --card2:#f7f8f6;
 --ink:#0a0c0b; --mute:#4f5651; --dim:#848b86;
 --line:#e2e5e1; --line2:#d0d5d0;
 --em:#0b6b4f; --em2:#12996a; --glow:#2ee59d; --ems:#e6f3ec;
 --amb:#9a6200; --ambs:#fbf1de; --red:#b3261e; --reds:#fbeae8;
 --sh:0 1px 2px rgba(10,12,11,.05),0 24px 48px -28px rgba(10,12,11,.28);
 --band:#050706}
:root[data-theme=dark]{color-scheme:dark;
 --bg:#000; --card:#0a0b0a; --card2:#101210;
 --ink:#f1f3f1; --mute:#b0b7b2; --dim:#7a817c;
 --line:#1b1e1c; --line2:#2a2e2b;
 --em:#34d399; --em2:#34d399; --ems:#0c2219;
 --amb:#f2b84b; --ambs:#2a1f0c; --red:#ff8a80; --reds:#2b1210;
 --sh:none; --band:#050706}
```

Colour rules: emerald (`--em`, `--em2`, `--glow`) means good, in progress or selected. Amber and red are only for conflicts and problems. The side rail, hero bands, code blocks, lineage canvas and assistant are always black (`#050706` / `#000`), whatever the theme.

**Type**

| Role | Font | Notes |
|---|---|---|
| Display (headlines, big numbers) | Inter Tight 600 | `letter-spacing:-.035em; line-height:1`. Hero h1 `clamp(38px,4.6vw,66px)` |
| Body | Inter 400/500/600 | 14.5px/1.55, `font-feature-settings:"tnum" 1` so numbers line up |
| Ids, code, file paths, status text | JetBrains Mono 400/500 | 12.5px |
| Eyebrows | Inter 600 | 11.5px, uppercase, `letter-spacing:.12em` |

Fonts load from Google Fonts in the prototype. If the bank network blocks it, self-host the same three families (all are open-source licensed) or fall back to `system-ui`.

**Shape and depth:** cards have a 18px radius, a 1px `--line` border and `--sh`. Bands have a 22px radius. Buttons 11px, pills 20px. The spacing scale is 4, 8, 12, 16, 24, 28, 40.

**Motion:** standard easing `cubic-bezier(.2,.8,.2,1)`.
- Screen enter: fade and rise 14px over .55s.
- Numbers count up over 1.2s (ease-out cubic). Always land on the exact value with a timeout fallback, and use the final value straight away when reduced motion is on or `?still` is in the URL.
- Bars and arcs animate their width or `stroke-dashoffset` from 0 over 1.2 to 1.6s.
- Hover: a card lifts 1 to 2px and gets an emerald border. Action cards have a radial highlight that follows the cursor (`--mx`/`--my` set on `pointermove`).
- Under `prefers-reduced-motion`, turn off all animation and transitions.

---

## 2. Shared components

| Component | Recipe (see `obsidian.html` for exact CSS) |
|---|---|
| **Side rail** `.side` | Fixed, 240px wide, black. Mark: a 34px rounded square with an emerald gradient and "MH". Nav items have a line icon, a label and a count badge (Business metrics = metric count, Found in BI tools = measures still to decide). The active item has an emerald gradient fill and a glowing 3px bar on the left. Footer: **Ask the hub** (`/`), **Search** (`Ctrl K`), theme toggle, "Extracted <date>". Under 820px it becomes a sticky top bar: icons only, with the label shown on the active item. |
| **Hero band** `.band` | A black block with a 22px radius and 40/44/96px padding. Layers: two radial emerald glows, a 48px grid of 3.5% white lines, an SVG `feTurbulence` grain at 13% opacity (overlay blend), and a slow 18s drift. Contents: eyebrow, h1 with one emerald gradient `<em>` phrase, a lede of up to 52ch, and actions. Every screen opens with a band. |
| **Lift card** `.lift` | The first card under a band overlaps it by 64px (`margin:-64px 28px 0`). This overlap is the signature of the layout. |
| **Buttons** | `.btn.p`: emerald gradient with a glow. `.btn.g`: ghost, for use on bands. `.btn.o`: outline, for use on cards. `.s` is the small size. |
| **Pills** | `.pill` neutral, `.e` emerald, `.a` amber, `.r` red. Each has a 6px dot. |
| **Drawer** | Metric details slide in from the right: 560px wide, 22px radius, with a black header (id, name, domain, tabs). The scrim blurs the page. Esc closes it. |
| **Command palette** | `Ctrl/Cmd K`. Searches pages, metrics and measures. Arrow keys move, Enter opens. |
| **Shortcuts** | `/` opens the assistant. `G` then O, M, C, L, F or S switches screen. On triage, `J`/`K` move through the queue and `1`–`4` decide. Esc closes the top overlay. Ignore keys while focus is in an input. |
| **Toast** | A black pill at the bottom centre. It has an Undo action whenever something changed data. |
| **Tooltip** | Any element with `data-tip`. Black, 12px text, follows the cursor. |

---

## 3. Screens

Routes stay hash-based. Map the existing app's routes onto these.

### 3.1 Overview `#home`
- **Band:** eyebrow "Metrics readiness · <date>". The headline states the main gap in words, for example "The registry is live. **Ownership** is the gap." The lede gives the real counts. Two actions: Assign owners, and Review <n> BI measures.
- **Readiness gauge** (right side of the band): an SVG semicircle with radius 200, a 22px track, a gradient arc (`#0b6b4f → #2ee59d → #c9ffe6`) with a Gaussian-blur glow, 60 ticks, labels at 0/25/50/75/100, a pulsing white dot at the value and a "Target 80" marker. The big number is Inter Tight 104px with an emerald "%".
- **Readiness formula** (keep it the same, or agree a new one with the business):
  `score = round((owned/total*0.40 + definedInCode/total*0.35 + biDecided/biFound*0.25) * 100)`
- **Points card** (the lift card): three columns (Ownership 40 pts, Defined in code 35 pts, BI measures decided 25 pts). Each shows earned/max points, a count-up value, a glowing progress bar, a one-line explanation, and a link that appears on hover.
- **Coverage by domain:** a heatmap table with one row per domain and columns Registered, In code, Owned, Tier set, Certified. Each cell shows `count / total`, and its fill is emerald at opacity `.14 + share*.86`. Clicking a cell opens Business metrics filtered to that domain and stage.
- **Next best actions:** three cards ranked by the readiness points they unlock (`+n pts`).
- **Tool strip:** Looker (connected: measures, mapped, divergent), Power BI and dbt (dashed "Not connected" cards with Add repository).

### 3.2 Business metrics `#metrics`
- **Band:** "One name. One definition. **One owner.**", a giant gradient count of metrics on the right, a strip with one segment per metric (glowing if it is in code), and domain tabs as a segmented control.
- **Lift card:** a search box, filter chips (All, In code, Not in code, No owner, Owned), Copy CSV, and a table: ID (mono, no wrap), Metric (name and a one-line description), Domain, In code (tool pill or "Not yet"), Owner (inline `select`; dashed until set, then emerald), Ready (a 30px ring showing the share of: in code, owned, tier set, certified), and an arrow.
- A row click or Enter opens the **drawer** with three tabs:
  - **Overview:** domain, owner select, status, tier, segment and readiness.
  - **Definition in code:** the code block with the tool pill and `file:line`. With no definition, it shows the suggested measure and a "Link this measure" button.
  - **Lineage:** a short summary and an "Open lineage" button.
- Setting an owner saves through the API and shows a toast with Undo.

### 3.3 Conflicts `#conflicts`
- **Band:** a huge gradient count of divergent metrics (today "0") and "No metric gives two answers. **Yet.**", with a line saying which tools are connected, and an action to connect Power BI and dbt.
- **Deviation card** (lift card). Build this in **HTML and CSS, not a scaled SVG**, so text stays the same size at any width:
  - Header: an "Illustrative example" pill while there is no real conflict, the metric id and name with the period, and a legend (Within ±2%, ±2 to 5%, Beyond 5%).
  - One row per definition, in a grid `150px | 1fr | 190px`: tool name and value in mono; a track with a centre line, a ±2% tolerance strip (soft emerald with dashed edges) and a 6px gradient bar from 0 to the deviation, ending in a ringed dot (the source of truth is a glowing emerald dot); then the deviation in Inter Tight 22px and a status pill (Within tolerance / Review / Outside tolerance).
  - Axis −15% … +15% below.
  - Colours: within ±2% `#12996a`, up to 5% `#d9930f`, beyond `#d4473b`.
- **Redline card** (below):
  - One column per tool. The source of truth column is tinted emerald, with a 3px top rule.
  - Header row: tool, value, delta versus the source of truth, then either the "Source of truth" pill or a "Make source of truth" button.
  - Rows: Calculation, Filter, Grain, Defined in. Where a tool differs, show the source of truth's value struck through in red (`<del>`) above the tool's value highlighted in green (`<ins>`). Matching cells say "✓ Same as <tool>".
  - An "Only differences" toggle hides rows where all tools agree.
  - Footer: one plain-English line per tool, such as "Power BI: 3 differences. Calculates it as COUNTROWS(Applications), has no filter, reports at Month grain."
- **Make source of truth** re-bases the chart, the redline and the summary together, and offers Undo. Persist it as the metric's golden definition (`POST /api/metrics/{id}/golden`).
- **Resolve and notify owners** (stub until notifications exist).

### 3.4 Lineage `#lineage`
- The band holds the whole graph: the title "Trace any number to the **column it came from**.", a metric `select`, and a dark canvas (`rgba(0,0,0,.35)`, 16px radius, horizontal scroll under 1060px).
- Columns: BigQuery table, Column, Looker field, Looker measure, Explore, Business metric. Nodes are 150×30px pills (`#0b110e` fill, faint border, mono 11.5px label cut at 19 characters, full name in `<title>`). The business metric node is 214px, with an emerald gradient fill and dark text.
- Edges are cubic Béziers. Base stroke is `rgba(46,229,157,.16)`; dashed edges mean "used by the explore, not by the measure".
- Selecting a node finds everything upstream and downstream (BFS both ways). Those edges turn `#2ee59d` with a blur glow filter, and an overlay path animates a flowing dash (`stroke-dasharray:2 16`, dashoffset loop, 1.4s). Node borders light up, and the selected node glows.
- Below the band: a summary card (Selected, On its path, Source tables, Metric with an "Open details" link) and a **Path** card showing `n × column type` chips joined by arrows.
- A metric with no definition shows "No lineage for <id> yet." with a hint.

### 3.5 Found in BI tools `#found` (triage)
- **Band:** "<n> measures **waiting for a decision**.", the percentage decided, and a glowing progress bar.
- **Split view** (`340px | 1fr`, lifted):
  - Left, the queue: a checkbox-style marker, the measure name and the view in mono. Done items are struck through.
  - Right: file path, the name in display type, pills (tool, view, type), the code block, a suggestion box (reuse CM-xxxx, or register new, with the reason), and four decision cards (Reuse metric, Register new, Helper, Needs fix). The cards have line icons, number keys and a hover glow that follows the cursor.
- A decision saves through `POST /api/definitions/{id}/decision`, moves to the next undecided item, updates the counts in the rail and shows a toast with Undo. Choosing Reuse links the measure to the suggested metric.

### 3.6 Sources `#sources`
- **Band:** "Read from Git, **commit by commit**.", Run extract and Copy CLI buttons, and an animated **pipeline**: 5 steps (Read, Parse, Resolve, Map, Compare) as 56px tiles on a line. Done steps are emerald tiles with a glow. The running step pulses, a glowing line fills to it, and a light dot travels along the line.
- **Lift row:** one card per repository (name, tool pill, definitions count, files, commit, file patterns read, last extract, issues pill) and a dashed card for tools that aren't connected.
- **Run log:** a black terminal that prints each step's result. Wire Run extract to the real extractor job and stream its progress, or poll a job status endpoint.

### 3.7 Ask the hub `/` (assistant)

A full-screen overlay that is always black and styled as a **circular scope HUD**.

- **Layout:** a top status row (`ASSISTANT · <STATE>` in mono, a 32-segment progress bar, and an `ESC · CLOSE` button). Three columns: session history on the left, the lens in the centre, and "Reads" (the data sources, which light up when used) on the right. At the bottom, an input line with an emerald triangle, an underline, an `ASK ↵` button and suggested questions.
- **Lens:**
  - A white disc (`inset 11%` of `--d = min(78vh, 880px, 96vw)`). It has a radial gradient from `#fbfcfb` to `#8e9a93` at the edge, faint scan lines and a soft emerald glow.
  - Over it sits one SVG (viewBox 1000), with each group rotating slowly in its own direction: 240 white ticks at r472; 9 light segmented arcs at r432 (16px stroke); 2 glowing emerald arcs at r452; 14 dark segments at r398 on the disc edge; a dashed circle and crosshair inside; and faint mono micro-labels plus dot-matrix blocks (generate them once with a seeded random so they don't jump).
  - While it is working (`.busy`), the rings speed up and a conic radar sweep turns over the disc.
- **Label plate:** a hatched header with emerald diagonal stripes either side of the state text, such as `CHECKING 18 METRICS` or `ANSWER READY`. Below it is a dark row reading `SOURCE:` followed by the emerald-boxed sources used (Registry · LookML · Conflicts …). The plate flickers briefly when the state changes.
- **Answer sequence:**
  1. The status steps through Reading the question, Checking <x>, and Composing the answer, with the segment bar filling over about 0.9s.
  2. The headline flashes **one word at a time**, large and centred, with an underline and a blinking triangle, at about 170 to 420ms per word depending on length.
  3. The headline settles at 36px with one emerald emphasis. Then come a one-paragraph explanation, up to 4 **evidence plates** (a black mono caption, a value and a note; they are clickable) and 1 or 2 action buttons that close the overlay and go to the right screen, filter or drawer.
  With reduced motion, skip straight to step 3.
- **Mobile (under 820px):** hide the rings. The disc becomes a rounded white panel the full width of the screen, and the suggestions become one row that scrolls sideways.
- **Backend contract.** The prototype's answers are scripted. Replace them with an endpoint that answers **only** from hub data:
  ```
  POST /api/assistant  {question, history?: [{q, headline}]}
  -> {
    headline: "Power BI counts 11.5% more credit card applications.",
    emphasis: "11.5% more",                 // substring shown in emerald
    detail: "It counts rows instead of distinct application ids, ...",
    evidence: [{label, value, note, tone: "e"|"a"|"r"|"", link: {type:"metric"|"screen"|"filter", target}}],
    actions:  [{label, link:{...}, primary: true}],
    sources:  ["registry","definitions","lineage","conflicts","found","git"],
    status_steps: ["Reading the question","Checking 3 tools","Composing the answer"]
  }
  ```
  Ground the model in the metastore by retrieving the relevant metrics, definitions, lineage and decisions, and passing them as context. Tell it to say "I can't answer that yet" when the data doesn't cover the question, never to invent numbers, and to cite which sources it used. Escape every field before rendering. Keep the scripted intents (what to fix first, unowned metrics, conflicts, lineage, readiness, BI measures, sources, metric search) as tests for the real endpoint.

---

## 4. Data the UI needs

The prototype reads `window.HUB` from `data.js`. Feed the same shapes from the API, then convert them once at load.

| Key | Shape | Used by |
|---|---|---|
| `DOMAINS` | `{id, n, c}` | Heatmap, segmented control |
| `METRICS` | `{id, n, d, dom, tool, owner, tier, status, seg}` | Everywhere. `tool` is the tool of the linked definition, or null |
| `MEASURES` | `{n, view, file, type, sql, filt?, sug, why}` | Triage queue, assistant |
| `LINEAGE` | `{cols[], nodes:[[id,col,label]], links:[[from,to,dashed?]]}` per metric | Lineage, drawer |
| `REPOS` | `{n, tool, files, defs, nfiles, branch, commit, at, issues}` | Sources, assistant |
| `STEPS` | `[[name, description]]` | Sources pipeline |
| `EXAMPLE_CONFLICT` | `{metric, title, defs:[{tool, where, agg, filt, grain, value}]}` | Conflicts (replace with real conflicts from `GET /api/conflicts`) |
| `COUNTS` | `{metrics, owned, measuresInCode, mapped, divergent, toDecide, decided, foundTotal, extracted}` | Rail badges, bands |
| `TEAMS` | `string[]` | Owner select (replace with the real owner directory) |

Map these onto the endpoints already listed in metrics-hub `HANDOVER.md` §3.4. Add `PATCH /api/metrics/{id}` with body `{owner}` for owner assignment, plus `POST /api/assistant`.

---

## 5. File map in the zip

```
obsidian.html   Everything: CSS (tokens at the top), shell markup, one render function per screen,
                drawer, palette, keys, assistant. Search for "/* ===== <SCREEN> ===== */".
data.js         window.HUB sample data and helpers: esc, dom, metric, theme(btn), router(views,start,cb)
atelier.html    Alternative direction (reference only; do not port)
index.html      Comparison page
previews/       Screenshots of each screen; obsidian-assistant.jpg shows the HUD
```

Useful functions to mirror: `countUp(root)` and `grow(root)` (count-up and bar animation), `gauge(score)`, `ring(p)`, `drawLin()` (lineage layout and trace), `decide(k)` (triage with undo), `conflicts()` (deviation chart and redline), and `ask()` / `answer()` (the assistant sequence and intents).

---

## 6. Things to avoid

- Don't show KPI tiles as the overview hero. The gauge and the points card replace them.
- Don't render charts as SVG that scales with the page width when they contain text. Use HTML for labels, or a fixed viewBox with `vector-effect` and font sizes in px.
- Don't add colour outside the tokens. There are no blue accents and no tool-brand colours on the main screens (tool pills stay emerald or neutral).
- Don't hide content behind hover only. Every hover reveal must also work on focus.
- Don't let the assistant call external services with metastore data unless the bank's approved LLM gateway allows it.

---

## 7. Acceptance checklist (run on every screen)

- [ ] Matches the prototype screenshot at 1440×900 in light mode (`previews/*.jpg`).
- [ ] The dark theme is true black with no grey cast, and the bands still separate from the page through a 1px inset border.
- [ ] Mobile at 400px: no horizontal page scroll; tables and the lineage canvas scroll inside their cards.
- [ ] Reduced motion and `?still` both show final values straight away.
- [ ] Keyboard only: you can reach and use the rail, palette, drawer, triage decisions and assistant; Esc closes overlays.
- [ ] All counts come from the API; nothing is hard-coded from `data.js`.
- [ ] Illustrative content is labelled.
- [ ] No console errors. Data containing `<script>` renders as text.
- [ ] The "MH" placeholder mark is used, with no bank logo.

---

## 8. Step-by-step plan

0. **Port map.** Read the existing app (stack, templates or generated HTML, CSS, routes, API, review storage). Write `docs/obsidian-port-map.md`: for each screen in §3, list the current file and function, the data source, what changes and what is missing in the API. *Check:* every §3 screen and every §4 key has a row. **Stop and ask for review.**
1. **Tokens, fonts and shell.** Add the tokens, fonts, side rail, theme toggle, router transitions, toast, tooltip and palette. *Check:* all existing screens still work inside the new shell, in light and dark.
2. **Overview.** Gauge, points card, heatmap, actions and tool strip, using real counts. *Check:* the score formula matches §3.1 and the heatmap clicks filter Business metrics.
3. **Business metrics and drawer,** including owner assignment through the API with undo.
4. **Conflicts.** Deviation card, redline and golden switch. Use real conflicts when available; otherwise show the labelled example.
5. **Lineage.** Dark canvas, trace, flow animation, summary and path. Feed it from `GET /api/lineage`.
6. **Found in BI tools.** Triage split view, keys and decisions saved through the API.
7. **Sources.** Repo cards and the pipeline animation wired to the real extract job.
8. **Ask the hub.** First the overlay, lens, plate and sequence with the scripted intents. Then `POST /api/assistant` behind a feature flag.
9. **QA.** Run §7 on every screen. Record the results in `docs/obsidian-port-map.md`.

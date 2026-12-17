# Metrics Hub: Obsidian UI with GitHub Copilot

How to rebuild the Obsidian design inside the existing app with GitHub Copilot, using **Claude Opus 5.5**.

## 1. Set up (once, about 5 minutes)

1. From imkalai/dev-tools, download `Metrics Hub Obsidian source.zip` and `Metrics Hub Obsidian UI handover.md`.
2. In your app repo (`Develop/metrics-hub`), create `docs/ui-obsidian/`. Unzip the archive into it, so you have `docs/ui-obsidian/obsidian.html`, `data.js`, `previews/` and so on.
3. Copy the handover to `docs/ui-obsidian/HANDOVER-UI.md`.
4. Add the block in §3 below to `.github/copilot-instructions.md` (create the file if it doesn't exist). Copilot reads it on every request.
5. Make sure `docs/ui-obsidian/` is **not** served by the app. It is reference material only.
6. Commit this to a new branch, for example `ui/obsidian`, before Copilot changes anything.
7. In VS Code, open Copilot Chat, switch to **Agent** mode and pick **Claude Opus 5.5** in the model picker. If you don't see it, an admin may need to enable it in the Copilot policy for your organisation.

## 2. The prompt

Paste this as the first message. It makes Copilot write a port map and stop, so you can check that it has understood your code before it changes anything.

```text
You are updating the existing Metrics Hub app in this workspace so its UI matches the "Obsidian" prototype.

Read these first, fully:
- #file:docs/ui-obsidian/HANDOVER-UI.md  (the spec: tokens, components, every screen, data shapes, acceptance checklist, step plan)
- #file:docs/ui-obsidian/obsidian.html   (the working prototype; source of truth for exact CSS, layout and behaviour)
- #file:docs/ui-obsidian/data.js         (the data shapes the UI expects; sample values only)
Also look at the screenshots in docs/ui-obsidian/previews/.

Rules:
- Keep this app's stack, routes and data sources. Port the design and behaviour, not the sample data: every number must come from our API/metastore.
- Rebuild the components in our code; do not serve or iframe the prototype.
- Copy the design tokens exactly (HANDOVER-UI §1). Light theme default, dark via data-theme="dark", stored in localStorage "mh-theme".
- Use the neutral "MH" placeholder mark. Do not add any bank logo or trademark styling.
- Escape all data before inserting it into HTML. Honour prefers-reduced-motion.
- Work strictly in the order of HANDOVER-UI §8. After each step, run the app, check it against §7 for that screen, and summarise what changed, which files, and anything you could not match.

Start with Step 0 only:
1. Explore this repository: stack, how pages are built and served, CSS, routes, API endpoints, the metastore tables, and where review decisions and owners are stored.
2. Write docs/obsidian-port-map.md. For each screen in HANDOVER-UI §3 (Overview, Business metrics + drawer, Conflicts, Lineage, Found in BI tools, Sources, Ask the hub), list: current file(s) and functions, the data source, what changes, and any API data that is missing. Add a table mapping each key in HANDOVER-UI §4 to our real data, or "missing".
3. List the API additions you propose (e.g. PATCH /api/metrics/{id} for owner, POST /api/metrics/{id}/golden, POST /api/definitions/{id}/decision, POST /api/assistant) and where they would go.
4. Stop and wait for my review. Do not change application code in this step.
```

## 3. Lines to add to `.github/copilot-instructions.md`

```markdown
## Obsidian UI (in progress)
- The UI is being restyled to the "Obsidian" design. Spec: docs/ui-obsidian/HANDOVER-UI.md. Prototype (reference only, not served): docs/ui-obsidian/obsidian.html.
- Follow the step plan in HANDOVER-UI §8 in order; the progress and decisions are tracked in docs/obsidian-port-map.md.
- Tokens are fixed (HANDOVER-UI §1). Emerald = good/selected; amber and red only for conflicts and problems. Rail, hero bands, code, lineage canvas and assistant are always black.
- Every screen opens with a black hero band; the first card overlaps it by 64px.
- Charts with text are HTML/CSS, not width-scaled SVG.
- All numbers come from the API. Illustrative content must carry an "Illustrative example · sample values" label.
- Neutral "MH" mark only; no bank logos. Escape all data before rendering. Respect prefers-reduced-motion.
```

## 4. Follow-up prompts, one per step

Send each one after you have reviewed the previous step. Start a new chat when the conversation gets long. The instructions file and the port map carry the context forward.

| Step | Prompt |
|---|---|
| 1 | `Do HANDOVER-UI §8 step 1 (tokens, fonts, shell, theme, router transitions, toast, tooltip, Ctrl K palette, G+letter keys). Keep every existing screen working inside the new shell. Update docs/obsidian-port-map.md and stop.` |
| 2 | `Do step 2: the Overview screen exactly as HANDOVER-UI §3.1 and obsidian.html (#home): band, glowing gauge with the readiness formula, points card, domain×stage heatmap with click-through filters, next best actions, tool strip. Real counts only. Check it against previews/obsidian-home.jpg in light, dark and at 400px. Stop.` |
| 3 | `Do step 3: Business metrics and the metric drawer (§3.2), including owner assignment saved through the API with Undo. Stop.` |
| 4 | `Do step 4: Conflicts (§3.3): HTML deviation card, redline with del/ins, Only differences toggle, per-tool summary, Make source of truth saved as golden. Use real conflicts; fall back to the labelled example only when there are none. Stop.` |
| 5 | `Do step 5: Lineage (§3.4): dark canvas inside the band, node pills, BFS trace both ways, glowing edges with the flowing dash, summary and path cards, from our lineage API. Stop.` |
| 6 | `Do step 6: Found in BI tools triage (§3.5): split view, J/K and 1–4 keys, decisions saved through the API with Undo, counts updated in the rail. Stop.` |
| 7 | `Do step 7: Sources (§3.6): repo cards from real extract metadata and the animated pipeline wired to the real extract job with a live log. Stop.` |
| 8a | `Do step 8, part 1: Ask the hub overlay exactly as §3.7 (scope lens, rotating rings, hatched label plate, word-by-word sequence, evidence plates, actions, history, reads, mobile panel), using the scripted intents from obsidian.html. Compare with previews/obsidian-assistant.jpg. Stop.` |
| 8b | `Do step 8, part 2: add POST /api/assistant behind a feature flag, returning the contract in §3.7, grounded only in metastore data retrieved for the question, using our approved LLM gateway. Keep the scripted intents as tests. Stop.` |
| 9 | `Do step 9: run the §7 checklist on every screen in light, dark and 400px mobile, fix what fails, and record the results in docs/obsidian-port-map.md.` |

## 5. Tips

- If Copilot drifts from the look, attach the matching screenshot (`#file:docs/ui-obsidian/previews/obsidian-conflicts.jpg`) and say "match this exactly, using the CSS in obsidian.html".
- Ask for small pull requests: one per step keeps reviews easy and lets you roll back a single screen.
- If a screen needs data the API doesn't have yet, let Copilot add the endpoint with a clear TODO rather than inline sample values.

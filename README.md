# Metrics Hub · Option A (Mission control)

Two ways to use this source:

- `metrics-hub-option-a.html`: one self-contained file with the sample data inlined. Open it in any browser.
- `a.html` + `data.js`: the same page with the sample data kept in a separate file, which is easier to swap for real API data. Keep both files in the same folder.

Screens (hash routes): `#dashboard`, `#metrics`, `#datasets`, `#lineage`, `#metric/<id>`, `#overlaps`, `#review`.
Light theme is the default. The sun/moon switch saves the choice in localStorage under `mh-theme`.
Ctrl/Cmd + K opens search. On the spot-check screen, V / F / N set the decision and → saves.

Sample data: headline counts come from the current POC; the extra metric rows, usage trends and domain split are illustrative.
Fonts load from Google Fonts (Space Grotesk, Inter, JetBrains Mono); without internet the page falls back to system fonts.

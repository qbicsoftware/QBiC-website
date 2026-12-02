# Handoff: Pipelines page (Research section)

## Goal
Add a new "Pipelines" page under Research on the QBiC website that shows the pipelines QBiC develops,
with QBiC's role and service status for each. Two layout drafts exist; the team is deciding which one to keep.

## State
- Done, both drafts render without JS errors (checked in headless Chrome, desktop and 390 px):
  - Cards draft: `wp-content/custom-code/pages/pipelines/pipelines.html` + `pipelinesScript.js`.
  - Mind-map draft: `wp-content/custom-code/pages/pipelines-map/pipelines-map.html` + `pipelinesMapScript.js`.
  - Shared data: `wp-content/custom-code/data/json/pipelinesData.json` (categories, domains, workflows, plugins).
  - CSS: sections `=== PIPELINES SITE ===` and `=== PIPELINES MAP SITE (draft) ===` appended to both
    `shared/css/stylesWP.css` and `shared/css/styles.css` (identical in both files).
- Shared preview for colleagues (both drafts, Cards / Mind map switch):
  https://claude.ai/artifact/5V2AxfbSQJFMnkVDRny6MY — private until shared via its Share menu.
  It is a bundled copy and does not update when the repo files change.
- Not done: nothing is uploaded to WordPress; `AGENTS.md` does not yet mention the new pages.
- Unrelated, found but not fixed: `styles.css` and `stylesWP.css` have drifted outside the pipelines
  sections (phone/email icon styles and teams sizes exist only or differently in `stylesWP.css`).

## Decisions
- Data-driven like the teams page (JSON + `createElement`), no new dependencies.
- Pipeline descriptions are the official nf-co.re / GitHub taglines; no version numbers (would go stale).
- Categories: role = developed / co-developed / contributed; service = in-service / partly / not-yet.
- nf-co2footprint is listed separately as a Nextflow plugin (own section in cards, dashed "Sustainability" branch in the map).
- Still to confirm with the team:
  - differentialabundance = "QBiC contribution", "Partly in service", note "Previously developed by QBiC".
  - lsmquant shown "Not yet in service" (it is released on nf-core; status refers to QBiC's service only).
  - Map domains: Genomics (sarek), Microbiome (ampliseq), Immunology (epitopeprediction),
    Transcriptomics (differentialabundance; maybe "Omics data analysis"), Imaging (lsmquant), Sustainability (nf-co2footprint).
  - Map adds non-palette colours (teal, purple, amber, green).

## Next steps
1. Collect the team's choice (cards or mind map) and the answers to the open questions above.
2. Delete the unchosen draft (its page folder and its CSS section in both stylesheets); rename the
   map's CSS heading if the map is kept.
3. Paste the chosen page's `<!-- WP -->` block into a WordPress draft page under Research, upload the
   new JSON/JS/CSS, check it with the real theme, then add the page to `AGENTS.md`.

## Traps
- Never commit/push as the agent; give the user the commands.
- Local server: plain `python3` is only the Xcode stub; use `/opt/homebrew/bin/python3.13 -m http.server` from the repo root.
- Screenshots under Safehouse (`--add-dirs-ro="/Applications/Google Chrome.app" --enable=chromium-headless`):
  run Chrome with `--headless=new --no-sandbox --disable-gpu --use-gl=swiftshader --user-data-dir=<scratch dir>`.
  Headless Chrome's minimum viewport is 500 px; for phone width load the page in a 390 px-wide iframe.
- Keep the `<!-- WP -->` blocks in sync with the active markup; edit `stylesWP.css` and `styles.css` together.

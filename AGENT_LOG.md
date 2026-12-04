# Agent log

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```

## 2026-11-16: College Town Home Sales homepage

- **Asked:**
  > Read AGENTS.md and docs/data_description_sheet.md first.\
  > \
  > Replace the placeholder homepage with an English website titled “College Town\
  > Home Sales.” Use data/college_town_home_sales.csv to calculate the median sale\
  > price and sale count for each city and state. Exclude sales below $10,000 and\
  > explain this rule on the page. Show the results in a horizontal bar chart sorted\
  > by median sale price, with prices displayed in whole US dollars.\
  > \
  > Use plain HTML, CSS, and JavaScript with the existing GitHub Pages workflow.\
  > Do not modify the five original data files. Verify the counts and medians for\
  > Champaign and Urbana against the CSV, report the results, and record the session\
  > in AGENT_LOG.md.
- **Approval:** "Yes, please proceed with the plan. Build and test the page, then show me the changes so I can review them before merging."
- **Agent produced:** English homepage, responsive CSS, browser JavaScript, reproducible standard-library Python CSV summary generator, committed-format JSON summary, and updated README. Chart groups by city/state, sorts descending by exact median, displays whole US dollars and qualifying sale counts, and explains the inclusive $10,000 minimum. Existing GitHub Pages workflow retained; no merging or production publishing performed.
- **Checked or changed:** Independently recomputed all city counts and medians from CSV. Champaign, IL: 2,285 sales, middle price $240,000, median $240,000. Urbana, IL: 1,131 sales, middle price $229,900, median $229,900. Total: 35,402 retained, 40 excluded. Verified 18 rendered rows, ranking and rounded prices in Chromium, repository-subdirectory paths, desktop/mobile layouts, absence of JavaScript errors, and useful fetch failure feedback. Visually inspected desktop and mobile screenshots. SHA-256 checks matched all five original dataset files. JavaScript syntax check passed.
- **Agent mistake and correction:** Initially looked for AGENTS.md in /workspace rather than the repository subdirectory; the missing-file error exposed the mistake, and the agent located and read both required documents before analysis. The first browser launch also assumed a downloaded Playwright Chromium; switched to installed /usr/bin/chromium. A test initially split row text on tabs and failed because browser text includes newlines; corrected it to inspect individual table cells, after which all checks passed.
- **Review handoff:** Displayed desktop/mobile Chromium screenshots in chat. Shared Chrome preview could not open because its browser runtime was unavailable. Changes remain in the working tree for review, with no merge or deployment. Local scratch files are excluded through .gitignore.

## 2026-11-16: Prepare pull request for review

- **Asked:** "Please create a pull request for the completed changes in JundeLi1208/college-town-home-sales, targeting main. Leave it open for my review and send me the PR link."
- **Agent produced:** Prepared the completed website changes on `codex/college-town-home-sales` for a pull request targeting `main`.
- **Checked or changed:** Reviewed repository instructions, confirmed the expected changed files, and ran `git diff --check`. Original dataset files and Pages workflow are excluded from the change. Pull request will remain open for user review without merging.

## 2026-12-04: Part 2 analysis report

- **Asked:** "Please proceed with the first working version on the new branch. Do not merge into main."
- **Agent produced:** A static ten-question report with live CSV calculations, dedicated inputs for Q7–Q10, four chart styles, and light and dark themes.
- **Checked or changed:** Recorded an independent Q1–Q6 baseline before implementation and checked the browser results against it. Tested control changes, tie handling, decimal prices, loading, errors, no results, and responsive layouts. The first test used a CSV request held open to check loading. It passed the assertion but produced a cancellation message at browser shutdown. The check now resumes the request and verifies that the report appears.

## 2026-12-04: Design and Feature Round 1

- **Asked:** "Begin Design and Feature Round 1 on the same branch and PR. Keep the existing Q1–Q10 implementation and correct calculations."
- **Agent produced:** Explore filters and key numbers, a city map with selectable median-coordinate markers, paired living-area inputs and sliders, filtered charts and city table, and shareable links that restore the full selection.
- **Checked or changed:** Verified restored links, pin selection, exact input and drag synchronization, no-results behavior, small-screen layouts, and both themes in Chromium. Reran the Q1–Q10 checks to verify the existing report. The first Explore test expected a $409,900 overall median. An independent CSV check showed $410,000, which matched the site, so the test expectation was corrected.

## 2026-12-04: Design and Feature Round 2

- **Asked:** "Begin Design and Feature Round 2 on the same branch and PR. Preserve all correct calculations and the completed Round 1 Explore features."
- **Agent produced:** A side-by-side comparison for two cities or two campus areas, a sortable Explore city table with keyboard controls and sort indicators, and a layout pass aligning the controls, result cards, charts, map, and table.
- **Checked or changed:** Independently calculated all city and campus comparison values from the CSV. The first 320 px check found that the Pittsboro price exceeded its cell width. Put the table in its own scrollable area with the city column pinned, then checked it again in both themes.

## 2026-12-04: Design and Feature Round 3

- **Asked:** "Begin Design and Feature Round 3 on the same branch and PR. This is the final content, design, accessibility, and rubric-audit round. Preserve all correct Q1–Q10 calculations and all Round 1 and Round 2 features."
- **Agent produced:** Insights, Data and Methods, a visitor README, a local open-source typeface, clearer section navigation, chart axes and keyboard-accessible tooltips, and accent highlighting for question results.
- **Checked or changed:** Independently verified the P1 table against CSV calculations and Q2–Q3. The rendered prose contains 199 words for P1 and 168 for P2, excluding headings and the P1 table. Rechecked Q1–Q10, Explore, comparison, sorting, light and dark themes, and widths from 320 to 1280 pixels. A tooltip initially disappeared when browser scrolling and hover happened together. The tooltip now follows its active mark within the viewport, and the hover and focus checks passed.

## 2026-12-04: Phone table correction

- **Asked:** "The assignment says: “On a phone, nothing should need sideways scrolling.”"
- **Agent produced:** Stacked city results with all fields visible, using the same sortable column headers.
- **Checked or changed:** Verified every city field, keyboard sort direction, icons, and no page or table overflow at 320 and 375 px in light and dark modes.

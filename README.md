# College Town Home Sales

A public report on U.S. college-town housing markets. It answers ten questions about sale prices, the effect of unusual prices, market speed, property tax, closing activity, and campus proximity. Every result is calculated in the browser from the original CSV using plain HTML, CSS, and JavaScript.

[Open the live GitHub Pages site](https://jundeli1208.github.io/college-town-home-sales/)

## What visitors can do

- Use **Explore** to filter by campus area or city, closing year, exact bedrooms, price, living area, and basement status. Select a city on the map, sort the city table, or copy a link that restores the current filters.
- Use **Compare** to put two different cities or campus areas side by side. Compare valid-price sale counts and medians for sale price, days on market, and distance to campus.
- Read the fixed answers for Q1–Q6 and change the independent controls for Q7–Q10. The report includes ranked bars, a rank comparison chart, monthly columns, and a distance histogram.
- Read **Insights** for a measured example of the price rule’s effect and a first-person account of working with the coding agent.

The site includes light and dark themes and locally hosts [Instrument Sans](https://github.com/google/fonts/tree/main/ofl/instrumentsans), a free open-source font under the [SIL Open Font License](assets/fonts/InstrumentSans-OFL.txt).

## Data and methods

The [source CSV](data/college_town_home_sales.csv) is the College-town home sales dataset, version 1.0 (2026), University of Illinois-Deloitte Foundation Center for Business Emerging Technologies, collected March 2026. See the [data description sheet](docs/data_description_sheet.md) for provenance and limitations.

- Valid sale prices are $10,000 through $5,000,000, inclusive. Q2 and the all-row side of Q3 use all rows. Q9 counts every sale with a closing date regardless of price.
- City is the city and state together. Campus area is the `university` field. `listing_id` is the key, and repeated addresses are retained. The map uses median city coordinates from the source sales. Campus distance is straight-line distance.
- Days on market is `contract_date` minus `list_date` and requires both dates. Missing dates are excluded from calculations that require them. Year and month come from `sale_date`.
- The report uses medians unless a question asks for a mean. It reports all tied winners and uses unrounded values for rankings and ties.
- Q6 uses valid-price rows with annual property tax greater than zero and strictly below 10% of the sale price. For each campus area, divide the sum of eligible annual taxes by the sum of sale prices for those same rows.
- Explore treats blank basement values as **Unknown**. Narrowing the living-area range excludes blank and zero living areas. The Explore filters affect its own results.

## Reproduce and verify

Maintainers can run `python3 scripts/check_q1_q6.py` from the repository root. It independently computes Q1–Q6 and the P1 Athens comparison using Python’s standard library. To run the site locally, serve the repository root over HTTP and open it in a browser. GitHub Pages serves the same static files without a build step.

| Check | Expected result |
|---|---|
| Q1 | Davis, CA leads at $889,000. |
| Q2 | Athens, GA has the greatest all-row gap, 32.804566%. |
| Q3 | Athens moves from 9 to 11, Madison from 10 to 9, and State College from 11 to 10. |
| Q4 | Illinois Urbana-Champaign has the largest increase at 7.55102%. |
| Q5 | Georgia is slowest at 27 days. Illinois Urbana-Champaign, Michigan, Virginia, and Wisconsin-Madison share the fastest median of 7 days. |
| Q6 | Illinois Urbana-Champaign is highest at 1.929789%. Purdue is lowest at 0.630094%. |
| Q7 | Four bedrooms yields Urbana, IL at $270,000 across 263 sales. |
| Q8 | A $400,000 minimum and maximum yields Iowa City, IA at 5 days across 10 sales. |
| Q9 | Davis, CA in 2026 has January and March tied at 16 sales each. |
| Q10 | Illinois Urbana-Champaign with a $400,000 maximum and at least three bedrooms yields 2,601 sales at 2.8 miles. |
| Explore | Champaign, IL in 2025, exactly three bedrooms, $150,000–$350,000, 1,200–2,000 sq ft, and Basement Unknown yields 25 sales at a $237,000 median. |
| Compare | Purdue has 4,612 valid-price sales and a $299,900 median. Illinois Urbana-Champaign has 3,663 and a $245,000 median. |

## Development rounds

Built with ChatGPT Codex Cloud using GPT-6.2 Sol.

- **Working report** implemented and independently verified Q1–Q10.
- **Round 1** added Explore, a city map, living-area controls, basement status, and shareable filter links.
- **Round 2** added side-by-side comparison and keyboard-accessible sorting, then refined the phone layout.
- **Round 3** added Insights and the full methods, polished navigation and chart accessibility, and rechecked the rubric in both themes.

# College Town Home Sales

A public, static report on home prices, market speed, taxes, and campus proximity. The browser calculates all ten answers directly from the [original CSV](data/college_town_home_sales.csv). The site uses plain HTML, CSS, and JavaScript. GitHub Pages serves the repository root through the existing workflow.

## Explore

Filter valid-price sales by campus area or city, closing year, exact bedrooms, price range, living area, and basement status. Choose a map marker to set the city filter. Marker positions use median latitude and longitude across each city's source sales. The local basemap outline comes from [Natural Earth](https://www.naturalearthdata.com/).

The Explore cards, charts, and city table update together. The year chart uses sales with a closing date. Median days on market uses sales with both listing and contract dates. When a living-area range is narrowed, blank and zero living areas are excluded. Blank basement values are Unknown.

Use **Copy filter link** to open the same view in another tab or share it. Reset filters clears the selection and restores the full valid-price view. Explore settings apply only within Explore.

## Compare locations and sort city results

Choose two different campus areas or two different cities in **Compare two locations**. The panel uses all valid-price sales for each selection, independently of Explore filters. It shows sale counts and medians for price, days on market, and campus distance. A missing metric shows **Unavailable**. Days on market requires both listing and contract dates.

In the Explore city table, select a column header to sort it and select it again to reverse the order. Tab to a header button and use Enter or Space to sort by keyboard. Missing values stay at the end in both directions.

## Review the report

- Q1–Q6 report fixed results for the full data under each question’s rules.
- Q7–Q10 update their answer and chart when you change the settings in that section.
- Q8 accepts typed minimum and maximum prices, including equal endpoints. Q10 accepts a typed maximum budget and a whole-number bedroom minimum.
- Use the Dark mode button or your browser’s color preference to switch themes.

## Data and methods

Prices from $10,000 through $5,000,000 are valid, inclusive. Q2 uses all recorded prices, Q3 compares all rows with valid-price rows, and Q9 uses every row with a closing date. City is the city/state pair and campus area is the university field. Dates use the closing year and month for Q4 and Q9. Time on market uses contract date minus listing date and requires both dates. Sales are keyed by listing ID, including repeated addresses. See the [data description](docs/data_description_sheet.md) for provenance and limitations.

The site retains the original data files. The generated city summary and its generator are artifacts from Part 1.

## Independent validation

Before editing the site, the Q1–Q6 values were calculated separately using Python’s CSV reader, standard median function, and exact rational arithmetic for means and tax ratios. The run identified 35,442 source rows and 35,371 valid-price sales. Maintainers can reproduce the full output with `python3 scripts/check_q1_q6.py`.

| Question | Independent result |
|---|---|
| Q1 | Davis, CA leads at $889,000. |
| Q2 | Athens, GA has the greatest gap at 32.804566%, from a $491,376.90 mean and $370,000 median. The largest recorded price is $81,510,000. |
| Q3 | Athens, GA drops from 9 to 11. Madison, WI rises from 10 to 9 and State College, PA rises from 11 to 10. |
| Q4 | Illinois Urbana-Champaign has the largest increase at 7.55102%. North Carolina at Chapel Hill decreases 4.630872% and UC Davis decreases 1.666667%. |
| Q5 | Georgia is slowest at 27 days. Illinois Urbana-Champaign, Michigan, Virginia, and Wisconsin-Madison tie for fastest at 7 days. |
| Q6 | Illinois Urbana-Champaign is highest at 1.929789% ($19,456,633 / $1,008,225,786) and Purdue is lowest at 0.630094% ($8,969,536 / $1,423,523,850). |

Chromium verification compared every displayed Q1–Q6 group with the independent calculations. Interactive checks covered multiple bedroom counts, decimal and equal price endpoints, budgets above the valid-price ceiling, ties, invalid input, and empty results. The report was tested at 320, 375, 768, and 1280 pixels in light and dark modes, using a repository subpath. Loading and CSV failure states were also tested.

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.

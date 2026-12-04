import { HIGH, LOW, median } from './analysis.js';
import { element } from './charts.js';
import { money, number } from './sales-summary.js';

const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 6 });

function impactTable(rows) {
  const table = element('table', 'impact-table');
  table.append(element('caption', '', 'Athens, GA before and after the price rule'));
  const header = table.createTHead().insertRow();
  for (const label of ['Measure', 'All sales', 'Valid-price sales']) {
    const cell = element('th', '', label);
    cell.scope = 'col';
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [label, before, after] of rows) {
    const row = body.insertRow();
    const heading = element('th', '', label);
    heading.scope = 'row';
    row.append(heading);
    row.insertCell().textContent = before;
    row.insertCell().textContent = after;
  }
  return table;
}

export function showInsights(rows, valid, analysis) {
  const panel = document.querySelector('#price-insight');
  const label = 'Athens, GA';
  const gap = analysis.gaps.find(city => city.label === label);
  const rank = analysis.ranks.find(city => city.label === label);
  const priced = valid.filter(row => row.city === label).map(row => row.price);
  if (!gap || !rank || !priced.length) {
    panel.append(element('p', 'status', 'The Athens price comparison is unavailable for this dataset.'));
  } else {
    const filteredMedian = median(priced);
    const filteredGap = (rank.validMean - filteredMedian) / filteredMedian;
    const low = rows.filter(row => row.price < LOW).length;
    const high = rows.filter(row => row.price > HIGH).length;
    const prose = element('div', 'insight-prose');
    prose.append(
      element('p', '', `The data description’s “Some prices are impossible” warning matters most when a measure is sensitive to unusually low or high values. For price-based comparisons, I treat sales from ${money(LOW)} through ${money(HIGH)} as valid, including both endpoints. Of ${number(rows.length)} recorded sales, ${number(low)} fall below the minimum and ${number(high)} exceed the maximum. The rule leaves ${number(valid.length)} sales for comparisons that use the valid-price scope. It also gives readers a consistent way to reproduce the comparisons across cities.`),
      element('p', '', `Athens, GA shows how much the choice of statistic matters. Its recorded maximum is ${money(gap.maximum)}. With all sales included, its mean is ${money(gap.mean)} and its median is ${money(gap.median)}, giving the ${percent.format(gap.value)} gap reported in Q2. After the rule, the mean falls to ${money(rank.validMean)} and the median is ${money(filteredMedian)}. The gap narrows to ${percent.format(filteredGap)}. A few very high values can pull up a mean because every dollar contributes to the total. The median depends on where the middle observation falls in the ordered prices.`),
      element('p', '', `That change is large enough to move Athens from rank ${rank.all} to rank ${rank.valid} in Q3. Showing both sets of ranks makes the effect of the price rule visible. Q2 keeps all rows so its gap describes the prices as recorded.`)
    );
    panel.append(prose, impactTable([
      ['Sales', number(gap.count), number(priced.length)],
      ['Mean sale price', money(gap.mean), money(rank.validMean)],
      ['Median sale price', money(gap.median), money(filteredMedian)],
      ['Mean above median', percent.format(gap.value), percent.format(filteredGap)],
      ['Mean price rank', String(rank.all), String(rank.valid)]
    ]));
  }
  document.querySelector('#insights').hidden = false;
}

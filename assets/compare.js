import { groups } from './analysis.js';
import { element } from './charts.js';
import { money, number, summary } from './sales-summary.js';

const metrics = [
  ['price', 'Median sale price', money],
  ['count', 'Valid-price sales', number],
  ['days', 'Median days on market', value => `${number(value)} days`],
  ['miles', 'Median distance to campus', value => `${number(value)} mi`]
];

function comparisonTable(names, summaries) {
  const table = element('table', 'comparison-table');
  table.setAttribute('aria-label', 'Side-by-side location comparison');
  const header = table.createTHead().insertRow();
  for (const caption of ['Measure', ...names]) {
    const cell = element('th', '', caption);
    cell.scope = 'col';
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [key, caption, format] of metrics) {
    const row = body.insertRow();
    const label = element('th', '', caption);
    label.scope = 'row';
    row.append(label);
    const values = summaries.map(location => location[key]);
    values.forEach((value, index) => {
      const cell = row.insertCell();
      const other = values[1 - index];
      if (!Number.isFinite(value)) {
        cell.append(element('span', 'comparison-unavailable', 'Unavailable'));
        return;
      }
      cell.append(element('strong', '', format(value)));
      if (Number.isFinite(other)) {
        const label = value === other ? 'Tied' : value > other ? 'Higher' : 'Lower';
        cell.append(element('span', `comparison-tag ${label.toLowerCase()}`, label));
      }
    });
  }
  return table;
}

export function setupComparison(validSales) {
  const section = document.querySelector('#compare');
  const mode = section.querySelector('#compare-mode');
  const first = section.querySelector('#compare-first');
  const second = section.querySelector('#compare-second');
  const results = section.querySelector('#compare-results');
  const summaries = Object.fromEntries(['campus', 'city'].map(key => [
    key, new Map(Array.from(groups(validSales, key), ([name, sales]) => [name, summary(sales)]))
  ]));

  function update() {
    const locations = summaries[mode.value];
    const names = [first.value, second.value];
    for (const [index, select] of [first, second].entries()) {
      for (const option of select.options) option.disabled = option.value === names[1 - index];
    }
    results.replaceChildren(comparisonTable(names, names.map(name => locations.get(name))));
  }

  function changeMode() {
    const locations = [...summaries[mode.value].keys()].sort((a, b) => a.localeCompare(b));
    for (const [index, select] of [first, second].entries()) {
      select.replaceChildren(...locations.map(name => new Option(name, name)));
      select.disabled = locations.length < 2;
      select.selectedIndex = index < locations.length ? index : -1;
    }
    if (locations.length < 2) {
      const message = mode.value === 'city' ? 'cities' : 'campus areas';
      results.replaceChildren(element('p', 'status', `There are fewer than two ${message} with valid-price sales. Try another comparison type.`));
      return;
    }
    update();
  }

  mode.addEventListener('change', changeMode);
  for (const select of [first, second]) select.addEventListener('change', update);
  changeMode();
  section.hidden = false;
}

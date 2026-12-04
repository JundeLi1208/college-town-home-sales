import { element } from './charts.js';
import { money, number, optional } from './sales-summary.js';

const columns = [
  { key: 'label', label: 'City', format: value => value },
  { key: 'count', label: 'Sales', format: number },
  { key: 'price', label: 'Median price', format: money },
  { key: 'days', label: 'Median days', format: value => optional(value, number) },
  { key: 'miles', label: 'Median distance', format: value => optional(value, number, ' mi') }
];

export function cityTable(cities, sort) {
  const card = element('section', 'explore-table-card');
  const title = element('h3', '', 'City results');
  title.id = 'explore-table-title';
  card.setAttribute('aria-labelledby', title.id);
  const table = element('table', 'explore-table');
  table.setAttribute('aria-labelledby', title.id);
  table.setAttribute('role', 'table');
  // Retain table semantics when the phone layout uses CSS grid.

  const header = table.createTHead().insertRow();
  const body = table.createTBody();
  table.tHead.setAttribute('role', 'rowgroup');
  header.setAttribute('role', 'row');
  body.setAttribute('role', 'rowgroup');
  const headers = new Map();
  for (const { key, label } of columns) {
    const cell = element('th');
    cell.scope = 'col';
    cell.setAttribute('role', 'columnheader');
    const button = element('button', 'sort-button', label);
    button.type = 'button';
    const icon = element('span', 'sort-icon');
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
    button.addEventListener('click', () => {
      sort.direction = sort.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending';
      sort.key = key;
      render();
    });
    cell.append(button);
    header.append(cell);
    headers.set(key, cell);
  }
  card.append(title, table);

  function render() {
    for (const [key, cell] of headers) {
      if (key === sort.key) cell.setAttribute('aria-sort', sort.direction);
      else cell.removeAttribute('aria-sort');
    }
    const sign = sort.direction === 'ascending' ? 1 : -1;
    const sorted = [...cities].sort((a, b) => {
      const alphabetic = a.label.localeCompare(b.label);
      if (sort.key === 'label') return sign * alphabetic;
      const first = a[sort.key];
      const second = b[sort.key];
      const missing = Number(!Number.isFinite(first)) - Number(!Number.isFinite(second));
      return missing || sign * (first - second) || alphabetic;
    });
    body.replaceChildren();
    for (const city of sorted) {
      const row = body.insertRow();
      row.setAttribute('role', 'row');
      const cityName = element('th', '', city.label);
      cityName.scope = 'row';
      cityName.setAttribute('role', 'rowheader');
      row.append(cityName);
      for (const { key, label, format } of columns.slice(1)) {
        const cell = row.insertCell();
        cell.setAttribute('role', 'cell');
        const mobileLabel = element('span', 'city-field-label', label);
        mobileLabel.setAttribute('aria-hidden', 'true');
        cell.append(mobileLabel, element('span', 'city-field-value', format(city[key])));
      }
    }
  }
  render();
  return card;
}

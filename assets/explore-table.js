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
  const header = table.createTHead().insertRow();
  const body = table.createTBody();
  const headers = new Map();
  for (const { key, label } of columns) {
    const cell = element('th');
    cell.scope = 'col';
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
  const hint = element('p', 'table-scroll-hint', 'Scroll across the table to see every column.');
  const viewport = element('div', 'explore-table-scroll');
  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'region');
  viewport.setAttribute('aria-label', 'Scrollable city results');
  viewport.append(table);
  card.append(title, hint, viewport);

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
      const cityName = element('th', '', city.label);
      cityName.scope = 'row';
      row.append(cityName);
      for (const { key, format } of columns.slice(1)) row.insertCell().textContent = format(city[key]);
    }
  }
  render();
  return card;
}

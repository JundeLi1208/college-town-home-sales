import { groups, HIGH, LOW, median } from './analysis.js';
import { bars, dataTable, element } from './charts.js';
import { cityMap } from './city-map.js';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD',
  minimumFractionDigits: 0, maximumFractionDigits: 2 });
const numeric = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const money = value => currency.format(value);
const number = value => numeric.format(value);
const optional = (value, format, unit = '') => Number.isFinite(value) ? `${format(value)}${unit}` : '—';

function options(parent, values, prefix = '') {
  for (const value of values) {
    const option = element('option', '', value);
    option.value = prefix + value;
    parent.append(option);
  }
}

function livingEndpoint(side, root) {
  const id = `#explore-living-${side}`;
  return { input: root.querySelector(id), slider: root.querySelector(`${id}-slider`) };
}

function rangeValue(value, fallback) {
  const parsed = Number(value);
  return value !== null && value !== '' && Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

function summary(rows) {
  return {
    count: rows.length,
    price: median(rows.map(row => row.price)),
    days: median(rows.map(row => row.days).filter(Number.isFinite)),
    miles: median(rows.map(row => row.miles).filter(Number.isFinite))
  };
}

function showSummary(container, result) {
  const entries = [
    ['Qualifying sales', number(result.count)],
    ['Median sale price', optional(result.price, money)],
    ['Median days on market', optional(result.days, number, ' days')],
    ['Median distance to campus', optional(result.miles, number, ' mi')]
  ];
  container.replaceChildren(...entries.map(([label, value]) => {
    const item = element('div');
    item.append(element('dt', '', label), element('dd', '', value));
    return item;
  }));
}

function showResults(container, rows, message) {
  if (message || !rows.length) {
    const status = element('p', 'status', message || 'No sales match these filters. Try widening the ranges or choosing a different location.');
    status.setAttribute('role', 'status');
    container.replaceChildren(status);
    return;
  }
  const cities = Array.from(groups(rows, 'city'), ([label, sales]) => ({
    label, ...summary(sales)
  })).sort((a, b) => b.price - a.price || a.label.localeCompare(b.label));
  const years = Array.from(groups(rows.filter(row => row.year), 'year'), ([label, sales]) => ({
    label, value: sales.length
  })).sort((a, b) => a.label.localeCompare(b.label));
  const charts = element('div', 'explore-charts');
  charts.append(bars('Median sale price by city', cities.map(city => ({ ...city, value: city.price })), money));
  if (years.length) charts.append(bars('Closed sales by year', years, number));
  const table = dataTable(['City', 'Sales', 'Median price', 'Median days', 'Median distance'],
    cities.map(row => [row.label, number(row.count), money(row.price),
      optional(row.days, number), optional(row.miles, number, ' mi')]));
  table.open = true;
  table.querySelector('summary').textContent = 'City results table';
  container.replaceChildren(charts, table);
}

export function setupExplore(rows, valid) {
  const root = document.querySelector('#explore');
  const form = root.querySelector('form');
  const { area, year, beds, basement, priceMin, priceMax } = form.elements;
  const selectors = { area, year, beds, basement };
  const prices = { priceMin, priceMax };
  const living = { low: livingEndpoint('min', root), high: livingEndpoint('max', root) };
  const stats = root.querySelector('#explore-stats');
  const results = root.querySelector('#explore-results');
  const selectionText = root.querySelector('#explore-map-selection');
  const clearCity = root.querySelector('#explore-clear-city');
  const feedback = root.querySelector('#explore-feedback');
  const observedMax = valid.reduce((max, row) => Number.isFinite(row.living) ? Math.max(max, row.living) : max, 0);
  const defaults = { area: '', year: '', beds: '', basement: '', priceMin: String(LOW),
    priceMax: String(HIGH), livingMin: '0', livingMax: String(observedMax) };

  for (const [select, caption] of [[area, 'All locations'], [year, 'All years'], [beds, 'Any bedroom count']]) {
    select.append(element('option', '', caption));
    select.options[0].value = '';
  }
  for (const [key, label] of [['campus', 'Campus areas'], ['city', 'Cities']]) {
    const list = element('optgroup');
    list.label = label;
    options(list, [...groups(rows, key).keys()].sort(), `${key}:`);
    area.append(list);
  }
  options(year, [...new Set(rows.map(row => row.year).filter(Boolean))].sort().reverse());
  options(beds, [...new Set(rows.map(row => row.beds).filter(Number.isFinite))].sort((a, b) => a - b));

  let low = 0;
  let high = observedMax;
  const updateMapSelection = cityMap(root.querySelector('#explore-map'), rows, city => {
    area.value = `city:${city}`;
    render();
  });

  function syncRange() {
    const ceiling = Math.max(1, observedMax, high);
    for (const [key, value] of [['low', low], ['high', high]]) {
      const { slider, input } = living[key];
      slider.max = ceiling;
      slider.value = value;
      if (input.valueAsNumber !== value) input.value = value;
    }
  }

  function restore(params) {
    for (const [key, select] of Object.entries(selectors)) {
      const stored = params.get(key);
      select.value = Array.from(select.options).some(option => option.value === stored) ? stored : defaults[key];
    }
    for (const [key, input] of Object.entries(prices)) {
      input.value = params.get(key) ?? defaults[key];
    }
    low = rangeValue(params.get('livingMin'), 0);
    high = Math.max(low, rangeValue(params.get('livingMax'), observedMax));
    syncRange();
  }

  function save() {
    const url = new URL(location.href);
    const values = {
      area: area.value, year: year.value, beds: beds.value, basement: basement.value,
      priceMin: priceMin.value, priceMax: priceMax.value, livingMin: String(low), livingMax: String(high)
    };
    for (const [key, value] of Object.entries(values)) {
      if (value === defaults[key]) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    return url;
  }

  function render() {
    save();
    feedback.textContent = '';
    const [scope, name] = area.value.split(':');
    const selected = scope === 'city' ? name : '';
    updateMapSelection(selected);
    clearCity.hidden = !selected;
    selectionText.textContent = selected ? `Selected city: ${selected}` : 'Select a dot to filter to that city.';
    const minimum = priceMin.value === '' ? LOW : priceMin.valueAsNumber;
    const maximum = priceMax.value === '' ? HIGH : priceMax.valueAsNumber;
    const validRange = !priceMin.validity.badInput && !priceMax.validity.badInput && minimum <= maximum;
    const usesLiving = low > 0 || high < observedMax;
    const matches = validRange ? valid.filter(row => (
      (!scope || row[scope] === name)
      && (!year.value || row.year === year.value)
      && (!beds.value || row.beds === Number(beds.value))
      && (!basement.value || row.basement === basement.value)
      && row.price >= minimum && row.price <= maximum
      && (!usesLiving || (row.living > 0 && row.living >= low && row.living <= high))
    )) : [];
    showSummary(stats, summary(matches));
    showResults(results, matches, validRange ? '' : 'Enter a minimum price at or below the maximum price.');
  }

  for (const [key, { input, slider }] of Object.entries(living)) {
    function updateRange(event) {
      const value = rangeValue(event.target.value, null);
      if (value === null) return;
      if (key === 'low') {
        low = value;
        high = Math.max(low, high);
      } else {
        high = value;
        low = Math.min(low, high);
      }
      syncRange();
      render();
    }
    input.addEventListener('input', updateRange);
    input.addEventListener('blur', syncRange);
    slider.addEventListener('input', updateRange);
  }
  form.addEventListener('submit', event => event.preventDefault());
  for (const input of [...Object.values(selectors), ...Object.values(prices)]) {
    input.addEventListener('input', render);
  }
  root.querySelector('#explore-reset').addEventListener('click', () => {
    restore(new URLSearchParams());
    render();
  });
  clearCity.addEventListener('click', () => {
    area.focus();
    area.value = '';
    render();
  });
  root.querySelector('#explore-share').addEventListener('click', async () => {
    const url = save();
    url.hash = 'explore';
    try {
      await navigator.clipboard.writeText(url.href);
      feedback.textContent = 'Filter link copied.';
    } catch {
      history.replaceState(history.state, '', url);
      feedback.textContent = 'Your filters are saved in the address bar. Copy that address to share them.';
    }
  });
  window.addEventListener('popstate', () => {
    restore(new URLSearchParams(location.search));
    render();
  });

  restore(new URLSearchParams(location.search));
  render();
  root.hidden = false;
  if (location.hash === '#explore') root.scrollIntoView();
}

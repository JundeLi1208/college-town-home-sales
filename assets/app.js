import { fixedAnalysis, groups, median, readCsv, summarize, validPrice } from './analysis.js';
import { bars, columns, dataTable, element, rankChart } from './charts.js';
import { setupExplore } from './explore.js';
import { setupComparison } from './compare.js';
import { showInsights } from './insights.js';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD',
  minimumFractionDigits: 0, maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 6 });
const numeric = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const money = value => currency.format(value);
const pct = value => percent.format(value);
const number = value => numeric.format(value);
const sales = value => `${number(value)} ${value === 1 ? 'sale' : 'sales'}`;
const days = value => `${number(value)} ${value === 1 ? 'day' : 'days'}`;
const names = values => new Intl.ListFormat('en-US').format(values);
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'];

const questions = [
  ['Where are median sale prices highest?', 'Valid-price sales, grouped by city and state.'],
  ['Where does the mean exceed the median the most?', 'All recorded sale prices. The gap is measured relative to the median.'],
  ['How does the valid-price rule change city rankings?', 'Cities ranked by mean sale price in each scope.'],
  ['How did median prices change from 2024 to 2025?', 'Valid-price sales, grouped by campus area and closing year.'],
  ['Which campus markets move fastest?', 'Valid-price sales with both a listing date and a contract date.'],
  ['Which campus areas have the highest and lowest property tax burdens?', 'Total annual tax divided by total sale price for the same eligible sales. Taxes must be positive and below 10% of the sale price.'],
  ['Which city has the lowest median price for this bedroom count?', 'Valid-price sales with exactly the selected number of bedrooms.'],
  ['Which city moves fastest in this price range?', 'Both endpoints are inclusive. Sales must have a valid price and both dates.'],
  ['When do the most homes close in this city and year?', 'Every sale with a closing date counts, regardless of price.'],
  ['How far from campus are homes within this budget?', 'Valid-price sales at or below the budget with at least the selected number of bedrooms.']
];

function section(index) {
  const id = `q${index}`;
  const [title, note] = questions[index - 1];
  const card = element('section', 'question');
  card.id = id;
  card.setAttribute('aria-labelledby', `${id}-title`);
  const heading = element('div', 'question-header');
  const copy = element('div');
  const label = element('h3', '', title);
  label.id = `${id}-title`;
  copy.append(label, element('p', 'note', note));
  heading.append(element('span', 'badge', id.toUpperCase()), copy);
  const controls = element('div', 'controls');
  controls.hidden = index < 7;
  const answer = element('p', 'answer');
  answer.setAttribute('role', 'status');
  const chart = element('div', 'result');
  card.append(heading, controls, answer, chart);
  document.querySelector(index < 7 ? '#fixed' : '#interactive').append(card);
  return { controls, answer, chart };
}

function update(panel, answer, ...charts) {
  panel.answer.textContent = answer;
  panel.chart.replaceChildren(...charts);
}

function sorted(rows, descending = false) {
  return [...rows].sort((a, b) => (descending ? b.value - a.value : a.value - b.value)
    || a.label.localeCompare(b.label));
}

const tied = (rows, value) => rows.filter(row => row.value === value);
const labels = rows => rows.map(row => row.label);

function comparison(panel, rows, {
  title, unit, descending = false, context = '', detail = row => sales(row.count),
  answer, table, horizontal, vertical = 'City and state', highlightOther = () => []
}) {
  if (!rows.length) {
    update(panel, 'No sales match these settings.');
    return;
  }
  const ranked = sorted(rows, descending);
  const winners = tied(ranked, ranked[0].value);
  const details = winners.map(row => `${row.label} (${sales(row.count)})`);
  update(panel, answer ? answer(ranked, winners) :
    `${context}${names(details)} ${winners.length === 1 ? 'has' : 'share'} the ${descending ? 'highest' : 'lowest'} median at ${unit(winners[0].value)}.`,
  bars(title, ranked, unit, { horizontal, vertical, highlights: [...labels(winners), ...highlightOther(ranked)], detail }),
  ...(table ? [table(ranked)] : []));
}

function showFixed(panels, data) {
  comparison(panels[0], data.prices, {
    title: 'Median sale price by city', horizontal: 'Median sale price (USD)', unit: money, descending: true
  });
  comparison(panels[1], data.gaps, {
    title: 'Percentage by which mean sale price exceeds the median', horizontal: 'Mean above median (%)', unit: pct, descending: true,
    detail: row => `${money(row.mean)} mean · ${money(row.median)} median`,
    answer: (_, winners) => winners.map(row =>
      `${row.label} has a mean of ${money(row.mean)} and a median of ${money(row.median)}, a gap of ${pct(row.value)}. High recorded prices, including the city's ${money(row.maximum)} maximum, pull up the mean while the median depends on the middle of the distribution.`).join(' ')
  });
  const moves = data.ranks.filter(row => row.valid && row.valid !== row.all);
  update(panels[2], moves.length ? moves.map(row => {
    const distance = Math.abs(row.valid - row.all);
    return `${row.label} moves ${row.valid < row.all ? 'up' : 'down'} ${distance} ${distance === 1 ? 'position' : 'positions'} (${row.all} → ${row.valid}).`;
  }).join(' ') : 'No cities change rank.',
  rankChart(data.ranks),
  dataTable(['City', 'All-sales rank', 'All-sales mean', 'Valid-price rank', 'Valid-price mean'],
    data.ranks.map(row => [row.label, row.all, money(row.allMean), row.valid ?? '—',
      row.validMean === undefined ? '—' : money(row.validMean)])));
  comparison(panels[3], data.changes, {
    title: 'Change in median sale price by campus area', horizontal: 'Change in median price (%)', vertical: 'Campus area', unit: pct, descending: true,
    highlightOther: rows => labels(rows.filter(row => row.value < 0)),
    detail: row => `${money(row.before)} → ${money(row.after)}`,
    answer: (rows, winners) => {
      const declines = rows.filter(row => row.value < 0);
      const increase = winners[0].value > 0
        ? `Largest increase: ${names(labels(winners))} (${pct(winners[0].value)}).`
        : 'No campus area had an increase.';
      return `${increase} ${declines.length ? `Decreases: ${names(declines.map(row => `${row.label} (${pct(row.value)})`))}.` : 'No campus area had a decrease.'}`;
    }
  });
  comparison(panels[4], data.days, {
    title: 'Median days on market by campus area', horizontal: 'Median time on market (days)', vertical: 'Campus area', unit: days,
    highlightOther: rows => labels(tied(rows, rows.at(-1).value)),
    answer: (rows, fastest) => {
      const slowest = tied(rows, rows.at(-1).value);
      return `Fastest: ${names(labels(fastest))} at ${days(fastest[0].value)}. Slowest: ${names(labels(slowest))} at ${days(slowest[0].value)}.`;
    }
  });
  comparison(panels[5], data.taxes, {
    title: 'Annual property tax as a share of sale price by campus area', horizontal: 'Tax burden (%)', vertical: 'Campus area', unit: pct, descending: true,
    highlightOther: rows => labels(tied(rows, rows.at(-1).value)),
    answer: (rows, highest) => {
      const lowest = tied(rows, rows.at(-1).value);
      const describe = row => `${row.label} at ${pct(row.value)} (${money(row.tax)} in taxes on ${money(row.price)} in sales)`;
      return `Highest: ${names(highest.map(describe))}. Lowest: ${names(lowest.map(describe))}.`;
    },
    table: rows => dataTable(['Campus area', 'Annual tax total', 'Sale price total', 'Tax share', 'Sales'],
      rows.map(row => [row.label, money(row.tax), money(row.price), pct(row.value), number(row.count)]))
  });
}

function control(panel, id, caption, values, selected) {
  const label = element('label', '', caption);
  const input = element(values ? 'select' : 'input');
  input.id = id;
  label.htmlFor = id;
  if (values) {
    for (const value of values) {
      const option = element('option', '', value);
      option.value = value;
      input.append(option);
    }
    input.value = values.includes(selected) ? selected : values[0];
  } else {
    input.type = 'number';
    input.step = 'any';
    input.value = selected;
  }
  label.append(input);
  panel.controls.append(label);
  return input;
}

function listen(panel, render) {
  panel.controls.addEventListener('input', render);
  render();
}

function showInteractive([q7, q8, q9, q10], rows, valid) {
  const bedrooms = [...new Set(valid.map(row => row.beds).filter(Number.isFinite))].sort((a, b) => a - b);
  const beds = control(q7, 'bedrooms', 'Exact bedrooms', bedrooms, 3);
  listen(q7, () => {
    const matches = valid.filter(row => row.beds === Number(beds.value));
    const size = `${beds.value} ${beds.value === '1' ? 'bedroom' : 'bedrooms'}`;
    comparison(q7, summarize(matches, 'city', 'price'), {
      title: `Median sale price by city · ${size}`, context: `With ${size}, `, horizontal: 'Median sale price (USD)', unit: money
    });
  });

  const minimum = control(q8, 'min-price', 'Minimum price ($)', null, 200_000);
  const maximum = control(q8, 'max-price', 'Maximum price ($)', null, 400_000);
  listen(q8, () => {
    const low = minimum.valueAsNumber;
    const high = maximum.valueAsNumber;
    if (!Number.isFinite(low) || !Number.isFinite(high) || low > high) {
      update(q8, 'Enter both prices with the minimum at or below the maximum.');
      return;
    }
    const matches = valid.filter(row => row.price >= low && row.price <= high && Number.isFinite(row.days));
    comparison(q8, summarize(matches, 'city', 'days'), {
      title: `Median days on market by city · ${money(low)} to ${money(high)}`, horizontal: 'Median time on market (days)', unit: days,
      context: `From ${money(low)} to ${money(high)}, `
    });
  });

  const dated = rows.filter(row => row.year && row.month >= 1 && row.month <= 12);
  const cities = groups(dated, 'city');
  const years = [...new Set(dated.map(row => row.year))].sort().reverse();
  const city = control(q9, 'sale-city', 'City, state', [...cities.keys()].sort(), 'Champaign, IL');
  const year = control(q9, 'sale-year', 'Closing year', years, '2025');
  listen(q9, () => {
    const counts = months.map(month => ({ label: month, value: 0 }));
    for (const row of cities.get(city.value) ?? []) {
      if (row.year === year.value) counts[row.month - 1].value++;
    }
    const total = counts.reduce((sum, row) => sum + row.value, 0);
    const peak = Math.max(...counts.map(row => row.value));
    const leaders = tied(counts, peak);
    const answer = total ? `${city.value} recorded ${sales(total)} in ${year.value}. ${names(labels(leaders))} ${leaders.length === 1 ? 'had' : 'tied for'} the most, with ${sales(peak)}${leaders.length > 1 ? ' each' : ''}.`
      : `No sales were recorded in ${city.value} in ${year.value}.`;
    update(q9, answer,
      columns('Closed sales by month', counts.map(row => ({ ...row, fullLabel: row.label, label: row.label.slice(0, 3) })),
        { horizontal: 'Closing month', highlight: row => total > 0 && row.value === peak }),
      dataTable(['Month', 'Closed sales'], counts.map(row => [row.label, number(row.value)])));
  });

  const campuses = groups(valid, 'campus');
  const campus = control(q10, 'campus', 'Campus area', [...campuses.keys()].sort(), 'University of Illinois Urbana-Champaign');
  const budget = control(q10, 'budget', 'Maximum budget ($)', null, 400_000);
  const minimumBeds = control(q10, 'minimum-beds', 'Minimum bedrooms', null, 3);
  minimumBeds.step = '1';
  minimumBeds.min = '0';
  listen(q10, () => {
    const max = budget.valueAsNumber;
    if (!Number.isFinite(max)) {
      update(q10, 'Enter a maximum budget.');
      return;
    }
    const bedCount = minimumBeds.valueAsNumber;
    if (!Number.isInteger(bedCount) || bedCount < 0) {
      update(q10, 'Enter a nonnegative whole number of bedrooms.');
      return;
    }
    const matches = (campuses.get(campus.value) ?? []).filter(row => row.price <= max && row.beds >= bedCount);
    const distances = matches.map(row => row.miles).filter(Number.isFinite);
    if (!matches.length) {
      update(q10, 'No sales match this campus area, budget, and bedroom minimum.');
      return;
    }
    const scope = `${sales(matches.length)} near ${campus.value} closed at or below ${money(max)} with at least ${minimumBeds.value} bedrooms.`;
    if (!distances.length) {
      update(q10, `${scope} No campus distances were recorded.`);
      return;
    }
    const buckets = Array.from({ length: 8 }, (_, i) => ({
      label: i === 7 ? '14+' : `${i * 2}–<${i * 2 + 2}`, value: 0
    }));
    for (const distance of distances) buckets[Math.min(7, Math.floor(distance / 2))].value++;
    const basis = distances.length === matches.length ? '' : ` based on ${sales(distances.length)} with a recorded distance`;
    update(q10, `${scope} Median distance was ${number(median(distances))} miles${basis}.`,
      columns('Distance distribution · sales by mile range', buckets, { horizontal: 'Distance to campus (mi)', histogram: true }));
  });
}

function setupTheme() {
  const button = document.querySelector('#theme');
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try { choice = localStorage.getItem('home-sales-theme'); } catch { /* Storage is optional. */ }
  const apply = () => {
    const dark = choice ? choice === 'dark' : preference.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    button.setAttribute('aria-pressed', String(dark));
  };
  button.addEventListener('click', () => {
    choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('home-sales-theme', choice); } catch { /* Storage is optional. */ }
    apply();
  });
  preference.addEventListener('change', apply);
  apply();
}

async function load() {
  const status = document.querySelector('#status');
  try {
    const response = await fetch(new URL('../data/college_town_home_sales.csv', import.meta.url));
    if (!response.ok) throw new Error(`CSV request failed (${response.status})`);
    const rows = readCsv(await response.text());
    if (!rows.length) {
      status.textContent = 'The dataset contains no sales.';
      return;
    }
    const valid = rows.filter(validPrice);
    const stats = document.querySelector('#stats');
    for (const [value, label] of [[rows.length, 'Recorded sales'], [valid.length, 'Valid-price sales'],
      [groups(rows, 'city').size, 'Cities and towns'], [groups(rows, 'campus').size, 'Campus areas']]) {
      const item = element('div');
      item.append(element('strong', '', number(value)), element('span', '', label));
      stats.append(item);
    }
    const panels = questions.map((_, index) => section(index + 1));
    const analysis = fixedAnalysis(rows, valid);
    showFixed(panels.slice(0, 6), analysis);
    showInteractive(panels.slice(6), rows, valid);
    stats.hidden = false;
    document.querySelector('#report').hidden = false;
    status.hidden = true;
    setupComparison(valid);
    showInsights(rows, valid, analysis);
    setupExplore(rows, valid);
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch (error) {
    status.textContent = 'The home-sales data could not be loaded. Reload the page to try again, or download the original CSV below.';
    console.error(error);
  }
}

setupTheme();
load();

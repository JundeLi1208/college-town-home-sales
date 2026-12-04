export function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function figure(title) {
  const chart = element('figure', 'chart');
  chart.append(element('figcaption', '', title));
  return chart;
}

export function bars(title, data, format, highlights = [], detail) {
  const chart = figure(title);
  const list = element('ul', 'bar-list');
  const signed = data.some(row => row.value < 0);
  const scale = Math.max(...data.map(row => Math.abs(row.value)), Number.EPSILON);
  for (const row of data) {
    const selected = highlights.includes(row.label);
    const item = element('li', selected ? 'bar-row highlight' : 'bar-row');
    const track = element('span', signed ? 'track signed' : 'track');
    track.setAttribute('aria-hidden', 'true');
    const mark = element('span', row.value < 0 ? 'fill negative' : 'fill');
    const width = Math.abs(row.value) / scale * (signed ? 50 : 100);
    mark.style.width = `${width}%`;
    mark.style.left = `${signed ? 50 - (row.value < 0 ? width : 0) : 0}%`;
    track.append(mark);
    const text = element('span', 'bar-value', format(row.value));
    if (detail) text.append(element('small', '', detail(row)));
    item.append(element('span', 'bar-label', row.label), track, text);
    list.append(item);
  }
  chart.append(list);
  return chart;
}

export function rankChart(data) {
  const chart = figure('Mean price ranks · 1 is highest');
  chart.append(element('p', 'chart-key', '○ All sales   ● Valid-price sales'));
  const list = element('ul', 'bar-list');
  const farthest = Math.max(2, ...data.map(row => Math.max(row.all, row.valid ?? 1)));
  const position = rank => (rank - 1) / (farthest - 1) * 100;
  for (const row of data) {
    const item = element('li', 'bar-row');
    const track = element('span', 'rank-track');
    track.setAttribute('aria-hidden', 'true');
    const first = position(row.all);
    const all = element('span', 'rank-dot all');
    all.style.left = `${first}%`;
    if (row.valid !== undefined) {
      const last = position(row.valid);
      const line = element('span', 'rank-line');
      line.style.left = `${Math.min(first, last)}%`;
      line.style.width = `${Math.abs(last - first)}%`;
      const valid = element('span', 'rank-dot valid');
      valid.style.left = `${last}%`;
      track.append(line, valid);
    }
    track.append(all);
    item.append(element('span', 'bar-label', row.label), track,
      element('span', 'bar-value', `${row.all} → ${row.valid ?? '—'}`));
    list.append(item);
  }
  chart.append(list);
  return chart;
}

export function columns(title, data, { histogram = false, highlight = () => false } = {}) {
  const chart = figure(title);
  const plot = element('ul', histogram ? 'columns histogram' : 'columns');
  plot.style.setProperty('--columns', data.length);
  const scale = Math.max(1, ...data.map(row => row.value));
  for (const row of data) {
    const item = element('li', highlight(row) ? 'highlight' : '');
    const track = element('span', 'column-track');
    track.setAttribute('aria-hidden', 'true');
    const mark = element('span', 'column-fill');
    mark.style.height = `${row.value / scale * 100}%`;
    track.append(mark);
    item.append(element('span', 'column-value', String(row.value)), track,
      element('span', 'column-label', row.label));
    plot.append(item);
  }
  chart.append(plot);
  return chart;
}

export function dataTable(headers, rows) {
  const details = element('details', 'data-table');
  details.append(element('summary', '', 'View data table'));
  const wrapper = element('div', 'table-scroll');
  const table = element('table');
  const head = table.createTHead().insertRow();
  for (const header of headers) {
    const cell = element('th', '', header);
    cell.scope = 'col';
    head.append(cell);
  }
  const body = table.createTBody();
  for (const [label, ...values] of rows) {
    const row = body.insertRow();
    const name = element('th', '', label);
    name.scope = 'row';
    row.append(name);
    for (const value of values) row.insertCell().textContent = value;
  }
  wrapper.append(table);
  details.append(wrapper);
  return details;
}

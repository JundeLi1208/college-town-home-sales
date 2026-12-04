export const LOW = 10_000;
export const HIGH = 5_000_000;

export function readCsv(source) {
  const records = [];
  let record = [];
  let field = '';
  let quoted = false;
  const input = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  for (let i = 0; i <= input.length; i++) {
    const character = input[i] ?? '\n';
    if (character === '"') {
      if (quoted && input[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && (character === ',' || character === '\n')) {
      record.push(field);
      field = '';
      if (character === '\n') {
        if (record.some(Boolean)) records.push(record);
        record = [];
      }
    } else {
      field += character;
    }
  }
  const header = records.shift() ?? [];
  const names = ['listing_id', 'city', 'state', 'university', 'sale_price', 'sale_date',
    'list_date', 'contract_date', 'beds', 'tax_annual_amount', 'miles_to_campus'];
  const positions = names.map(name => header.indexOf(name));
  const explorePositions = ['latitude', 'longitude', 'living_area_sqft', 'has_basement']
    .map(name => header.indexOf(name));
  if (quoted || positions.includes(-1) || records.some(row => row.length !== header.length)) {
    throw new Error('Invalid sales CSV');
  }
  const ids = new Set();
  return records.map(row => {
    const [id, city, state, campus, price, sold, listed, contracted, beds, tax, miles] =
      positions.map(position => row[position]);
    const [latitude, longitude, living, basement] = explorePositions.map(position => row[position] ?? '');
    if (!id || ids.has(id)) throw new Error('Invalid listing ID');
    ids.add(id);
    return {
      city: `${city}, ${state}`, campus, price: parseNumber(price), beds: parseNumber(beds),
      year: sold.slice(0, 4), month: Number(sold.slice(5, 7)),
      days: listed && contracted ? (Date.parse(contracted) - Date.parse(listed)) / 86_400_000 : NaN,
      tax: parseNumber(tax), miles: parseNumber(miles),
      latitude: parseNumber(latitude), longitude: parseNumber(longitude), living: parseNumber(living),
      basement: { '1': 'yes', '0': 'no' }[basement] ?? 'unknown'
    };
  });
}

function parseNumber(value) {
  return value.trim() === '' ? NaN : Number(value);
}

export const validPrice = row => row.price >= LOW && row.price <= HIGH;
export const sum = values => values.reduce((total, value) => total + value, 0);
const mean = values => sum(values) / values.length;

export function median(values) {
  const ordered = [...values].sort((a, b) => a - b);
  const middle = Math.floor(ordered.length / 2);
  return ordered.length % 2 ? ordered[middle] : (ordered[middle - 1] + ordered[middle]) / 2;
}

export function groups(rows, key) {
  const result = new Map();
  for (const row of rows) {
    const name = row[key];
    if (!result.has(name)) result.set(name, []);
    result.get(name).push(row);
  }
  return result;
}

export function summarize(rows, key, metric) {
  return Array.from(groups(rows, key), ([label, members]) => ({
    label, count: members.length, value: median(members.map(row => row[metric]))
  }));
}

function meansByCity(rows) {
  const cities = Array.from(groups(rows, 'city'), ([label, members]) => {
    const prices = members.map(row => row.price);
    return {
      label, mean: mean(prices), median: median(prices),
      maximum: Math.max(...prices), count: prices.length
    };
  }).sort((a, b) => b.mean - a.mean || a.label.localeCompare(b.label));
  let rank = 1;
  return new Map(cities.map((city, index) => {
    if (index && city.mean !== cities[index - 1].mean) rank = index + 1;
    return [city.label, { ...city, rank }];
  }));
}

export function fixedAnalysis(rows, valid) {
  const allCities = meansByCity(rows);
  const validCities = meansByCity(valid);
  return {
    prices: summarize(valid, 'city', 'price'),
    gaps: Array.from(allCities.values(), city => ({
      ...city, value: (city.mean - city.median) / city.median
    })).filter(city => Number.isFinite(city.value)),
    ranks: Array.from(allCities.values(), city => ({
      label: city.label, all: city.rank, allMean: city.mean,
      valid: validCities.get(city.label)?.rank, validMean: validCities.get(city.label)?.mean
    })),
    changes: Array.from(groups(valid, 'campus'), ([label, members]) => {
      const before = median(members.filter(row => row.year === '2024').map(row => row.price));
      const after = median(members.filter(row => row.year === '2025').map(row => row.price));
      return { label, before, after, value: (after - before) / before };
    }).filter(campus => Number.isFinite(campus.value)),
    days: summarize(valid.filter(row => Number.isFinite(row.days)), 'campus', 'days'),
    taxes: Array.from(groups(valid.filter(row => row.tax > 0 && row.tax * 10 < row.price), 'campus'),
      ([label, members]) => {
        const tax = sum(members.map(row => row.tax));
        const price = sum(members.map(row => row.price));
        return { label, tax, price, count: members.length, value: tax / price };
      })
  };
}

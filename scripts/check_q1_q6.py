"""Independently calculate the fixed Q1–Q6 results and P1 price comparison from the original CSV."""

import csv
from collections import defaultdict
from datetime import date
from fractions import Fraction
from pathlib import Path
from statistics import median

csv_path = Path(__file__).resolve().parents[1] / 'data' / 'college_town_home_sales.csv'
with csv_path.open(newline='', encoding='utf-8-sig') as source:
    sales = list(csv.DictReader(source))
assert len({r['listing_id'] for r in sales}) == len(sales)
for r in sales:
    r['price'] = int(r['sale_price'])
    r['place'] = r['city'], r['state']

valid = [r for r in sales if 10_000 <= r['price'] <= 5_000_000]
def group(rows, key, value):
    result = defaultdict(list)
    for r in rows:
        result[r[key]].append(value(r))
    return result

def means(groups):
    return {k: Fraction(sum(v), len(v)) for k, v in groups.items()}

def ranks(values):
    return {k: 1 + sum(x > v for x in values.values()) for k, v in values.items()}

def show(title, data):
    print(title)
    for key, value in sorted(data.items()):
        print(key, value)
    print()

price = lambda r: r['price']
cities = group(sales, 'place', price)
valid_cities = group(valid, 'place', price)
all_means = means(cities)
valid_means = means(valid_cities)
print('Total and valid', len(sales), len(valid))
show('Q1 valid-price city median and count', {k: (median(v), len(v)) for k, v in valid_cities.items()})
show('Q2 all-row city mean, median, percent gap and maximum', {
    k: (float(all_means[k]), median(v), float((all_means[k] / median(v) - 1) * 100), max(v))
    for k, v in cities.items()
})
before, after = ranks(all_means), ranks(valid_means)
show('Q3 all-row rank, valid rank, all-row mean, valid mean', {
    k: (before[k], after[k], float(all_means[k]), float(valid_means[k])) for k in before
})
year_groups = [
    group((r for r in valid if r['sale_date'].startswith(year)), 'university', price)
    for year in ('2024', '2025')
]
show('Q4 campus 2024 median, 2025 median and percent change', {
    k: (median(v), median(year_groups[1][k]), (median(year_groups[1][k]) / median(v) - 1) * 100)
    for k, v in year_groups[0].items()
})
days = group((r for r in valid if r['contract_date'] and r['list_date']), 'university',
             lambda r: (date.fromisoformat(r['contract_date']) - date.fromisoformat(r['list_date'])).days)
show('Q5 campus median days and count', {k: (median(v), len(v)) for k, v in days.items()})
taxes = [(r, Fraction(r['tax_annual_amount'])) for r in valid if r['tax_annual_amount']]
aggregate = defaultdict(list)
for r, tax in taxes:
    if 0 < tax * 10 < r['price']:
        aggregate[r['university']].append((tax, r['price']))
show('Q6 aggregate ratio total tax, total price, percentage and count', {
    k: (float(sum(t for t, p in v)), sum(p for t, p in v),
        float(100 * sum(t for t, p in v) / sum(p for t, p in v)), len(v))
    for k, v in aggregate.items()
})

athens = 'Athens', 'GA'
print('P1 prices below minimum and above maximum',
      sum(r['price'] < 10_000 for r in sales), sum(r['price'] > 5_000_000 for r in sales))
show('P1 Athens count, mean, median, percent gap, and rank', {
    scope: (len(prices), float(average), median(prices), float((average / median(prices) - 1) * 100), rank)
    for scope, prices, average, rank in [
        ('All sales', cities[athens], all_means[athens], before[athens]),
        ('Valid prices', valid_cities[athens], valid_means[athens], after[athens]),
    ]
})

import { describe, it, expect } from 'vitest'
import { processData, summariseData, formatLabel } from './parseFile'

describe('processData', () => {
  it('classifies a numeric column correctly', () => {
    const rows = [{ price: 10 }, { price: 20 }, { price: 30 }, { price: 20 }]
    const result = processData(rows)
    const price = result.colMeta.find(c => c.col === 'price')
    expect(price.isNumeric).toBe(true)
    expect(price.sum).toBe(80)
    expect(price.avg).toBe(20)
  })

  it('cleans currency/percent formatting before treating a column as numeric', () => {
    // repeated values so the uniqueness ratio stays below the ID-detection threshold
    const rows = [{ revenue: '$1,200.50' }, { revenue: '$800' }, { revenue: '$800' }, { revenue: '$800' }]
    const result = processData(rows)
    const revenue = result.colMeta.find(c => c.col === 'revenue')
    expect(revenue.isNumeric).toBe(true)
    expect(revenue.sum).toBeCloseTo(3600.5)
  })

  it('treats a small all-unique numeric column as a real metric, not an ID', () => {
    // a genuinely all-distinct column like this (e.g. order amounts) is common
    // and should NOT be misclassified as an ID just because nothing repeats —
    // only sequential runs or identifier-sized numbers should be excluded
    const result = processData([{ price: 10 }, { price: 20 }])
    const price = result.colMeta.find(c => c.col === 'price')
    expect(price.isNumeric).toBe(true)
  })

  it('classifies a low-cardinality text column as categorical', () => {
    const rows = Array.from({ length: 10 }, (_, i) => ({ region: i % 2 === 0 ? 'North' : 'South' }))
    const result = processData(rows)
    const region = result.colMeta.find(c => c.col === 'region')
    expect(region.isCategorical).toBe(true)
    expect(region.isNumeric).toBe(false)
  })

  it('treats a fully-unique numeric column as an ID, not a numeric metric', () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({ id: i + 1 }))
    const result = processData(rows)
    const id = result.colMeta.find(c => c.col === 'id')
    expect(id.isNumeric).toBe(false)
  })

  it('detects a date column', () => {
    const result = processData([{ signup: '2026-01-01' }, { signup: '2026-02-15' }])
    const signup = result.colMeta.find(c => c.col === 'signup')
    expect(signup.isDate).toBe(true)
  })

  it('does not misclassify a currency column as a date (Date.parse is too lenient to trust alone)', () => {
    // Date.parse("$800") actually succeeds in JS (misreads it as a year) — a bare
    // date-detection check would wrongly classify this column as dates, not money
    const rows = [{ revenue: '$800' }, { revenue: '$800' }, { revenue: '$1,200.50' }, { revenue: '$800' }]
    const result = processData(rows)
    const revenue = result.colMeta.find(c => c.col === 'revenue')
    expect(revenue.isDate).toBe(false)
    expect(revenue.isNumeric).toBe(true)
  })

  it('treats a bucket/range label column as categorical, not numeric', () => {
    // "50% - 60%" etc — parseFloat alone would silently read the leading "50"
    // and average meaningless partial numbers instead of leaving this as a category
    const rows = [
      { bracket: '50% - 60%' }, { bracket: '50% - 60%' }, { bracket: '60% - 70%' },
      { bracket: '60% - 70%' }, { bracket: 'Below 50%' }, { bracket: 'Below 50%' },
    ]
    const result = processData(rows)
    const bracket = result.colMeta.find(c => c.col === 'bracket')
    expect(bracket.isNumeric).toBe(false)
    expect(bracket.isCategorical).toBe(true)
  })

  it('understands ₹ (rupee) formatted amounts', () => {
    const rows = [{ amount: '₹1,200' }, { amount: '₹899' }, { amount: '₹899' }, { amount: '₹450' }]
    const result = processData(rows)
    const amount = result.colMeta.find(c => c.col === 'amount')
    expect(amount.isNumeric).toBe(true)
    expect(amount.sum).toBeCloseTo(3448)
  })

  it('suppresses extreme outliers from numeric aggregates when there is enough data', () => {
    // 11 normal values around 10, plus one wild outlier (1000)
    const rows = [...Array(11)].map(() => ({ v: 10 })).concat([{ v: 1000 }])
    const result = processData(rows)
    const v = result.colMeta.find(c => c.col === 'v')
    expect(v.max).toBe(10) // the 1000 outlier should be filtered out of min/max/avg
  })

  it('renames headerless Excel columns (__EMPTY_N) to Column A, B, C…', () => {
    const result = processData([{ __EMPTY: 'x', __EMPTY_1: 'y' }])
    expect(result.columns).toEqual(['Column A', 'Column B'])
  })

  it('throws on an empty dataset', () => {
    expect(() => processData([])).toThrow('The file appears to be empty.')
  })
})

describe('formatLabel', () => {
  it('converts snake_case to Title Case', () => {
    expect(formatLabel('total_revenue')).toBe('Total Revenue')
  })

  it('converts kebab-case to Title Case', () => {
    expect(formatLabel('unit-price')).toBe('Unit Price')
  })

  it('returns an empty string for falsy input', () => {
    expect(formatLabel('')).toBe('')
    expect(formatLabel(null)).toBe('')
  })
})

describe('summariseData', () => {
  it('builds metrics from numeric columns', () => {
    const rows = [
      { category: 'A', price: 10 }, { category: 'B', price: 20 },
      { category: 'A', price: 10 }, { category: 'B', price: 20 },
    ]
    const parsed = processData(rows)
    const summary = summariseData(parsed)
    expect(summary.metrics.length).toBeGreaterThan(0)
    expect(summary.metrics[0].label).toBe('Price')
  })

  it('builds grouped bar data from a categorical + numeric pair', () => {
    const rows = [
      { category: 'A', price: 10 }, { category: 'A', price: 5 },
      { category: 'B', price: 20 }, { category: 'B', price: 20 },
    ]
    const parsed = processData(rows)
    const summary = summariseData(parsed)
    const groupA = summary.barData.find(b => b.name === 'A')
    expect(groupA.value).toBe(15)
  })

  it('returns empty chart arrays when there are no numeric columns', () => {
    const parsed = processData([{ category: 'A' }, { category: 'B' }])
    const summary = summariseData(parsed)
    expect(summary.timeSeriesData).toEqual([])
    expect(summary.scatterData).toEqual([])
  })
})

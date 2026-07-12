import { describe, expect, it } from 'vitest'

import {
  CALCULATION_CONSTANTS,
  calculateKittenFeeding,
  normalizeWeightToKg,
  roundFeedingForDisplay,
} from './feedingCalculator.js'

describe('kitten feeding calculator constants', () => {
  it('protects the RER and growth constants', () => {
    expect(CALCULATION_CONSTANTS.RER_COEFFICIENT).toBe(70)
    expect(CALCULATION_CONSTANTS.BODY_WEIGHT_EXPONENT).toBe(0.75)
    expect(CALCULATION_CONSTANTS.KITTEN_GROWTH_MULTIPLIER).toBe(2.5)
  })
})

describe('normalizeWeightToKg', () => {
  it('keeps kilogram weights unchanged', () => {
    expect(normalizeWeightToKg({ weight: 1.4, unit: 'kg' })).toBe(1.4)
  })

  it('converts pound weights to kilograms', () => {
    expect(normalizeWeightToKg({ weight: 3, unit: 'lb' })).toBeCloseTo(
      3 * CALCULATION_CONSTANTS.POUNDS_TO_KILOGRAMS,
      12,
    )
  })

  it('rejects unsupported units', () => {
    expect(() => normalizeWeightToKg({ weight: 1.4, unit: 'oz' })).toThrow(
      /unit/i,
    )
  })
})

describe('calculateKittenFeeding', () => {
  it('calculates a representative kilogram case with full precision', () => {
    const result = calculateKittenFeeding({
      weight: 1.4,
      unit: 'kg',
      kcalPerCan: 95,
      feedingsPerDay: 4,
    })

    const expectedRer = 70 * Math.pow(1.4, 0.75)
    const expectedDailyKcal = 2.5 * expectedRer
    const expectedCansPerDay = expectedDailyKcal / 95

    expect(result.bodyWeightKg).toBe(1.4)
    expect(result.rer).toBe(expectedRer)
    expect(result.dailyKcal).toBe(expectedDailyKcal)
    expect(result.cansPerDay).toBe(expectedCansPerDay)
    expect(result.cansPerFeeding).toBe(expectedCansPerDay / 4)
  })

  it('normalizes a representative pound case before calculating', () => {
    const result = calculateKittenFeeding({
      weight: 3,
      unit: 'lb',
      kcalPerCan: 95,
      feedingsPerDay: 4,
    })

    expect(result.bodyWeightKg).toBeCloseTo(1.36077711, 10)
  })

  it('agrees for equivalent pound and kilogram inputs', () => {
    const weightLb = 3.25
    const weightKg = weightLb * CALCULATION_CONSTANTS.POUNDS_TO_KILOGRAMS
    const lbResult = calculateKittenFeeding({
      weight: weightLb,
      unit: 'lb',
      kcalPerCan: 112,
      feedingsPerDay: 5,
    })
    const kgResult = calculateKittenFeeding({
      weight: weightKg,
      unit: 'kg',
      kcalPerCan: 112,
      feedingsPerDay: 5,
    })

    expect(lbResult.bodyWeightKg).toBeCloseTo(kgResult.bodyWeightKg, 10)
    expect(lbResult.rer).toBeCloseTo(kgResult.rer, 10)
    expect(lbResult.dailyKcal).toBeCloseTo(kgResult.dailyKcal, 10)
    expect(lbResult.cansPerDay).toBeCloseTo(kgResult.cansPerDay, 10)
    expect(lbResult.cansPerFeeding).toBeCloseTo(kgResult.cansPerFeeding, 10)
  })

  it.each([
    ['weight', { weight: Number.NaN, unit: 'kg', kcalPerCan: 95, feedingsPerDay: 4 }],
    ['weight', { weight: Infinity, unit: 'kg', kcalPerCan: 95, feedingsPerDay: 4 }],
    ['weight', { weight: 0, unit: 'kg', kcalPerCan: 95, feedingsPerDay: 4 }],
    ['weight', { weight: -1, unit: 'kg', kcalPerCan: 95, feedingsPerDay: 4 }],
    ['kcalPerCan', { weight: 1.4, unit: 'kg', kcalPerCan: Number.NaN, feedingsPerDay: 4 }],
    ['kcalPerCan', { weight: 1.4, unit: 'kg', kcalPerCan: Infinity, feedingsPerDay: 4 }],
    ['kcalPerCan', { weight: 1.4, unit: 'kg', kcalPerCan: 0, feedingsPerDay: 4 }],
    ['kcalPerCan', { weight: 1.4, unit: 'kg', kcalPerCan: -95, feedingsPerDay: 4 }],
    ['feedingsPerDay', { weight: 1.4, unit: 'kg', kcalPerCan: 95, feedingsPerDay: Number.NaN }],
    ['feedingsPerDay', { weight: 1.4, unit: 'kg', kcalPerCan: 95, feedingsPerDay: Infinity }],
    ['feedingsPerDay', { weight: 1.4, unit: 'kg', kcalPerCan: 95, feedingsPerDay: 0 }],
    ['feedingsPerDay', { weight: 1.4, unit: 'kg', kcalPerCan: 95, feedingsPerDay: -4 }],
  ])('rejects invalid %s values before returning estimates', (_fieldName, input) => {
    expect(() => calculateKittenFeeding(input)).toThrow()
  })
})

describe('roundFeedingForDisplay', () => {
  it('rounds only display values without mutating the original result', () => {
    const result = calculateKittenFeeding({
      weight: 1.4,
      unit: 'kg',
      kcalPerCan: 95,
      feedingsPerDay: 4,
    })
    const rounded = roundFeedingForDisplay(result)

    expect(rounded).toEqual({
      ...result,
      dailyKcal: Math.round(result.dailyKcal),
      cansPerDay: Math.round(result.cansPerDay * 100) / 100,
      cansPerFeeding: Math.round(result.cansPerFeeding * 100) / 100,
    })
    expect(result.dailyKcal).not.toBe(rounded.dailyKcal)
    expect(result.cansPerDay).not.toBe(rounded.cansPerDay)
    expect(result.cansPerFeeding).not.toBe(rounded.cansPerFeeding)
  })

  it('rounds daily kcal at whole-number boundaries', () => {
    expect(roundFeedingForDisplay({ dailyKcal: 125.49 }).dailyKcal).toBe(125)
    expect(roundFeedingForDisplay({ dailyKcal: 125.5 }).dailyKcal).toBe(126)
  })

  it('rounds can quantities to two decimal places', () => {
    const rounded = roundFeedingForDisplay({
      dailyKcal: 125,
      cansPerDay: 1.234,
      cansPerFeeding: 0.235,
    })

    expect(rounded.cansPerDay).toBe(1.23)
    expect(rounded.cansPerFeeding).toBe(0.24)
  })
})

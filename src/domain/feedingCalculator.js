export const CALCULATION_CONSTANTS = Object.freeze({
  RER_COEFFICIENT: 70,
  BODY_WEIGHT_EXPONENT: 0.75,
  KITTEN_GROWTH_MULTIPLIER: 2.5,
  POUNDS_TO_KILOGRAMS: 0.45359237,
})

const SUPPORTED_UNITS = new Set(['kg', 'lb'])

function assertPositiveFiniteNumber(value, fieldName) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new TypeError(`${fieldName} must be a finite number greater than zero.`)
  }
}

function roundToDecimalPlaces(value, decimalPlaces) {
  const scale = 10 ** decimalPlaces
  return Math.round(value * scale) / scale
}

export function normalizeWeightToKg({ weight, unit }) {
  assertPositiveFiniteNumber(weight, 'weight')

  if (!SUPPORTED_UNITS.has(unit)) {
    throw new TypeError('unit must be either "kg" or "lb".')
  }

  if (unit === 'kg') {
    return weight
  }

  return weight * CALCULATION_CONSTANTS.POUNDS_TO_KILOGRAMS
}

export function calculateKittenFeeding({
  weight,
  unit,
  kcalPerCan,
  feedingsPerDay,
}) {
  const bodyWeightKg = normalizeWeightToKg({ weight, unit })

  assertPositiveFiniteNumber(bodyWeightKg, 'bodyWeightKg')
  assertPositiveFiniteNumber(kcalPerCan, 'kcalPerCan')
  assertPositiveFiniteNumber(feedingsPerDay, 'feedingsPerDay')

  const rer =
    CALCULATION_CONSTANTS.RER_COEFFICIENT *
    Math.pow(bodyWeightKg, CALCULATION_CONSTANTS.BODY_WEIGHT_EXPONENT)
  const dailyKcal = CALCULATION_CONSTANTS.KITTEN_GROWTH_MULTIPLIER * rer
  const cansPerDay = dailyKcal / kcalPerCan
  const cansPerFeeding = cansPerDay / feedingsPerDay

  return {
    bodyWeightKg,
    rer,
    dailyKcal,
    cansPerDay,
    cansPerFeeding,
  }
}

export function roundFeedingForDisplay(result) {
  return {
    ...result,
    dailyKcal: Math.round(result.dailyKcal),
    cansPerDay: roundToDecimalPlaces(result.cansPerDay, 2),
    cansPerFeeding: roundToDecimalPlaces(result.cansPerFeeding, 2),
  }
}

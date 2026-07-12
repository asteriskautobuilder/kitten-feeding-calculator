import '@picocss/pico/css/pico.min.css';
import './styles.css';
import {
  calculateKittenFeeding,
  roundFeedingForDisplay,
} from './domain/feedingCalculator.js'

const form = document.querySelector('#feeding-calculator-form')
const formFeedback = document.querySelector('#form-feedback')
const resultsStatus = document.querySelector('#results-status')
const feedingsInput = document.querySelector('#feedings-per-day')

const outputs = {
  dailyKcal: document.querySelector('#daily-kcal'),
  cansPerDay: document.querySelector('#cans-per-day'),
  cansPerFeeding: document.querySelector('#cans-per-feeding'),
}

function clearResults(statusText = 'Enter values to calculate an estimate.') {
  outputs.dailyKcal.textContent = 'Not calculated'
  outputs.cansPerDay.textContent = 'Not calculated'
  outputs.cansPerFeeding.textContent = 'Not calculated'
  resultsStatus.textContent = statusText
}

function showInvalidState(message) {
  clearResults('Fix the highlighted inputs to calculate a new estimate.')
  formFeedback.textContent = message
}

function readCalculatorValues() {
  const formData = new FormData(form)

  return {
    weight: Number(formData.get('weight')),
    unit: formData.get('unit'),
    kcalPerCan: Number(formData.get('kcalPerCan')),
    feedingsPerDay: Number(formData.get('feedingsPerDay')),
  }
}

function validateFeedingsPerDay(feedingsPerDay) {
  const min = Number(feedingsInput.min)
  const max = Number(feedingsInput.max)

  if (!Number.isInteger(feedingsPerDay)) {
    return 'Feedings per day must be a whole number.'
  }

  if (feedingsPerDay < min || feedingsPerDay > max) {
    return `Feedings per day must be between ${min} and ${max}.`
  }

  return ''
}

form.addEventListener('submit', (event) => {
  event.preventDefault()

  formFeedback.textContent = ''
  feedingsInput.setCustomValidity('')

  if (!form.checkValidity()) {
    showInvalidState('Enter positive values in each required field.')
    form.reportValidity()
    return
  }

  const calculatorValues = readCalculatorValues()
  const feedingsError = validateFeedingsPerDay(calculatorValues.feedingsPerDay)

  if (feedingsError) {
    feedingsInput.setCustomValidity(feedingsError)
    showInvalidState(feedingsError)
    form.reportValidity()
    return
  }

  try {
    const result = roundFeedingForDisplay(
      calculateKittenFeeding(calculatorValues),
    )

    outputs.dailyKcal.textContent = `${result.dailyKcal} kcal`
    outputs.cansPerDay.textContent = result.cansPerDay
    outputs.cansPerFeeding.textContent = result.cansPerFeeding
    resultsStatus.textContent = 'Estimate updated.'
  } catch (error) {
    showInvalidState('Check the values and try the calculation again.')
  }
})

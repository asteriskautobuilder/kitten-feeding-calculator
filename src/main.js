import '@picocss/pico/css/pico.min.css';
import './styles.css';
import { initializeTheme } from './theme.js'
import {
  calculateKittenFeeding,
  roundFeedingForDisplay,
} from './domain/feedingCalculator.js'

initializeTheme()

const form = document.querySelector('#feeding-calculator-form')
const formFeedback = document.querySelector('#form-feedback')
const resultsStatus = document.querySelector('#results-status')
const feedingsInput = document.querySelector('#feedings-per-day')

const outputs = {
  dailyKcal: document.querySelector('#daily-kcal'),
  cansPerDay: document.querySelector('#cans-per-day'),
  cansPerFeeding: document.querySelector('#cans-per-feeding'),
}

function clearResults(statusText = 'Add your kitten\'s details to see a gentle starting estimate.') {
  outputs.dailyKcal.textContent = 'Waiting for details'
  outputs.cansPerDay.textContent = 'Waiting for details'
  outputs.cansPerFeeding.textContent = 'Waiting for details'
  resultsStatus.textContent = statusText
}

function showInvalidState(message) {
  clearResults('Adjust the highlighted details to refresh the estimate.')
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
    return 'Meals per day needs to be a whole number.'
  }

  if (feedingsPerDay < min || feedingsPerDay > max) {
    return `Meals per day can be any whole number from ${min} to ${max}.`
  }

  return ''
}

form.addEventListener('submit', (event) => {
  event.preventDefault()

  formFeedback.textContent = ''
  feedingsInput.setCustomValidity('')

  if (feedingsInput.value !== '') {
    const feedingsError = validateFeedingsPerDay(Number(feedingsInput.value))

    if (feedingsError) {
      feedingsInput.setCustomValidity(feedingsError)
    }
  }

  if (!form.checkValidity()) {
    const message = feedingsInput.validity.customError
      ? feedingsInput.validationMessage
      : 'Add positive numbers for each required detail, then try again.'

    showInvalidState(message)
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

    outputs.dailyKcal.textContent = `About ${result.dailyKcal} kcal each day`
    outputs.cansPerDay.textContent = `About ${result.cansPerDay} cans each day`
    outputs.cansPerFeeding.textContent = `About ${result.cansPerFeeding} can per meal`
    resultsStatus.textContent = 'Portion estimate updated.'
  } catch (error) {
    showInvalidState('Check the details and try the estimate again.')
  }
})

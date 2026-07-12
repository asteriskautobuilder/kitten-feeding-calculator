import { expect, test } from '@playwright/test'

test('branding, calculator, and all theme choices work', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('')

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.getByRole('heading', { name: 'GladeRunner’s Kitten Feeding Calculator' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Mecha Juniper ™️ is here to help!' })).toBeVisible()
  await expect(page.getByText('The beloved mascot based on the wet food queen herself, Juniper.')).toBeVisible()
  await expect(page.getByAltText('Mecha Juniper, the robot cat mascot for GladeRunner’s kitten feeding calculator')).toBeVisible()

  const theme = page.getByLabel('Color theme')
  await theme.selectOption('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(theme).toHaveValue('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await theme.selectOption('light')
  await page.reload()
  await expect(theme).toHaveValue('light')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  await theme.selectOption('system')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(theme).toHaveValue('system')

  await page.getByLabel("Your kitten's weight").fill('2')
  await page.getByLabel('Calories in each can').fill('100')
  await page.getByLabel('Meals per day').fill('4')
  await page.getByRole('button', { name: 'Estimate portions' }).click()
  await expect(page.locator('#results-status')).toHaveText('Portion estimate updated.')
})

test('mobile navigation stacks without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('')

  const nav = page.locator('body > nav')
  const brandList = nav.locator('ul').first()
  const controlsList = nav.locator('ul').last()
  const [brandBox, controlsBox] = await Promise.all([
    brandList.boundingBox(),
    controlsList.boundingBox(),
  ])

  expect(brandBox).not.toBeNull()
  expect(controlsBox).not.toBeNull()
  expect(controlsBox.y).toBeGreaterThanOrEqual(brandBox.y + brandBox.height - 1)
  expect(Math.abs(controlsBox.x - brandBox.x)).toBeLessThanOrEqual(10)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await expect(page.getByLabel('Color theme')).toBeVisible()
  await page.getByLabel('Color theme').selectOption('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

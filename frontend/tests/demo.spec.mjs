import { expect, test } from '@playwright/test'

test('one click opens an isolated sample workspace and runs both recruiter workflows', async ({ page }) => {
  const apiCalls = []
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/api/**', route => {
    apiCalls.push(new URL(route.request().url()).pathname)
    return route.abort()
  })

  await page.goto('/')
  await page.getByRole('button', { name: 'Continue as demo recruiter' }).click()
  await expect(page.getByRole('heading', { name: /Alex/ })).toBeVisible()
  await expect(page.getByRole('note')).toContainText('fictional candidates')
  await expect(page.locator('input[type=file]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /upload/i })).toHaveCount(0)
  const nav = page.getByRole('navigation', { name: 'Workspace' })
  await nav.getByRole('button', { name: /^Candidates/ }).click()
  await page.getByRole('textbox', { name: 'Search candidates' }).fill('FastAPI')
  await expect(page.getByRole('row', { name: /Mina Rao/ })).toBeVisible()
  await expect(page.getByRole('row', { name: /Leila Okafor/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Mina Rao' }).click()
  await expect(page.getByRole('region', { name: 'Selected sample candidate' })).toContainText('inventory API')
  await nav.getByRole('button', { name: 'Jobs', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Backend Engineer' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Delete job/ })).toHaveCount(0)

  await nav.getByRole('button', { name: 'AI Matching' }).click()
  await page.getByLabel('Matching job').selectOption('frontend')
  await page.getByRole('button', { name: 'Run AI matching', exact: true }).click()
  await expect(page.getByText('Leila Okafor', { exact: true })).toBeVisible()
  await expect(page.getByText('Missing: Testing').first()).toBeVisible()
  await nav.getByRole('button', { name: 'Interview Studio' }).click()
  await page.getByLabel('Candidate', { exact: true }).selectOption('leila')
  await page.getByLabel('Job position').selectOption('frontend')
  await page.getByRole('button', { name: 'Generate interview questions' }).click()
  await expect(page.getByText(/relates to the Frontend Engineer role/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

  await page.reload()
  await expect(page.getByRole('heading', { name: /Alex/ })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('hs_token'))).toBeNull()
  await page.getByRole('button', { name: 'Exit demo' }).click()
  await expect(page.getByRole('heading', { name: 'Sign in to your workspace' })).toBeVisible()
  expect(apiCalls).toEqual([])
  expect(errors).toEqual([])
})

test('a keyboard user can enter the sample workspace from sign-in', async ({ page }) => {
  await page.goto('/')
  const demo = page.getByRole('button', { name: 'Continue as demo recruiter' })
  await demo.focus()
  await expect(demo).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: /Alex/ })).toBeVisible()
})

test('an empty signed-in workspace offers the sample and preserves the real session', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('hs_token', 'isolated-browser-fixture'))
  const paths = []
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname
    paths.push(path)
    const payload = path.endsWith('/auth/me')
      ? { id: 51, name: 'Recruiter Fixture', email: 'example@example.test' }
      : path.endsWith('/dashboard/stats')
        ? { total_candidates: 0, active_jobs: 0, matches_run: 0, average_match_score: 0 }
        : []
    await route.fulfill({ json: payload })
  })

  await page.goto('/')
  await expect(page.getByText('No candidates yet')).toBeVisible()
  await expect(page.getByRole('heading', { name: /Good to see you, Recruiter/ })).toBeVisible()
  await page.getByRole('button', { name: 'Open sample workspace', exact: true }).click()
  await expect(page.getByRole('heading', { name: /Good to see you, Alex/ })).toBeVisible()
  expect(paths.filter(path => path.endsWith('/auth/me'))).toHaveLength(1)
  await page.getByRole('button', { name: 'Exit demo' }).click()
  await expect(page.getByRole('heading', { name: /Good to see you, Recruiter/ })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('hs_token'))).toBe('isolated-browser-fixture')
})

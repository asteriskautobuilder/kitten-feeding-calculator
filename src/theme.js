export const THEME_STORAGE_KEY = 'gladerunner-kitten-theme'
export const THEME_CHOICES = ['light', 'dark', 'system']

export function readThemePreference(storage = window.localStorage) {
  try {
    const stored = storage.getItem(THEME_STORAGE_KEY)
    return THEME_CHOICES.includes(stored) ? stored : 'light'
  } catch {
    return 'light'
  }
}

export function resolveTheme(preference, mediaQuery) {
  return preference === 'system' && mediaQuery?.matches ? 'dark' : preference === 'dark' ? 'dark' : 'light'
}

export function initializeTheme() {
  const select = document.querySelector('#theme-select')
  const themeColor = document.querySelector('meta[name="theme-color"]')
  const mediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)')
  let preference = readThemePreference()

  const apply = () => {
    const resolved = resolveTheme(preference, mediaQuery)
    document.documentElement.dataset.theme = resolved
    if (themeColor) themeColor.content = resolved === 'dark' ? '#181411' : '#fff8ed'
  }

  const followSystem = () => {
    if (preference === 'system') apply()
  }

  select.value = preference
  mediaQuery?.addEventListener?.('change', followSystem)
  select.addEventListener('change', () => {
    preference = THEME_CHOICES.includes(select.value) ? select.value : 'light'
    try { window.localStorage.setItem(THEME_STORAGE_KEY, preference) } catch {}
    apply()
  })
  apply()
}

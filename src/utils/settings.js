export function loadSettings() {
  try { return JSON.parse(localStorage.getItem('fintracker_settings')) || { lang: 'en', currency: 'PLN' } }
  catch { return { lang: 'en', currency: 'PLN' } }
}
export function saveSettings(s) { localStorage.setItem('fintracker_settings', JSON.stringify(s)) }

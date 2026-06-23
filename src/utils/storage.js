const KEY = 'fintracker_v1'
const BUDGETS_KEY = 'fintracker_budgets'
const GOALS_KEY = 'fintracker_goals'

export function loadTransactions() { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
export function saveTransactions(txs) { localStorage.setItem(KEY, JSON.stringify(txs)) }

export function loadBudgets() { try { return JSON.parse(localStorage.getItem(BUDGETS_KEY)) || {} } catch { return {} } }
export function saveBudgets(b) { localStorage.setItem(BUDGETS_KEY, JSON.stringify(b)) }

export function loadGoals() { try { return JSON.parse(localStorage.getItem(GOALS_KEY)) || [] } catch { return [] } }
export function saveGoals(g) { localStorage.setItem(GOALS_KEY, JSON.stringify(g)) }

export const DEMO_TRANSACTIONS = (() => {
  const fmt = (daysAgo) => {
    const d = new Date()
    d.setDate(d.getDate() - daysAgo)
    return d.toISOString().slice(0, 10)
  }
  return [
    { id: 1,  type: 'income',  desc: 'Зарплата',           amount: 4500, cat: 'Зарплата',    date: fmt(28) },
    { id: 2,  type: 'expense', desc: 'Аренда квартиры',    amount: 1800, cat: 'Жильё',       date: fmt(27) },
    { id: 3,  type: 'expense', desc: 'Продукты Biedronka', amount: 280,  cat: 'Еда',         date: fmt(22) },
    { id: 4,  type: 'expense', desc: 'Проездной ZTM',      amount: 110,  cat: 'Транспорт',   date: fmt(20) },
    { id: 5,  type: 'expense', desc: 'Кино + попкорн',     amount: 75,   cat: 'Развлечения', date: fmt(17) },
    { id: 6,  type: 'income',  desc: 'Фриланс проект',     amount: 900,  cat: 'Зарплата',    date: fmt(14) },
    { id: 7,  type: 'expense', desc: 'Кофе Starbucks',     amount: 48,   cat: 'Еда',         date: fmt(12) },
    { id: 8,  type: 'expense', desc: 'Аптека',             amount: 89,   cat: 'Здоровье',    date: fmt(9)  },
    { id: 9,  type: 'expense', desc: 'Spotify',            amount: 23,   cat: 'Развлечения', date: fmt(7)  },
    { id: 10, type: 'expense', desc: 'Продукты Lidl',      amount: 190,  cat: 'Еда',         date: fmt(4)  },
    { id: 11, type: 'income',  desc: 'Возврат налога',     amount: 320,  cat: 'Прочее',      date: fmt(2)  },
    { id: 12, type: 'expense', desc: 'Ресторан',           amount: 145,  cat: 'Еда',         date: fmt(1)  },
  ]
})()

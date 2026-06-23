import { useState } from 'react'
import { useTransactions } from './hooks/useTransactions'
import { LANGUAGES, formatMoney } from './utils/i18n'
import { loadSettings, saveSettings } from './utils/settings'
import Dashboard from './components/Dashboard'
import AddTransaction from './components/AddTransaction'
import History from './components/History'
import AIAssistant from './components/AIAssistant'
import Budgets from './components/Budgets'
import Goals from './components/Goals'
import MonthlyStats from './components/MonthlyStats'
import Settings from './components/Settings'
import styles from './App.module.css'

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const [{ lang, currency }, setSettingsState] = useState(loadSettings)

  const t = LANGUAGES[lang] || LANGUAGES.en

  const setLang = (l) => setSettingsState(s => { const next = { ...s, lang: l }; saveSettings(next); return next })
  const setCurrency = (c) => setSettingsState(s => { const next = { ...s, currency: c }; saveSettings(next); return next })

  const {
    transactions, add, remove, clearAll,
    balance, monthIncome, monthExpenses, expensesByCategory,
    budgets, setBudget, removeBudget,
    goals, addGoal, updateGoal, removeGoal,
    monthlyStats,
  } = useTransactions()

  const TABS = [
    { id: 'dashboard', label: t.dashboard },
    { id: 'add',       label: t.add },
    { id: 'history',   label: t.history },
    { id: 'budgets',   label: t.budgets },
    { id: 'goals',     label: t.goals },
    { id: 'stats',     label: t.stats },
    { id: 'ai',        label: t.ai },
    { id: 'settings',  label: '⚙' },
  ]

  const shared = { t, currency }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>💰</span>
          <span className={styles.logoText}>Finance Tracker</span>
          <span className={styles.logoBadge}>AI</span>
        </div>
        <div className={styles.balancePill} style={{ color: balance >= 0 ? 'var(--success)' : 'var(--danger)' }}>
          {balance >= 0 ? '+' : ''}{formatMoney(balance, currency)}
        </div>
      </header>

      <nav className={styles.nav}>
        {TABS.map(tb => (
          <button key={tb.id} className={`${styles.navBtn} ${tab === tb.id ? styles.active : ''}`} onClick={() => setTab(tb.id)}>
            {tb.label}
          </button>
        ))}
      </nav>

      <main className={styles.main}>
        {tab === 'dashboard' && <Dashboard {...shared} transactions={transactions} balance={balance} monthIncome={monthIncome} monthExpenses={monthExpenses} expensesByCategory={expensesByCategory} />}
        {tab === 'add'       && <AddTransaction {...shared} onAdd={(tx) => { add(tx); setTab('dashboard') }} />}
        {tab === 'history'   && <History {...shared} transactions={transactions} onRemove={remove} onClearAll={clearAll} />}
        {tab === 'budgets'   && <Budgets {...shared} budgets={budgets} setBudget={setBudget} removeBudget={removeBudget} expensesByCategory={expensesByCategory} />}
        {tab === 'goals'     && <Goals {...shared} goals={goals} addGoal={addGoal} updateGoal={updateGoal} removeGoal={removeGoal} monthlyStats={monthlyStats} />}
        {tab === 'stats'     && <MonthlyStats {...shared} monthlyStats={monthlyStats} />}
        {tab === 'ai'        && <AIAssistant {...shared} transactions={transactions} balance={balance} monthIncome={monthIncome} monthExpenses={monthExpenses} expensesByCategory={expensesByCategory} monthlyStats={monthlyStats} />}
        {tab === 'settings'  && <Settings lang={lang} currency={currency} setLang={setLang} setCurrency={setCurrency} t={t} />}
      </main>

      <footer className={styles.footer}>
        {t.project} Roman Chumak · <a href="https://roma770.github.io/CV/" target="_blank" rel="noreferrer">Portfolio</a>
      </footer>
    </div>
  )
}

import { useState, useCallback } from 'react'
import { loadTransactions, saveTransactions, DEMO_TRANSACTIONS, loadBudgets, saveBudgets, loadGoals, saveGoals } from '../utils/storage'

function init() {
  const stored = loadTransactions()
  if (stored.length > 0) return stored
  saveTransactions(DEMO_TRANSACTIONS)
  return DEMO_TRANSACTIONS
}

export function useTransactions() {
  const [transactions, setTransactions] = useState(init)
  const [budgets, setBudgets] = useState(loadBudgets)
  const [goals, setGoals] = useState(loadGoals)

  const add = useCallback((tx) => {
    const newTx = { ...tx, id: Date.now() }
    setTransactions(prev => { const next = [...prev, newTx]; saveTransactions(next); return next })
  }, [])

  const remove = useCallback((id) => {
    setTransactions(prev => { const next = prev.filter(t => t.id !== id); saveTransactions(next); return next })
  }, [])

  const clearAll = useCallback(() => { saveTransactions([]); setTransactions([]) }, [])

  const setBudget = useCallback((cat, amount) => {
    setBudgets(prev => { const next = { ...prev, [cat]: amount }; saveBudgets(next); return next })
  }, [])

  const removeBudget = useCallback((cat) => {
    setBudgets(prev => { const next = { ...prev }; delete next[cat]; saveBudgets(next); return next })
  }, [])

  const addGoal = useCallback((goal) => {
    const newGoal = { ...goal, id: Date.now(), saved: 0 }
    setGoals(prev => { const next = [...prev, newGoal]; saveGoals(next); return next })
  }, [])

  const updateGoal = useCallback((id, saved) => {
    setGoals(prev => { const next = prev.map(g => g.id === id ? { ...g, saved } : g); saveGoals(next); return next })
  }, [])

  const removeGoal = useCallback((id) => {
    setGoals(prev => { const next = prev.filter(g => g.id !== id); saveGoals(next); return next })
  }, [])

  const getMonthTxs = useCallback((monthOffset = 0) => {
    const now = new Date()
    const target = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1)
    return transactions.filter(t => {
      const d = new Date(t.date)
      return d.getMonth() === target.getMonth() && d.getFullYear() === target.getFullYear()
    })
  }, [transactions])

  const currentMonthTxs = getMonthTxs(0)
  const balance = transactions.reduce((s, t) => t.type === 'income' ? s + t.amount : s - t.amount, 0)
  const monthIncome = currentMonthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const monthExpenses = currentMonthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const expensesByCategory = currentMonthTxs
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => { acc[t.cat] = (acc[t.cat] || 0) + t.amount; return acc }, {})

  const monthlyStats = Array.from({ length: 6 }, (_, i) => {
    const txs = getMonthTxs(5 - i)
    const d = new Date()
    d.setMonth(d.getMonth() - (5 - i))
    return {
      label: d.toLocaleString('ru', { month: 'short' }),
      income: txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      expenses: txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    }
  })

  return {
    transactions, add, remove, clearAll,
    balance, monthIncome, monthExpenses, expensesByCategory,
    budgets, setBudget, removeBudget,
    goals, addGoal, updateGoal, removeGoal,
    monthlyStats,
  }
}

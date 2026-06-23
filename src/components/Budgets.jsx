import { useState } from 'react'
import { getCategories, formatMoney } from '../utils/i18n'
import styles from './Budgets.module.css'

export default function Budgets({ budgets, setBudget, removeBudget, expensesByCategory, t, currency }) {
  const categories = getCategories(t)
  const [cat, setCat] = useState(categories[0])
  const [amount, setAmount] = useState('')
  const [success, setSuccess] = useState('')
  const fmt = (n) => formatMoney(n, currency)

  const handleAdd = () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) return
    setBudget(cat, parseFloat(amount))
    setSuccess(cat)
    setAmount('')
    setTimeout(() => setSuccess(''), 2000)
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>{t.setLimit}</div>
        <div className={styles.addRow}>
          <select value={cat} onChange={e => setCat(e.target.value)} style={{ flex: 1 }}>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
          <input type="number" placeholder={`${t.amount}...`} value={amount} onChange={e => setAmount(e.target.value)} style={{ width: 140 }} min="0" />
          <button className={styles.addBtn} onClick={handleAdd}>{t.save}</button>
        </div>
        {success && <div className={styles.success}>✓ {success}</div>}
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>{t.budgetsMonth}</div>
        {Object.keys(budgets).length === 0
          ? <div className={styles.empty}>{t.noLimits}</div>
          : <div className={styles.list}>
              {Object.entries(budgets).map(([c, limit]) => {
                const spent = expensesByCategory[c] || 0
                const pct = Math.min(100, Math.round((spent / limit) * 100))
                const over = spent > limit
                return (
                  <div key={c} className={styles.item}>
                    <div className={styles.itemHeader}>
                      <div className={styles.itemName}>{c}</div>
                      <div className={styles.itemAmounts}>
                        <span style={{ color: over ? 'var(--danger)' : 'var(--text)' }}>{fmt(spent)}</span>
                        <span className={styles.slash}>/</span>
                        <span className={styles.limit}>{fmt(limit)}</span>
                      </div>
                      <button className={styles.delBtn} onClick={() => removeBudget(c)}>✕</button>
                    </div>
                    <div className={styles.barBg}>
                      <div className={styles.barFill} style={{ width: pct + '%', background: over ? 'var(--danger)' : pct > 80 ? '#EF9F27' : '#378ADD' }} />
                    </div>
                    <div className={styles.barLabel}>
                      {over
                        ? <span style={{ color: 'var(--danger)' }}>{t.over} {fmt(spent - limit)}</span>
                        : <span style={{ color: 'var(--text2)' }}>{t.left} {fmt(limit - spent)} ({100 - pct}%)</span>
                      }
                    </div>
                  </div>
                )
              })}
            </div>
        }
      </div>
    </div>
  )
}

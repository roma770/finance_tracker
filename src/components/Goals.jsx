import { useState } from 'react'
import { formatMoney } from '../utils/i18n'
import styles from './Goals.module.css'

const EMOJIS = ['🎯','💻','✈️','🏠','🚗','📱','🎓','💍','🏋️','🎮']

export default function Goals({ goals, addGoal, updateGoal, removeGoal, monthlyStats, t, currency }) {
  const [form, setForm] = useState({ name: '', target: '', emoji: '🎯' })
  const [deposit, setDeposit] = useState({})
  const [showForm, setShowForm] = useState(false)
  const fmt = (n) => formatMoney(n, currency)

  const handleAdd = () => {
    if (!form.name.trim() || !form.target || Number(form.target) <= 0) return
    addGoal({ name: form.name.trim(), target: parseFloat(form.target), emoji: form.emoji })
    setForm({ name: '', target: '', emoji: '🎯' })
    setShowForm(false)
  }

  const handleDeposit = (id, current) => {
    const val = parseFloat(deposit[id])
    if (!val || val <= 0) return
    updateGoal(id, current + val)
    setDeposit(d => ({ ...d, [id]: '' }))
  }

  const avgSavings = monthlyStats.length
    ? Math.round(monthlyStats.reduce((s, m) => s + Math.max(0, m.income - m.expenses), 0) / monthlyStats.length)
    : 0

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div className={styles.hint}>{t.avgSaving}: <strong>{fmt(avgSavings)}</strong></div>
        <button className={styles.addBtn} onClick={() => setShowForm(v => !v)}>
          {showForm ? t.cancel : t.newGoal}
        </button>
      </div>
      {showForm && (
        <div className={styles.formCard}>
          <div className={styles.emojiRow}>
            {EMOJIS.map(e => (
              <button key={e} className={`${styles.emojiBtn} ${form.emoji === e ? styles.emojiActive : ''}`} onClick={() => setForm(f => ({ ...f, emoji: e }))}>{e}</button>
            ))}
          </div>
          <div className={styles.formRow}>
            <div style={{ flex: 1 }}>
              <label>{t.goalName}</label>
              <input type="text" placeholder={t.enterDesc} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div style={{ width: 160 }}>
              <label>{t.goalTarget}</label>
              <input type="number" placeholder="5000" min="1" value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} />
            </div>
          </div>
          <button className={styles.saveBtn} onClick={handleAdd}>{t.createGoal}</button>
        </div>
      )}
      {goals.length === 0 && !showForm
        ? <div className={styles.empty}>{t.noGoals}</div>
        : <div className={styles.list}>
            {goals.map(g => {
              const pct = Math.min(100, Math.round((g.saved / g.target) * 100))
              const remaining = g.target - g.saved
              const months = avgSavings > 0 ? Math.ceil(remaining / avgSavings) : null
              const done = g.saved >= g.target
              return (
                <div key={g.id} className={`${styles.goalCard} ${done ? styles.done : ''}`}>
                  <div className={styles.goalHeader}>
                    <span className={styles.goalEmoji}>{g.emoji}</span>
                    <div className={styles.goalInfo}>
                      <div className={styles.goalName}>{g.name}</div>
                      <div className={styles.goalSub}>{done ? t.goalDone : months ? `~${months} ${t.months}` : ''}</div>
                    </div>
                    <div className={styles.goalAmounts}>
                      <span className={styles.goalSaved}>{fmt(g.saved)}</span>
                      <span className={styles.goalOf}>{t.left} {fmt(g.target)}</span>
                    </div>
                    <button className={styles.delBtn} onClick={() => removeGoal(g.id)}>✕</button>
                  </div>
                  <div className={styles.barBg}><div className={styles.barFill} style={{ width: pct + '%' }} /></div>
                  <div className={styles.barPct}>{pct}%</div>
                  {!done && (
                    <div className={styles.depositRow}>
                      <input type="number" placeholder={`${t.replenish}...`} min="1"
                        value={deposit[g.id] || ''} onChange={e => setDeposit(d => ({ ...d, [g.id]: e.target.value }))} style={{ width: 160 }} />
                      <button className={styles.depositBtn} onClick={() => handleDeposit(g.id, g.saved)}>{t.addDeposit}</button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
      }
    </div>
  )
}

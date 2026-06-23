import { useState } from 'react'
import { getCategories } from '../utils/i18n'
import styles from './AddTransaction.module.css'

const today = () => new Date().toISOString().slice(0, 10)

export default function AddTransaction({ onAdd, t }) {
  const categories = getCategories(t)
  const [form, setForm] = useState({ type: 'expense', desc: '', amount: '', cat: categories[0], date: today() })
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = () => {
    if (!form.desc.trim()) { setError(t.fillDesc); return }
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) { setError(t.fillAmount); return }
    if (!form.date) { setError(t.fillDate); return }
    setError('')
    onAdd({ type: form.type, desc: form.desc.trim(), amount: parseFloat(form.amount), cat: form.cat, date: form.date })
    setForm({ type: 'expense', desc: '', amount: '', cat: categories[0], date: today() })
    setSuccess(true)
    setTimeout(() => setSuccess(false), 2500)
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.typeToggle}>
        <button className={form.type === 'expense' ? styles.active + ' ' + styles.danger : ''} onClick={() => set('type', 'expense')}>{t.expense}</button>
        <button className={form.type === 'income' ? styles.active + ' ' + styles.success : ''} onClick={() => set('type', 'income')}>{t.income}</button>
      </div>
      <div className={styles.field}>
        <label>{t.description}</label>
        <input type="text" placeholder={t.enterDesc} value={form.desc} onChange={e => set('desc', e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
      </div>
      <div className={styles.row}>
        <div className={styles.field}>
          <label>{t.amount}</label>
          <input type="number" placeholder={t.enterAmount} min="0" step="0.01" value={form.amount} onChange={e => set('amount', e.target.value)} />
        </div>
        <div className={styles.field}>
          <label>{t.category}</label>
          <select value={form.cat} onChange={e => set('cat', e.target.value)}>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div className={styles.field}>
        <label>{t.date}</label>
        <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
      </div>
      {error && <div className={styles.error}>{error}</div>}
      <button className={styles.submit} onClick={handleSubmit}>{t.addTx}</button>
      {success && <div className={styles.success}>{t.txAdded}</div>}
    </div>
  )
}

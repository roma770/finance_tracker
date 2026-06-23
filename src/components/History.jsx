import { useState } from 'react'
import { formatMoney } from '../utils/i18n'
import styles from './History.module.css'

export default function History({ transactions, onRemove, onClearAll, t, currency }) {
  const [filter, setFilter] = useState('all')
  const [confirm, setConfirm] = useState(false)
  const fmt = (n) => formatMoney(n, currency)

  const sorted = [...transactions]
    .filter(tx => filter === 'all' || tx.type === filter)
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          {[['all', t.all], ['expense', t.expenses], ['income', t.incomes]].map(([f, label]) => (
            <button key={f} className={filter === f ? styles.active : ''} onClick={() => setFilter(f)}>{label}</button>
          ))}
        </div>
        {!confirm
          ? <button className={styles.clearBtn} onClick={() => setConfirm(true)}>{t.clearAll}</button>
          : <div className={styles.confirmRow}>
              <span className={styles.confirmText}>{t.deleteAll}</span>
              <button className={styles.confirmYes} onClick={() => { onClearAll(); setConfirm(false) }}>{t.yes}</button>
              <button onClick={() => setConfirm(false)}>{t.no}</button>
            </div>
        }
      </div>
      {sorted.length === 0
        ? <div className={styles.empty}>{t.noTx}</div>
        : <div className={styles.list}>
            {sorted.map(tx => (
              <div key={tx.id} className={styles.item}>
                <span className={`${styles.badge} ${tx.type === 'income' ? styles.income : styles.expense}`}>
                  {tx.type === 'income' ? '+' : '−'}
                </span>
                <div className={styles.info}>
                  <div className={styles.desc}>{tx.desc}</div>
                  <div className={styles.meta}>{tx.cat} · {tx.date}</div>
                </div>
                <div className={`${styles.amount} ${tx.type === 'income' ? styles.amtIncome : styles.amtExpense}`}>
                  {tx.type === 'income' ? '+' : '−'}{fmt(tx.amount)}
                </div>
                <button className={styles.del} onClick={() => onRemove(tx.id)} aria-label="Delete">✕</button>
              </div>
            ))}
          </div>
      }
    </div>
  )
}

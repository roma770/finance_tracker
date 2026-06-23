import { useEffect, useRef } from 'react'
import { Chart, CategoryScale, LinearScale, BarElement, BarController, Tooltip, Legend } from 'chart.js'
import { formatMoney } from '../utils/i18n'
import styles from './MonthlyStats.module.css'

Chart.register(CategoryScale, LinearScale, BarElement, BarController, Tooltip, Legend)

export default function MonthlyStats({ monthlyStats, t, currency }) {
  const chartRef = useRef(null)
  const chartInst = useRef(null)
  const fmt = (n) => formatMoney(n, currency)

  useEffect(() => {
    if (chartInst.current) chartInst.current.destroy()
    if (!chartRef.current) return
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    chartInst.current = new Chart(chartRef.current, {
      type: 'bar',
      data: {
        labels: monthlyStats.map(m => m.label),
        datasets: [
          { label: t.incomes, data: monthlyStats.map(m => m.income), backgroundColor: '#4CAF7D', borderRadius: 4 },
          { label: t.expenses, data: monthlyStats.map(m => m.expenses), backgroundColor: '#E24B4A', borderRadius: 4 },
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${fmt(ctx.raw)}` } } },
        scales: {
          x: { grid: { display: false }, ticks: { color: isDark ? '#9a9a96' : '#6b6b68', font: { size: 12 } } },
          y: { grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }, ticks: { color: isDark ? '#9a9a96' : '#6b6b68', font: { size: 11 }, callback: v => v.toLocaleString() } }
        }
      }
    })
    return () => chartInst.current?.destroy()
  }, [monthlyStats, currency])

  const totalIncome = monthlyStats.reduce((s, m) => s + m.income, 0)
  const totalExpenses = monthlyStats.reduce((s, m) => s + m.expenses, 0)
  const totalSaved = monthlyStats.reduce((s, m) => s + Math.max(0, m.income - m.expenses), 0)
  const bestMonth = [...monthlyStats].sort((a, b) => (b.income - b.expenses) - (a.income - a.expenses))[0]

  return (
    <div className={styles.wrap}>
      <div className={styles.cards}>
        <div className={styles.card}><div className={styles.cardLabel}>{t.total6income}</div><div className={styles.cardVal} style={{ color: 'var(--success)' }}>{fmt(totalIncome)}</div></div>
        <div className={styles.card}><div className={styles.cardLabel}>{t.total6exp}</div><div className={styles.cardVal} style={{ color: 'var(--danger)' }}>{fmt(totalExpenses)}</div></div>
        <div className={styles.card}><div className={styles.cardLabel}>{t.total6saved}</div><div className={styles.cardVal}>{fmt(totalSaved)}</div></div>
        <div className={styles.card}><div className={styles.cardLabel}>{t.best}</div><div className={styles.cardVal}>{bestMonth?.label || '—'}</div></div>
      </div>
      <div className={styles.chartCard}>
        <div className={styles.chartTitle}>{t.stats6}</div>
        <div className={styles.legend}>
          <span className={styles.legendItem}><span className={styles.dot} style={{ background: '#4CAF7D' }} />{t.incomes}</span>
          <span className={styles.legendItem}><span className={styles.dot} style={{ background: '#E24B4A' }} />{t.expenses}</span>
        </div>
        <div style={{ position: 'relative', height: 260 }}>
          <canvas ref={chartRef} role="img" aria-label="Monthly chart" />
        </div>
      </div>
      <div className={styles.tableCard}>
        <div className={styles.chartTitle}>{t.details}</div>
        <table className={styles.table}>
          <thead><tr><th>{t.month}</th><th>{t.incomes}</th><th>{t.expenses}</th><th>{t.balance}</th></tr></thead>
          <tbody>
            {[...monthlyStats].reverse().map(m => {
              const diff = m.income - m.expenses
              return (
                <tr key={m.label}>
                  <td>{m.label}</td>
                  <td style={{ color: 'var(--success)' }}>+{fmt(m.income)}</td>
                  <td style={{ color: 'var(--danger)' }}>-{fmt(m.expenses)}</td>
                  <td style={{ color: diff >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 500 }}>{diff >= 0 ? '+' : ''}{fmt(diff)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

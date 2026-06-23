import { useEffect, useRef } from 'react'
import {
  Chart, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, PointElement, LineElement, Filler,
  DoughnutController, LineController
} from 'chart.js'
import { formatMoney } from '../utils/i18n'
import styles from './Dashboard.module.css'

Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler, DoughnutController, LineController)

const CAT_COLORS = {
  'Еда':'#378ADD','Транспорт':'#1D9E75','Жильё':'#D85A30','Развлечения':'#D4537E','Здоровье':'#7F77DD','Зарплата':'#639922','Прочее':'#888780',
  'Food':'#378ADD','Transport':'#1D9E75','Housing':'#D85A30','Entertainment':'#D4537E','Health':'#7F77DD','Salary':'#639922','Other':'#888780',
  'Jedzenie':'#378ADD','Mieszkanie':'#D85A30','Rozrywka':'#D4537E','Zdrowie':'#7F77DD','Wynagrodzenie':'#639922','Inne':'#888780',
  'Їжа':'#378ADD','Житло':'#D85A30','Розваги':'#D4537E','Зарплата':'#639922','Інше':'#888780',
}

export default function Dashboard({ transactions, balance, monthIncome, monthExpenses, expensesByCategory, t, currency }) {
  const pieRef = useRef(null)
  const lineRef = useRef(null)
  const pieChart = useRef(null)
  const lineChart = useRef(null)

  const fmt = (n) => formatMoney(n, currency)

  useEffect(() => {
    if (pieChart.current) pieChart.current.destroy()
    const cats = Object.keys(expensesByCategory)
    const vals = cats.map(c => expensesByCategory[c])
    const colors = cats.map(c => CAT_COLORS[c] || '#888780')
    if (cats.length === 0 || !pieRef.current) return
    pieChart.current = new Chart(pieRef.current, {
      type: 'doughnut',
      data: { labels: cats, datasets: [{ data: vals, backgroundColor: colors, borderWidth: 0 }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${fmt(ctx.raw)}` } } },
        cutout: '65%'
      }
    })
    return () => pieChart.current?.destroy()
  }, [expensesByCategory, currency])

  useEffect(() => {
    if (lineChart.current) lineChart.current.destroy()
    if (!lineRef.current) return
    const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date))
    const days = [...new Set(sorted.map(t => t.date))].slice(-14)
    if (days.length === 0) return
    let running = transactions.filter(t => t.date < days[0]).reduce((s, t) => t.type === 'income' ? s + t.amount : s - t.amount, 0)
    const data = days.map(d => {
      transactions.filter(tx => tx.date === d).forEach(tx => { running += tx.type === 'income' ? tx.amount : -tx.amount })
      return { x: d.slice(5), y: Math.round(running) }
    })
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    lineChart.current = new Chart(lineRef.current, {
      type: 'line',
      data: {
        labels: data.map(d => d.x),
        datasets: [{ label: t.balance, data: data.map(d => d.y), borderColor: '#378ADD', backgroundColor: isDark ? 'rgba(55,138,221,0.15)' : 'rgba(55,138,221,0.08)', tension: 0.35, pointRadius: 4, fill: true, borderWidth: 2 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 }, color: isDark ? '#9a9a96' : '#6b6b68' } },
          y: { grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }, ticks: { font: { size: 11 }, color: isDark ? '#9a9a96' : '#6b6b68', callback: v => v.toLocaleString() } }
        }
      }
    })
    return () => lineChart.current?.destroy()
  }, [transactions, currency])

  const cats = Object.keys(expensesByCategory)
  const colors = cats.map(c => CAT_COLORS[c] || '#888780')
  const balanceColor = balance >= 0 ? 'var(--success)' : 'var(--danger)'

  return (
    <div className={styles.dashboard}>
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>{t.balance}</div>
          <div className={styles.statValue} style={{ color: balanceColor }}>{fmt(balance)}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>{t.monthIncome}</div>
          <div className={styles.statValue} style={{ color: 'var(--success)' }}>+{fmt(monthIncome)}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>{t.monthExpenses}</div>
          <div className={styles.statValue} style={{ color: 'var(--danger)' }}>-{fmt(monthExpenses)}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>{t.saved}</div>
          <div className={styles.statValue}>{fmt(Math.max(0, monthIncome - monthExpenses))}</div>
        </div>
      </div>
      <div className={styles.charts}>
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>{t.expenses}</div>
          <div className={styles.legend}>
            {cats.map((c, i) => (
              <span key={c} className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: colors[i] }} />{c}
              </span>
            ))}
          </div>
          <div style={{ position: 'relative', height: 200 }}>
            {cats.length > 0
              ? <canvas ref={pieRef} role="img" aria-label="Expenses by category" />
              : <div className={styles.empty}>—</div>}
          </div>
        </div>
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>{t.balance}</div>
          <div style={{ position: 'relative', height: 220 }}>
            {transactions.length > 0
              ? <canvas ref={lineRef} role="img" aria-label="Balance chart" />
              : <div className={styles.empty}>—</div>}
          </div>
        </div>
      </div>
    </div>
  )
}

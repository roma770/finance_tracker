import { useState, useRef, useEffect } from 'react'
import { formatMoney } from '../utils/i18n'
import styles from './AIAssistant.module.css'

export default function AIAssistant({ transactions, balance, monthIncome, monthExpenses, expensesByCategory, monthlyStats, t, currency }) {
  const [messages, setMessages] = useState([{ role: 'assistant', text: t.aiGreet }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('ft_api_key') || '')
  const [showKeyInput, setShowKeyInput] = useState(false)
  const bottomRef = useRef(null)
  const fmt = (n) => formatMoney(n, currency)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const saveKey = (k) => { setApiKey(k); localStorage.setItem('ft_api_key', k) }

  const buildContext = () => {
    const catStr = Object.entries(expensesByCategory).map(([c, v]) => `${c}: ${fmt(v)}`).join(', ')
    const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15)
      .map(tx => `${tx.date} ${tx.type === 'income' ? '+' : '-'}${tx.amount} — ${tx.desc} (${tx.cat})`).join('\n')
    return `User financial data:
Balance: ${fmt(balance)}, Month income: ${fmt(monthIncome)}, Month expenses: ${fmt(monthExpenses)}
By category: ${catStr || 'no data'}
Recent: \n${recent || 'no data'}
Answer concisely in the same language the user writes in. Give practical advice based on real data.`
  }

  const send = async (text) => {
    const q = text || input.trim()
    if (!q || loading) return
    if (!apiKey) { setShowKeyInput(true); return }
    setMessages(prev => [...prev, { role: 'user', text: q }])
    setInput('')
    setLoading(true)
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 1000, system: buildContext(), messages: [{ role: 'user', content: q }] })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error.message)
      setMessages(prev => [...prev, { role: 'assistant', text: data.content.map(b => b.text || '').join('') }])
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', text: t.aiError, error: true }])
    }
    setLoading(false)
  }

  return (
    <div className={styles.wrap}>
      {showKeyInput && (
        <div className={styles.keyBox}>
          <div className={styles.keyTitle}>{t.aiKey}</div>
          <div className={styles.keyNote}>{t.aiKeyNote} <a href="https://console.anthropic.com" target="_blank" rel="noreferrer">console.anthropic.com</a></div>
          <div className={styles.keyRow}>
            <input type="password" placeholder="sk-ant-..." value={apiKey} onChange={e => saveKey(e.target.value)} />
            <button onClick={() => setShowKeyInput(false)}>{t.save}</button>
          </div>
        </div>
      )}
      <div className={styles.chat}>
        {messages.map((m, i) => (
          <div key={i} className={`${styles.msg} ${m.role === 'user' ? styles.user : styles.assistant} ${m.error ? styles.error : ''}`}>
            {m.text.split('\n').map((line, j) => <span key={j}>{line}<br /></span>)}
          </div>
        ))}
        {loading && <div className={`${styles.msg} ${styles.assistant} ${styles.typing}`}>{t.aiThinking}</div>}
        <div ref={bottomRef} />
      </div>
      <div className={styles.suggestions}>
        {[t.aiQ1, t.aiQ2, t.aiQ3, t.aiQ4].map(s => <button key={s} className={styles.chip} onClick={() => send(s)}>{s}</button>)}
      </div>
      <div className={styles.inputRow}>
        <input type="text" placeholder={t.aiPlaceholder} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} disabled={loading} />
        <button className={styles.sendBtn} onClick={() => send()} disabled={loading || !input.trim()}>{loading ? '...' : '→'}</button>
        <button className={styles.keyBtn} onClick={() => setShowKeyInput(v => !v)} title="API key">⚙</button>
      </div>
    </div>
  )
}

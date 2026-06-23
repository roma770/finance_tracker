import { LANGUAGES, CURRENCIES } from '../utils/i18n'
import styles from './Settings.module.css'

export default function Settings({ lang, currency, setLang, setCurrency, t }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>{t.language}</div>
        <div className={styles.grid}>
          {Object.entries(LANGUAGES).map(([code, l]) => (
            <button
              key={code}
              className={`${styles.optionBtn} ${lang === code ? styles.active : ''}`}
              onClick={() => setLang(code)}
            >
              <span className={styles.optionName}>{l.name}</span>
              <span className={styles.optionCode}>{code.toUpperCase()}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>{t.currency}</div>
        <div className={styles.grid}>
          {Object.entries(CURRENCIES).map(([code, c]) => (
            <button
              key={code}
              className={`${styles.optionBtn} ${currency === code ? styles.active : ''}`}
              onClick={() => setCurrency(code)}
            >
              <span className={styles.symbol}>{c.symbol}</span>
              <div className={styles.currInfo}>
                <span className={styles.optionName}>{code}</span>
                <span className={styles.optionSub}>{c.name}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

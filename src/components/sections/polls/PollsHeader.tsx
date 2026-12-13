'use client'

import { usePolls } from '@/hooks/usePolls'
import styles from './Polls.module.css'

/**
 * Page title and the one line of counts. It reads the same feed as the board — usePolls
 * polls on a timer, and a second subscriber costs one extra request every 30 seconds.
 */
export function PollsHeader() {
  const { data: polls } = usePolls()
  const open = polls?.filter(p => p.status === 'open').length
  const closed = polls?.filter(p => p.status === 'closed').length

  return (
    <header className={`${styles.shell} ${styles.head}`}>
      <h1 className={styles.title}>Polls</h1>
      {polls && (
        <p className={styles.counts}>
          <span><span className={styles.num}>{open}</span> open</span>
          <span><span className={styles.num}>{closed}</span> closed</span>
        </p>
      )}
    </header>
  )
}

import type { ReactNode } from 'react';
import styles from './MediaFrame.module.css';

/** A shared presentation mat for screenshots and playable media. */
export function MediaFrame({ children, aspectRatio = '16 / 9' }: { children: ReactNode; aspectRatio?: '16 / 9' | '1' }) {
  return <div className={styles.frame}><div className={styles.screen} style={{ aspectRatio }}>{children}</div></div>;
}

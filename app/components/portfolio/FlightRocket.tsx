import Image from 'next/image';
import { PaperExhaust } from '../PaperExhaust';
import styles from './portfolio.module.css';

export function FlightRocket() {
  return <div className={styles.flightRocket} aria-hidden="true"><div className={styles.trail}><PaperExhaust sizes="100px" /></div><Image src="/assets/hero/15-rocket-body.png" alt="" width={1024} height={1536} sizes="75px" /></div>;
}

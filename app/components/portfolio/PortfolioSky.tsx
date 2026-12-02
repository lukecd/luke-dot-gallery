import Image from 'next/image';
import styles from './portfolio.module.css';

/** One viewport-anchored original sky, shared by every scene without tiling. */
export function PortfolioSky() {
  return <div className={styles.portfolioSky} aria-hidden="true">
    <Image src="/assets/hero/01-sky-base.png" alt="" fill priority sizes="100vw" />
  </div>;
}

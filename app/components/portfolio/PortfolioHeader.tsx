import Image from 'next/image';
import { trackSectionJump } from '../../lib/analytics';
import Link from 'next/link';
import styles from './PortfolioHero.module.css';

export function PortfolioHeader() {
  return (
    <header className={styles.header}>
      <a className={styles.name} href="#top" onClick={() => trackSectionJump('launch', 'masthead')}>Luke Cassady-Dorion</a>
      <nav aria-label="Portfolio">
        <a href="#apps" onClick={() => trackSectionJump('apps', 'menu')}>Apps</a>
        <a href="#work" onClick={() => trackSectionJump('work', 'menu')}>Work</a>
        <Link href="/books">Library</Link>
        <a href="#contact" onClick={() => trackSectionJump('contact', 'menu')}>Contact</a>
      </nav>
      <Image className={styles.headerStar} src="/assets/hero/18-star-center-large.png" alt="" width={300} height={300} sizes="5vw" aria-hidden="true" />
    </header>
  );
}

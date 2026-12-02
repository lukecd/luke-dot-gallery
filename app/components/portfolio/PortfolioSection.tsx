import Image from 'next/image';
import type { ReactNode } from 'react';
import styles from './SpaceportMiddle.module.css';

type PortfolioSectionProps = {
  id: string;
  title: string;
  introduction?: string;
  divider?: boolean;
  className?: string;
  children: ReactNode;
};

/** One chapter boundary: a single rule, with the original paper star. */
export function PortfolioSection({ id, title, introduction, divider = true, className, children }: PortfolioSectionProps) {
  return (
    <section className={[styles.section, className].filter(Boolean).join(' ')} id={id} aria-labelledby={`${id}-title`}>
      {divider && <div className={styles.divider} aria-hidden="true">
        <Image src="/assets/hero/18-star-center-large.png" alt="" width={300} height={300} sizes="72px" />
      </div>}
      <header className={styles.sectionHeading}>
        <h2 id={`${id}-title`}>{title}</h2>
        {introduction && <p>{introduction}</p>}
      </header>
      {children}
    </section>
  );
}

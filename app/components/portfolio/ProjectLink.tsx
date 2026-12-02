import { trackEvent } from '../../lib/analytics';
import { FiArrowUpRight } from 'react-icons/fi';
import type { ReactNode } from 'react';
import styles from './SpaceportMiddle.module.css';

export function ProjectLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className={styles.action} href={href} target="_blank" rel="noreferrer" onClick={() => trackEvent('project_outbound', { link_url: href })}>
    {children}<FiArrowUpRight aria-hidden="true" />
  </a>;
}

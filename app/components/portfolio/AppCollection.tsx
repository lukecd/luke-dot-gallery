import { trackEvent } from '../../lib/analytics';
import { IPhonePreview } from './IPhonePreview';
import { portfolioApps } from './apps';
import { FiArrowUpRight } from 'react-icons/fi';
import { PortfolioSection } from './PortfolioSection';
import styles from './SpaceportMiddle.module.css';

export function AppCollection() {
  return <PortfolioSection id="apps" title="Apps" className={styles.appSection} divider={false} introduction="Apps that do useful things and bring a little more beauty to everyday life.">
    <div className={styles.apps}>
      {portfolioApps.map(app => <a className={styles.app} key={app.id} id={app.id} href={app.href} onClick={app.href.startsWith('https:') ? () => trackEvent('project_outbound', { link_url: app.href }) : undefined} aria-label={`Visit ${app.name} website`}>
        <div className={styles.phone}><IPhonePreview src={app.image} alt={`${app.name} opening screen`} sizes="(max-width: 800px) 40vw, min(16vw, clamp(160px, 21svh, 245px))" /></div>
        <h3><span>{app.name}</span><FiArrowUpRight aria-hidden="true" /></h3><p>{app.description}</p>
      </a>)}
    </div>
  </PortfolioSection>;
}

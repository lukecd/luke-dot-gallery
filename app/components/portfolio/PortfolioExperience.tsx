'use client';

import { ContactEnding } from './ContactEnding';
import { FlightRocket } from './FlightRocket';
import { PortfolioHero } from './PortfolioHero';
import { SpaceportMiddle } from './SpaceportMiddle';
import { PortfolioSky } from './PortfolioSky';
import { usePortfolioMotion } from './usePortfolioMotion';
import styles from './portfolio.module.css';

export function PortfolioExperience() {
  const root = usePortfolioMotion();
  return <main data-portfolio className={styles.page} ref={root}>
    <PortfolioSky />
    <PortfolioHero /><FlightRocket />
    <SpaceportMiddle />
    <ContactEnding />
  </main>;
}

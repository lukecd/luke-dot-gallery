import Image from 'next/image';
import { trackSectionJump } from '../../lib/analytics';
import { RocketExhaust } from '../RocketExhaust';
import { RocketSmokeSequence } from '../RocketSmokeSequence';
import { PortfolioHeader } from './PortfolioHeader';
import styles from './PortfolioHero.module.css';

function SpaceportArchitecture() {
  return <div className={styles.scenery} aria-hidden="true">
    <div className={styles.terrain}><Image src="/assets/hero/hangar/terrain.png" alt="" fill priority sizes="100vw" /></div>
    <div className={styles.apron}><Image src="/assets/hero/hangar/apron.png" alt="" fill priority sizes="100vw" /></div>
    <div className={styles.frame}><Image src="/assets/hero/hangar/frame.png" alt="" fill priority sizes="100vw" /></div>
    <Image className={styles.starWest} src="/assets/hero/17-star-west-large.png" alt="" width={300} height={300} sizes="5vw" />
    <Image className={styles.starHigh} src="/assets/hero/18-star-center-large.png" alt="" width={300} height={300} sizes="5vw" />
    <Image className={styles.starEast} src="/assets/hero/19-star-east-large.png" alt="" width={300} height={300} sizes="4vw" />
    <Image className={styles.starLow} src="/assets/hero/20-star-west-mid.png" alt="" width={300} height={300} sizes="3vw" />
  </div>;
}

function HeroRocket() {
  return <div className={styles.rocket} aria-hidden="true">
    <RocketExhaust />
    <RocketSmokeSequence className={styles.launchSmoke} />
    <div className={styles.lifting}>
      <Image src="/assets/hero/hangar/rocket.png" alt="" fill priority sizes="(max-width: 700px) 38vw, 42vh" />
    </div>
  </div>;
}

export function PortfolioHero() {
  return <section className={styles.launch} id="top" data-launch aria-label="Introduction and rocket launch">
    <div className={styles.stage} data-launch-stage>
      <SpaceportArchitecture />
      <PortfolioHeader />
      <div className={styles.introduction}>
        <h1>
          <span>I build products,</span>{' '}
          <span>from the first idea</span>{' '}
          <span>through launch</span>{' '}
          <span>and beyond.</span>
        </h1>
        <a className={styles.cta} href="#apps" onClick={() => trackSectionJump('apps', 'hero_launch')}>Scroll to launch <span aria-hidden="true">↓</span></a>
      </div>
      <HeroRocket />
    </div>
  </section>;
}

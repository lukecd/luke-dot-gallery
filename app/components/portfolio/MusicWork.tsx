import Image from 'next/image';
import { SiApple, SiSpotify } from 'react-icons/si';
import { projects } from '../../content';
import { MediaFrame } from './MediaFrame';
import { PortfolioSection } from './PortfolioSection';
import { ProjectLink } from './ProjectLink';
import styles from './SpaceportMiddle.module.css';

export function MusicWork() {
  const album = projects.travelBackToTheNow;
  return <PortfolioSection id="music" title="Music">
    <article className={styles.album}>
      <div className={styles.albumCopy}>
        <h3 className={styles.projectTitle}>{album.title}</h3>
        <p className={styles.eyebrow}>Space Within</p>
        <p className={styles.description}>{album.description}</p>
        <div className={styles.albumLinks}>
          <ProjectLink href={album.links[0].href}><SiApple aria-hidden="true" />Apple Music</ProjectLink>
          <ProjectLink href={album.links[1].href}><SiSpotify aria-hidden="true" />Spotify</ProjectLink>
        </div>
      </div>
      <div className={styles.albumArtwork}><MediaFrame aspectRatio="1"><Image className={styles.albumImage} src="/images/travel-back-to-the-now.png" alt="Travel Back to the Now album cover" width={592} height={592} sizes="(max-width: 800px) 84vw, min(40vw, 580px)" /></MediaFrame></div>
    </article>
  </PortfolioSection>;
}

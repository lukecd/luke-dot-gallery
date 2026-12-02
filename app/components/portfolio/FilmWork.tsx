import { projects } from '../../content';
import { PortfolioSection } from './PortfolioSection';
import { ProjectLink } from './ProjectLink';
import { MediaFrame } from './MediaFrame';
import styles from './SpaceportMiddle.module.css';

const films = [
  { ...projects.cheerAmbassadors, id: 'cheer', embed: 'https://www.youtube-nocookie.com/embed/F71UCJ-nd2U?rel=0' },
  { ...projects.lamontDesign, id: 'lamont', embed: 'https://player.vimeo.com/video/160713735?h=354e808d5d' },
];

export function FilmWork() {
  return <PortfolioSection id="creative" title="Film">
    <div className={styles.films}>
      {films.map(film => <article key={film.title} id={film.id}>
        <MediaFrame><iframe src={film.embed} title={film.title} loading="lazy" allowFullScreen /></MediaFrame>
        <h3 className={styles.projectTitle}>{film.title}</h3>
        <p className={styles.eyebrow}>{film.kind}</p>
        <p className={styles.description}>{film.description}</p>
        <ProjectLink href={film.link.href}>Watch the film</ProjectLink>
      </article>)}
    </div>
  </PortfolioSection>;
}

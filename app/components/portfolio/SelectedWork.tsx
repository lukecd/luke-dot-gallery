import Image from 'next/image';
import { projects } from '../../content';
import { PortfolioSection } from './PortfolioSection';
import { ProjectLink } from './ProjectLink';
import { MediaFrame } from './MediaFrame';
import styles from './SpaceportMiddle.module.css';

export function SelectedWork() {
  return <PortfolioSection id="work" title="Work">
    <div className={styles.workProjects}>
      <article className={styles.documentation} id="dflow" aria-labelledby="dflow-title">
        <h3 className={styles.srOnly} id="dflow-title">{projects.dflowDocs.title}</h3>
        <MediaFrame><Image className={styles.documentationImage} src="/images/dflow-docs.webp" alt="DFlow documentation homepage" width={1393} height={965} sizes="(max-width: 800px) 84vw, min(88vw, 800px)" /></MediaFrame>
        <div className={styles.documentationCaption}>
          <p>{projects.dflowDocs.description}</p>
          <ProjectLink href={projects.dflowDocs.link.href}>Explore the docs</ProjectLink>
        </div>
      </article>
      <article className={styles.explainer} id="grok" aria-labelledby="das-title">
        <MediaFrame><iframe src="https://www.youtube-nocookie.com/embed/9Y5rc8OC6yE?rel=0" title="Grok DAS in five minutes" loading="lazy" allowFullScreen /></MediaFrame>
        <div>
          <h3 className={styles.projectTitle} id="das-title">{projects.grokDas.title}</h3>
          <p className={styles.description}>{projects.grokDas.description}</p>
          <ProjectLink href={projects.grokDas.link.href}>Watch the explainer</ProjectLink>
        </div>
      </article>
    </div>
  </PortfolioSection>;
}

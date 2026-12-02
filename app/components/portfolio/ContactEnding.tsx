import Image from 'next/image';
import { ContactScene } from '../ContactScene';
import { StarField } from '../StarField';
import styles from './ContactEnding.module.css';

/** Preserve the original landing world and form in a document-flow scene. */
export function ContactEnding() {
  return <div className={styles.section} data-landing>
    <div className={styles.stage} data-landing-stage>
      <Image className={styles.stars} src="/assets/hero/02-planets-dots-only.png" alt="" fill sizes="100vw" />
      <StarField />
      <ContactScene isActive showMedia />
    </div>
  </div>;
}

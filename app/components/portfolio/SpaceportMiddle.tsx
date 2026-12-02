import { AppCollection } from './AppCollection';
import { SelectedWork } from './SelectedWork';
import { CreativeWork } from './CreativeWork';
import styles from './SpaceportMiddle.module.css';

/** One continuous gallery; the hangar artwork belongs only to the opening. */
export function SpaceportMiddle() {
  return <div className={styles.middle}>
    <div className={styles.content}>
      <AppCollection />
      <SelectedWork />
      <CreativeWork />
    </div>
  </div>;
}

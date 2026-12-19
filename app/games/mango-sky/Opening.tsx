import Image from "next/image";
import { assets } from "./story";
import styles from "./story.module.css";

export function Opening() {
  return <header className={styles.opening}>
    <Image className={styles.summit} src={assets + "summit-valley.jpg"}
      alt="A tiny elephant on the ridge of a vast valley of rice terraces at sunrise."
      width={2048} height={1020} unoptimized preload />
    <div className={styles.title}>
      <h1><Image src={assets + "logo.webp"} alt="Mango Sky" width={1774} height={887} unoptimized preload /></h1>
      <p>An adventure game for iPhone</p>
    </div>
    <a className={styles.jump} href="#notify">Get notified</a>
  </header>;
}

import Image from "next/image";
import { FiArrowDown } from "react-icons/fi";
import { assets, chapters, type Labels } from "./story";
import { Gameplay } from "./Gameplay";
import styles from "./story.module.css";

export function Opening({ labels }: { labels: Labels }) {
  return <div className={styles.opening}>
    <div className={styles.fireflies} aria-hidden><i /><i /><i /><i /><i /><i /></div>
    <h1><Image src={assets + "logo.webp"} alt="Mango Sky" width={1774} height={887} unoptimized preload /></h1>
    <div className={styles.actions}>
      <Gameplay labels={labels} />
      <noscript><a href={assets + "gameplay.mp4"}>{labels.play}</a></noscript>
      <a href={"#" + chapters[1].id}>{labels.scroll}<FiArrowDown aria-hidden /></a>
    </div>
  </div>;
}

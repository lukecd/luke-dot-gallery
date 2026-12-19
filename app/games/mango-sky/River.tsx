import Image from "next/image";
import Link from "next/link";
import { FiArrowUp } from "react-icons/fi";
import { assets, type Labels } from "./story";
import { Gameplay } from "./Gameplay";
import styles from "./story.module.css";

export function River({ labels, line }: { labels: Labels; line: string }) {
  return <>
    <div className={styles.ending}>
      <Image src={assets + "icon.webp"} width={88} height={88} alt="" unoptimized />
      <h2>{line}</h2>
      <Gameplay labels={labels} />
    </div>
    <footer className={styles.footer}>
      <Link href="/">Luke.gallery</Link>
      <a href="#start">{labels.top}<FiArrowUp aria-hidden /></a>
    </footer>
  </>;
}

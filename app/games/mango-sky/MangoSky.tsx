import Image from "next/image";
import { Lora } from "next/font/google";
import { Opening } from "./Opening";
import { LaunchSignup } from "./LaunchSignup";
import { assets, landscapes } from "./story";
import styles from "./story.module.css";

const lora = Lora({ subsets: ["latin"], style: ["normal", "italic"], variable: "--story-serif" });

function ShadowTheatre() {
  return <div className={styles.theatre}>
    <p>Before dawn, a young elephant hears his mother calling from somewhere beyond the hills. His journey to find her takes him through the mountains of northern Thailand, across sunlit rice terraces, through bustling village markets and down to the banks of great rivers.</p>
    <Image src={assets + "family.jpg"} width={1920} height={956} unoptimized
      alt="In silhouette against a glowing screen, the little elephant reaches up to touch his mother’s trunk." />
    <p>Mango Sky draws inspiration from traditional Thai shadow theatre (<span lang="th">หนังตะลุง</span>, <em>Nang Talung</em>), where puppeteers tell stories through silhouettes cast onto an illuminated screen. As morning breaks, those silhouettes give way to a world of hand-painted landscapes, rich with the colours and sounds of rural Thailand.</p>
  </div>;
}

function Landscapes() {
  return <div className={styles.landscapes}>
    {landscapes.map(({ file, ...image }) => <div key={file} className={styles.scene}>
      <Image {...image} alt={image.alt} src={assets + file} unoptimized />
    </div>)}
  </div>;
}

export function MangoSky() {
  return <main className={`${styles.story} ${lora.variable}`}>
    <Opening />
    <ShadowTheatre />
    <Landscapes />
    <LaunchSignup />
  </main>;
}

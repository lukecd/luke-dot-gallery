"use client";

import Image from "next/image";
import { useTerraceCamera } from "./useTerraceCamera";
import { FiPause, FiPlay, FiSmartphone } from "react-icons/fi";
import { assets } from "./story";
import styles from "./story.module.css";

export function Opening({ children }: { children: React.ReactNode }) {
  const { stage, wide, move, crossing, footprint, tree, theatre, playing, togglePlayback } = useTerraceCamera();

  return <div ref={stage} className={styles.camera} data-shot="wide">
    <div className={styles.spread}>
      <header className={styles.opening}>
        <video ref={wide} className={styles.summit} poster={assets + "summit-valley.jpg"}
          muted playsInline loop preload="metadata" disablePictureInPicture
          aria-label="A young elephant runs across the rice terraces at sunrise and somersaults over the water. Scroll to follow him under wooden platforms and across the flooded terraces, then scroll again to see him find a larger elephant’s footprint." />
        <video ref={move} className={styles.move} muted playsInline disablePictureInPicture aria-hidden />
        <video ref={crossing} className={styles.crossing} muted playsInline loop preload="auto" disablePictureInPicture aria-hidden />
        <video ref={footprint} className={styles.footprint} muted playsInline preload="auto" disablePictureInPicture aria-hidden />
        <div className={styles.playhouse} hidden>
          <div className={styles.screen}>
            <canvas width="2048" height="1020" ref={theatre} role="img"
              aria-label="The terraces become a shadow theatre. The calf and his mother reach towards each other in silhouette." />
          </div>
        </div>
        <div ref={tree} className={styles.tree} aria-hidden>
          <Image src={assets + "tracking/teak.webp"} width={2560} height={1240} alt="" unoptimized loading="eager" fetchPriority="low" />
        </div>
        <div className={styles.topline}>
          <span><FiSmartphone aria-hidden />Coming to iPhone</span>
          <a className={styles.jump} href="#notify">Get notified</a>
        </div>
        <div className={styles.title}>
          <h1><Image src={assets + "logo.webp"} alt="Mango Sky" width={1774} height={887} unoptimized preload /></h1>
          <p>A Lost Elephant’s Journey Home</p>
        </div>
        <button type="button" className={styles.playback} onClick={togglePlayback}
          aria-label={playing ? "Pause the opening" : "Play the opening"}>
          {playing ? <FiPause aria-hidden /> : <FiPlay aria-hidden />}
        </button>
      </header>
      <div className={styles.intro}>{children}</div>
    </div>
  </div>;
}

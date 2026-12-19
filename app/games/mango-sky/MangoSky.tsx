"use client";

import Image from "next/image";
import { useState } from "react";
import { Opening } from "./Opening";
import { River } from "./River";
import { StoryNav } from "./StoryNav";
import { assets, chapters, copy, type Language } from "./story";
import { useStoryScroll } from "./useStoryScroll";
import styles from "./story.module.css";

export function MangoSky() {
  const [language, setLanguage] = useState<Language>("en");
  const labels = copy[language];
  const { stage, movie, active } = useStoryScroll();

  return <main lang={language} className={styles.story}>
    <div className={styles.stage} ref={stage}>
      <p className="sr-only">{labels.story}</p>
      <video ref={movie} muted playsInline preload="none" poster={assets + "theatre.jpg"}
        className={styles.dawn} aria-hidden />
      {chapters.map((chapter, index) => {
        const line = chapter[language];
        return <section key={chapter.id} data-scene={chapter.id} className={styles.scene} inert={active !== index}>
          {"image" in chapter && <Image src={assets + chapter.image + ".webp"} alt="" fill unoptimized
            style={{ objectFit: "cover", objectPosition: chapter.focus }} />}
          {chapter.id === "start" ? <Opening labels={labels} /> :
            chapter.id === "river" ? <River labels={labels} line={line} /> :
              <h2 className={styles.line}>{line}</h2>}
        </section>;
      })}
      <StoryNav language={language} setLanguage={setLanguage} active={active} />
    </div>
    <div className={styles.track} aria-hidden>
      {chapters.map(chapter => <div key={chapter.id} id={chapter.id} />)}
    </div>
  </main>;
}

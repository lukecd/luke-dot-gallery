import { useRef } from "react";
import { FiX } from "react-icons/fi";
import { FaPlay } from "react-icons/fa6";
import { assets, type Labels } from "./story";
import styles from "./story.module.css";

export function Gameplay({ labels }: { labels: Labels }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const movie = useRef<HTMLVideoElement>(null);

  function open() {
    dialog.current?.showModal();
    // Keep the native controls available if inline playback is restricted.
    movie.current?.play().catch(() => {});
  }

  function stop() {
    if (!movie.current) return;
    movie.current.pause();
    movie.current.currentTime = 0;
  }

  return <>
    <button className={styles.play} onClick={open} aria-haspopup="dialog">
      <FaPlay aria-hidden />{labels.play}
    </button>
    <dialog ref={dialog} className={styles.dialog} aria-label={labels.play} onClose={stop}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <button aria-label={labels.close} onClick={() => dialog.current?.close()}><FiX aria-hidden /></button>
      <video ref={movie} controls playsInline preload="none" aria-label={labels.video} src={assets + "gameplay.mp4"} />
    </dialog>
  </>;
}

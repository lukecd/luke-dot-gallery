import { useEffect, useRef, useState } from "react";
import { assets } from "./story";

export function useStoryScroll() {
  const stage = useRef<HTMLDivElement>(null);
  const movie = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const element = stage.current!;
    const video = movie.current!;
    const scenes = element.querySelectorAll<HTMLElement>("[data-scene]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let failed = false;

    function update() {
      frame = 0;
      const position = Math.min(scenes.length - 1, Math.max(0, window.scrollY / element.getBoundingClientRect().height));
      const current = Math.round(position);
      setActive(current);

      // The opening and dawn share the continuous stride. Later paintings
      // dissolve over the previous frame, with a pause around each anchor.
      scenes.forEach((scene, index) => {
        const distance = reduced.matches ? current - index : position - index;
        const incoming = index === 0 ? 1 : (distance + 0.8) / 0.6;
        scene.style.opacity = String(Math.max(0, Math.min(1, incoming)));
        // Fade the words separately so successive lines never overlap.
        scene.style.setProperty("--text", String(Math.max(0, Math.min(1, (0.5 - Math.abs(distance)) * 5))));
      });

      const progress = Math.min(1, reduced.matches || failed ? current : position);
      video.style.objectPosition = (34.5 - progress * 14) + "% 78%";
      if (reduced.matches || failed) {
        if (video.hasAttribute("src")) {
          video.removeAttribute("src");
          video.load();
        }
        const poster = assets + (current ? "dawn.jpg" : "theatre.jpg");
        if (video.getAttribute("poster") !== poster) video.poster = poster;
      } else if (position > 0 && position < 2 && !video.hasAttribute("src")) {
        video.preload = "auto";
        video.src = assets + "dawn.mp4";
        video.load();
      } else if (Number.isFinite(video.duration) && position < 2) {
        const target = progress * (video.duration - 0.04);
        if (Math.abs(video.currentTime - target) > 0.016) video.currentTime = target;
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function fallback() {
      failed = true;
      schedule();
    }
    update();
    window.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    video.addEventListener("loadedmetadata", schedule);
    video.addEventListener("error", fallback);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      video.removeEventListener("loadedmetadata", schedule);
      video.removeEventListener("error", fallback);
    };
  }, []);

  return { stage, movie, active };
}

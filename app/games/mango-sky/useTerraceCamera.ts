import { useEffect, useRef, useState } from "react";
import { lightStage } from "./shadowTheatre";
import { assets } from "./story";

// Godot frame 5290 opens both edits. Each wraps when the calf is offscreen.
const wideEdit = { first: 5140, end: 5526, file: "summit.mp4" };
const phoneEdit = { first: 5218, end: 5445, file: "summit-narrow.mp4" };
const starts = [5156, 5196, 5236, 5276, 5316, 5356, 5396, 5436, 5464];
const fps = 30;

function angleAt(time: number, edit: typeof wideEdit) {
  let frame = 5290 + time * fps;
  if (frame >= edit.end) frame -= edit.end - edit.first;
  // The first take includes the wide shot's exit and re-entry in its lead-in.
  const start = starts.find(value => value >= frame - 13) ?? starts[0];
  if (frame > start + 13) frame -= edit.end - edit.first;
  const lead = start === starts[0] ? 68 : 27;
  return { start, offset: (frame - start + lead) / fps, lead };
}

// 30 fps source frames. Leave enough ground before takeoff for the trunk to
// reach the calf, then let any jump or low passage finish before we cut.
const actionWindows = [
  [5216, 5269], [5347, 5394], [5480, 5517], [5608, 5656],
  [5734, 5769], [5855, 5901], [5903, 5939], [5960, 6023],
  [6029, 6069], [6074, 6105], [6115, 6158],
];

function smooth(value: number) {
  const t = Math.max(0, Math.min(value, 1));
  return t * t * (3 - 2 * t);
}

export function useTerraceCamera() {
  const stage = useRef<HTMLDivElement>(null);
  const wide = useRef<HTMLVideoElement>(null);
  const move = useRef<HTMLVideoElement>(null);
  const crossing = useRef<HTMLVideoElement>(null);
  const footprint = useRef<HTMLVideoElement>(null);
  const tree = useRef<HTMLDivElement>(null);
  const theatre = useRef<HTMLCanvasElement>(null);
  const active = useRef<HTMLVideoElement | null>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const root = stage.current!;
    const opening = wide.current!;
    const take = move.current!;
    const loop = crossing.current!;
    const arrival = footprint.current!;
    const canvas = theatre.current!;
    const playhouse = canvas.parentElement!.parentElement!;
    let paint: Awaited<ReturnType<typeof lightStage>> | undefined;
    let loading = false;
    let disposed = false;
    let target = 0;
    let revealAmount = 0;
    let inView = true;
    let last = 0;

    function prepareStage() {
      if (loading) return;
      loading = true;
      lightStage(canvas).then(draw => {
        if (disposed) return;
        paint = draw;
        delete root.dataset.still;
        scroll();
        schedule();
      }).catch(() => {
        loading = false;
        if (!disposed) root.dataset.still = "";
      });
    }

    function reveal(now: number) {
      if (!paint || !inView || active.current !== arrival) return;
      // Let the calf finish looking up even if the reader scrolls ahead.
      const goal = arrival.currentTime < 3.9 ? 0 : target;
      const dt = Math.min(50, now - last);
      last = now;
      revealAmount += Math.max(-dt / 550, Math.min(dt / 1400, goal - revealAmount));
      playhouse.hidden = revealAmount <= 0;
      if (revealAmount > 0) paint(revealAmount, arrival.currentTime);
    }

    const foreground = tree.current!;
    const trunk = foreground.querySelector("img")!;
    const players = [opening, take, loop, arrival];
    const narrow = matchMedia("(max-aspect-ratio: 6/5)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let pace = 1;
    let edit = wideEdit;
    let following = false;
    let animation = 0;
    let lead = 0;
    let duration = 114;
    let firstFrame = 0;
    let wantsPrint = false;
    let returningTo = loop;
    let pass: { forward: boolean; position: number; last: number; switched: boolean } | null = null;

    function play(player: HTMLVideoElement) {
      if (!paused.current) player.play().then(() => {
        if (active.current === player) setPlaying(true);
      }).catch(() => {
        if (active.current === player) setPlaying(false);
      });
    }
    function show(player: HTMLVideoElement) {
      if (player !== arrival) {
        playhouse.hidden = true;
        revealAmount = 0;
      }
      active.current = player;
      root.dataset.shot = player === opening ? "wide" : player === take ? "move" : player === loop ? "crossing" : "footprint";
      for (const other of players) if (other !== player) other.pause();
      play(player);
    }
    function schedule() {
      if (!animation) animation = requestAnimationFrame(track);
    }

    function track(now: number) {
      animation = 0;
      if (!following || paused.current) return;
      const player = active.current;
      if (player !== take && player !== loop && player !== arrival) return;
      const follow = player === take ? smooth((take.currentTime * fps - lead) / duration) : 1;
      if (player === take) root.style.setProperty("--follow", String(follow));
      if (player === arrival) {
        root.style.setProperty("--settle", String(smooth(arrival.currentTime / 2)));
      }

      if (!pass && wantsPrint !== (player === arrival) && trunk.naturalWidth) {
        const frame = (player === take ? firstFrame : 5559) + player.currentTime * fps;
        const busy = actionWindows.some(([from, until]) => frame >= from && frame < until);
        if (!wantsPrint || (follow > .96 && !busy && arrival.readyState >= 3 && !arrival.seeking)) {
          if (wantsPrint) returningTo = player;
          pass = { forward: wantsPrint, position: 0, last: now, switched: false };
          foreground.style.display = "block";
        }
      }
      if (pass) {
        // Change shots only when the opaque middle of the bark covers the viewport.
        pass.position += Math.min(50, now - pass.last);
        pass.last = now;
        const fraction = Math.min(1, pass.position / 1050);
        const shift = (1 - 2 * fraction) * (pass.forward ? 1 : -1);
        trunk.style.transform = `translate3d(calc(${shift * 51}vw + ${shift * 51 - 50}%), 0, 0)`;
        if (!pass.forward && fraction >= .5) {
          root.style.setProperty("--settle", String(1 - smooth((fraction - .5) * 2)));
        }
        if (fraction >= .5 && !pass.switched) {
          pass.switched = true;
          root.style.setProperty("--follow", "1");
          if (pass.forward) show(arrival);
          else {
            show(returningTo);
            arrival.currentTime = 0;
          }
        }
        if (fraction === 1) {
          foreground.style.display = "";
          pass = null;
        }
      }
      if (active.current === arrival) {
        reveal(now);
        if ((target || revealAmount) && paint && inView) schedule();
      }
      if (pass || (wantsPrint !== (active.current === arrival) && !arrival.error && !(trunk.complete && !trunk.naturalWidth)) ||
          (player === take && follow < 1) || (player === arrival && arrival.currentTime < 2.5)) schedule();
    }
    function beginMove() {
      following = true;
      const angle = angleAt(opening.currentTime, edit);
      lead = angle.lead;
      firstFrame = angle.start - lead;
      duration = angle.start === 5464 ? 95 : 114;
      take.src = assets + "tracking/" + angle.start + ".mp4";
      take.onloadedmetadata = () => {
        if (!following) return;
        const now = angleAt(opening.currentTime, edit);
        take.currentTime = now.start === angle.start ? now.offset : angle.offset;
      };
      take.onseeked = () => {
        if (!following) return;
        take.onseeked = null;
        show(take);
        if (!arrival.src) arrival.src = assets + "tracking/footprint.mp4";
        else arrival.currentTime = 0;
        prepareStage();
        if (!loop.src) loop.src = assets + "tracking/crossing.mp4";
        else loop.currentTime = 0;
      };
    }
    function reset() {
      following = false;
      cancelAnimationFrame(animation);
      animation = 0;
      pass = null;
      foreground.style.display = "";
      root.style.setProperty("--settle", "0");
      root.style.setProperty("--follow", "0");
      show(opening);
    }
    function resumeScene() {
      pass = null;
      foreground.style.display = "";
      take.onloadedmetadata = take.onseeked = null;
      // The browser can restore a reader here on reload or rotation.
      following = true;
      prepareStage();
      returningTo = loop;
      root.style.setProperty("--settle", "1");
      root.style.setProperty("--follow", "1");
      if (!loop.src) loop.src = assets + "tracking/crossing.mp4";
      if (!arrival.src) arrival.src = assets + "tracking/footprint.mp4";
      arrival.currentTime = 4;
      show(arrival);
      revealAmount = target;
    }
    function scroll() {
      if (reduced.matches) return;
      const bounds = root.getBoundingClientRect();
      // Move the live picture and titles with the finger even before the
      // tracking clip has buffered. Keep desktop timing unchanged.
      const height = opening.parentElement!.offsetHeight;
      const progress = -bounds.top / height * pace;
      const phone = pace > 1;
      if (phone) {
        const swipe = Math.min(height * .12, Math.max(0, -bounds.top));
        root.style.setProperty("--swipe", swipe + "px");
      }
      const reading = progress - 3.88;
      root.style.setProperty("--read", String(smooth(reading / .76)));
      root.style.setProperty("--ink", String(smooth((progress - 4.08) / .59)));
      root.toggleAttribute("data-reading", reading > 0);
      target = Math.min(1, Math.max(0, (progress - 2.08) / 1.72));
      if (progress < (phone ? .004 : .035) && following) reset();
      if (progress > 1.15) wantsPrint = true;
      if (progress < 1.03) wantsPrint = false;
      inView = bounds.bottom > 0;
      // A large scroll can skip the tracking shot entirely. Land on the
      // framed illustration before bringing any type over the picture.
      if (reading > 0 && inView && (active.current !== arrival || revealAmount < 1 || playhouse.hidden)) {
        if (active.current !== arrival || arrival.currentTime < 3.9) resumeScene();
        revealAmount = 1;
        if (paint) {
          playhouse.hidden = false;
          paint(1, arrival.currentTime);
        }
      } else if (progress >= 2.08 && inView && !following) resumeScene();
      else if (progress >= (phone ? .025 : .12) && inView && !following) beginMove();
      if (following) schedule();
    }
    function resize() {
      pace = Number(getComputedStyle(root).getPropertyValue("--pace")) || 1;
      scroll();
    }
    function load() {
      edit = narrow.matches ? phoneEdit : wideEdit;
      paused.current = reduced.matches;
      setPlaying(false);
      opening.src = assets + edit.file;
      reset();
      resize();
    }
    take.onplaying = loop.onplaying = arrival.onplaying = schedule;
    arrival.onended = () => {
      if (active.current !== arrival) return;
      // After his ear lifts, only the final three-second breathing cycle repeats.
      arrival.currentTime = 4;
      play(arrival);
    };
    take.onended = () => {
      if (following && active.current === take) {
        returningTo = loop;
        root.style.setProperty("--follow", "1");
        show(loop);
      }
    };
    take.onerror = loop.onerror = () => { if (following) reset(); };
    load();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    narrow.addEventListener("change", load);
    reduced.addEventListener("change", load);
    return () => {
      disposed = true;
      cancelAnimationFrame(animation);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      narrow.removeEventListener("change", load);
      reduced.removeEventListener("change", load);
      take.onloadedmetadata = take.onseeked = null;
      for (const player of players) player.onplaying = player.onended = player.onerror = null;
    };
  }, []);

  function togglePlayback() {
    const player = active.current;
    if (!player) return;
    paused.current = !player.paused;
    if (paused.current) {
      player.pause();
      setPlaying(false);
    } else player.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }

  return { stage, wide, move, crossing, footprint, tree, theatre, playing, togglePlayback };
}

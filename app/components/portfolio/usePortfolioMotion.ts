import { useEffect, useRef } from 'react';
import { trackSectionView, type AnalyticsSectionId } from '../../lib/analytics';
import { getLaunchMotion } from '../../lib/launchMotion';
import { getLandingMotion } from '../../lib/landingMotion';
import { fraction, smoothstep } from '../../lib/scrollMotion';

/** Reuses the original flight choreography and sprite frames against real document sections. */
export function usePortfolioMotion() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0;
    let lastSection: AnalyticsSectionId | undefined;
    const sections = Array.from(root.current?.querySelectorAll<HTMLElement>('section[id]') ?? []);
    const update = () => {
      const node = root.current;
      const end = node?.querySelector<HTMLElement>('[data-landing]');
      if (!node || !end) return;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const visible = sections.filter(section => section.getBoundingClientRect().top <= vh * .4).at(-1);
      const sectionId = (visible?.id === 'top' || !visible ? 'launch' : visible.id) as AnalyticsSectionId;
      if (sectionId !== lastSection) { trackSectionView(sectionId); lastSection = sectionId; }
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const launch = getLaunchMotion(reduced ? 0 : Math.min(y / vh, 1));
      const endTop = end.getBoundingClientRect().top + y;
      const landProgress = reduced ? 1 : fraction(y, endTop, endTop + Math.max(end.offsetHeight - vh, 1));
      const landing = getLandingMotion(reduced ? 1 : landProgress);
      // Touchdown completes at .84; let the landing read before showing the panel.
      const formReveal = reduced ? 1 : smoothstep(fraction(landProgress, .9, 1));
      const travel = fraction(y, vh * .72, endTop);
      const values: Record<string, string | number> = {
        '--hero-title-opacity': 1 - smoothstep(fraction(y / vh, .04, .28)),
        '--hangar-opacity': launch.hangarOpacity,
        '--rocket-lift': `${launch.rocketLift}svh`, '--hero-rocket-opacity': launch.rocketOpacity,
        '--smoke-opacity': launch.smokeOpacity, '--smoke-scale': launch.smokeScale,
        '--smoke-drift': `${launch.smokeDrift}svh`, '--exhaust-opacity': launch.exhaustOpacity,
        '--smoke-column': Math.max(launch.smokeFrame - 1, 0) % 3, '--smoke-row': Math.floor(Math.max(launch.smokeFrame - 1, 0) / 3),
        '--smoke-image': 'url("/assets/launch/rocket-smoke-sprite.png")',
        '--flight-x': `${-8 + travel * 100}vw`,
        '--flight-opacity': reduced ? 0 : smoothstep(fraction(y / vh, .7, 1)) * (1 - smoothstep(fraction(landProgress, 0, .28))),
        '--contact-rocket-land': landing.rocketLand, '--contact-rocket-opacity': landing.rocketOpacity,
        '--contact-exhaust-opacity': landing.exhaustOpacity, '--contact-exhaust-length': landing.exhaustLength,
        '--contact-smoke-opacity': landing.smokeOpacity, '--contact-smoke-scale': landing.smokeScale,
        '--contact-smoke-column': Math.max(landing.smokeFrame - 1, 0) % 3, '--contact-smoke-row': Math.floor(Math.max(landing.smokeFrame - 1, 0) / 3),
        '--contact-sky-reveal': smoothstep(fraction(landProgress, 0, .4)),
        '--contact-plain-reveal': smoothstep(fraction(landProgress, .1, .34)),
        '--contact-terrain-reveal': smoothstep(fraction(landProgress, .22, .52)),
        '--contact-pad-reveal': smoothstep(fraction(landProgress, .4, .62)),
        '--contact-rocks-reveal': smoothstep(fraction(landProgress, .38, .62)),
        '--contact-form-reveal': formReveal,
        '--contact-form-visibility': formReveal > 0 ? 'visible' : 'hidden',
      };
      for (const [key, value] of Object.entries(values)) node.style.setProperty(key, String(value));
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    if (root.current) observer.observe(root.current);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    media.addEventListener('change', schedule);
    update();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); media.removeEventListener('change', schedule); };
  }, []);
  return root;
}

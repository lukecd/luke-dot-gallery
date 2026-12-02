import Image from 'next/image';
import frames from '../../../public/assets/devices/apple/frames.json';
import styles from './IPhonePreview.module.css';

const frame = frames.iphone;
const screen = frame.screen;
const percent = (value: number, total: number) => `${value / total * 100}%`;

/** Screen coordinates are supplied with Apple's artwork; no simulated hardware. */
export function IPhonePreview({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  return (
    <div className={styles.device} style={{ aspectRatio: `${frame.width} / ${frame.height}` }}>
      <div className={styles.screen} style={{
        left: percent(screen.x, frame.width),
        top: percent(screen.y, frame.height),
        width: percent(screen.width, frame.width),
        height: percent(screen.height, frame.height),
        borderRadius: `${percent(screen.radius, screen.width)} / ${percent(screen.radius, screen.height)}`,
      }}>
        <Image src={src} alt={alt} fill sizes={sizes} />
      </div>
      <Image className={styles.bezel} src="/assets/devices/apple/iphone.webp" alt="" aria-hidden="true" fill sizes={sizes} />
    </div>
  );
}

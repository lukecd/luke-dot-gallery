import Image from "next/image";

type HeroLayerProps = {
  src: string;
  className: string;
  priority?: boolean;
  sizes?: string;
};

function HeroLayer({ src, className, priority = false, sizes = "100vw" }: HeroLayerProps) {
  return <Image src={src} alt="" fill priority={priority} sizes={sizes} className={`layer ${className}`} />;
}

export function StarField() {
  return <div className="star-field" aria-hidden="true">{[["17-star-west-large.png", "star star-west-large"], ["18-star-center-large.png", "star star-center-large"], ["19-star-east-large.png", "star star-east-large"], ["20-star-west-mid.png", "star star-west-mid"], ["21-star-east-small.png", "star star-east-small"]].map(([file, className]) => <HeroLayer key={file} src={`/assets/hero/${file}`} className={className} sizes="7vw" />)}</div>;
}

import { cards } from "./puppetAtlas";
import { assets } from "./story";

const joints = new Map(cards.map(card => [card[0], card]));
const tau = Math.PI * 2;
type Brush = CanvasRenderingContext2D;
type Pose = Record<string, number>;

function ease(from: number, to: number, value: number) {
  const u = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return u * u * (3 - 2 * u);
}

// The same parent-relative pivots and clockwise screen coordinates as calf.gd.
function perform(ctx: Brush, sheet: HTMLImageElement, pose: Pose,
  hipX: number, hipY: number, scale: number, mirror: boolean, rods: number) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.scale(mirror ? -scale : scale, scale);

  function joint(name: string) {
    const card = joints.get(name)!;
    if (card[1]) joint(card[1]);
    ctx.translate(card[9], card[10]);
    ctx.rotate(-(pose[name] || 0) * Math.PI / 180);
  }

  if (rods > 0) {
    ctx.save();
    ctx.globalAlpha *= rods * .36;
    ctx.strokeStyle = "#270d18";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-34, 490);
    ctx.moveTo(205, -109);
    ctx.lineTo(254, 490);
    ctx.stroke();
    ctx.restore();
  }
  for (const [name, , , x, y, w, h, left, top] of cards) {
    ctx.save();
    joint(name);
    ctx.drawImage(sheet, x, y, w, h, left, top, w, h);
    ctx.restore();
  }
  ctx.restore();
}

function calf(t: number, answer: number): Pose {
  // Match the listening pose and the phase of the three-second footprint loop.
  const breath = Math.sin((t - 3.3) * tau / 3);
  return {
    hind_near_upper: -8, hind_near_foot: 8, hind_far_upper: 9, hind_far_foot: -9,
    fore_near_upper: 20, fore_near_lower: -4, fore_near_foot: -16,
    fore_far_upper: -18, fore_far_foot: 18,
    tail: 4 + 4 * breath, head: 15 + .8 * breath + answer * 5,
    ear_near: -46 + 1.4 * breath + answer * 10,
    trunk_base: 18 + 1.1 * breath + answer * 9,
    trunk_middle: 15 + breath + answer * 3,
    trunk_tip: 16 - 2 * breath - answer * 19,
  };
}

function mother(t: number, lower: number): Pose {
  const breath = Math.sin(t * tau / 3);
  return {
    fore_far_upper: 9, hind_far_upper: -13, hind_near_upper: 6, fore_near_upper: -5,
    head: 13 - 16 * lower + 1.6 * breath,
    ear_near: -11 + 5 * breath, tail: 4 * breath,
    trunk_base: 22 - 34 * lower - 2 * breath,
    trunk_middle: 16 - 13 * lower + 3 * breath,
    trunk_tip: 8 + 5 * Math.cos(t * tau / 3),
  };
}

function loadPlate(name: string) {
  const img = new Image();
  img.src = assets + "theatre/" + name + ".webp";
  return img.decode().then(() => img);
}

function cutBank(bank: HTMLImageElement) {
  const plate = document.createElement("canvas");
  plate.width = bank.width;
  plate.height = bank.height;
  const brush = plate.getContext("2d")!;
  brush.drawImage(bank, 0, 0);
  brush.globalCompositeOperation = "source-in";
  const ink = brush.createLinearGradient(0, 510, 0, 850);
  ink.addColorStop(0, "#aa4b29");
  ink.addColorStop(.6, "#612130");
  ink.addColorStop(1, "#230e1c");
  brush.fillStyle = ink;
  brush.fillRect(0, 0, plate.width, plate.height);
  return plate;
}

export async function lightStage(canvas: HTMLCanvasElement) {
  const [screen, bank, leather, wings] = await Promise.all(
    ["screen", "bank", "leather", "wings"].map(loadPlate)
  );
  const rice = cutBank(bank);
  const ctx = canvas.getContext("2d")!;
  const house = canvas.parentElement!;
  const curtain = house.parentElement!;
  const cast = document.createElement("canvas");
  cast.width = canvas.width;
  cast.height = canvas.height;
  const silhouette = cast.getContext("2d")!;
  silhouette.scale(2, 2);
  ctx.setTransform(2, 0, 0, 2, 0, 0);

  // Composite the assembled puppet once. Fading its cards independently makes
  // the joints show through the body and the rice show through the calf.
  function puppet(pose: Pose, adult: boolean, opacity: number, rods: number) {
    if (!opacity) return;
    const brush = opacity === 1 ? ctx : silhouette;
    if (brush === silhouette) brush.clearRect(0, 0, 1024, 510);
    if (adult) perform(brush, leather, pose, 810, 248, .48, true, rods);
    else perform(brush, leather, pose, 403, 298.4, .28635, false, rods);
    if (brush === ctx) return;
    ctx.save();
    if (!adult) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(cast, 0, 0, 1024, 510);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = opacity;
    ctx.drawImage(cast, 0, 0, 1024, 510);
    ctx.restore();
  }

  let reachTime = 0;
  let lastTime = 0;
  let previous = -1;

  return function paint(p: number, time: number) {
    const pull = ease(.45, .91, p);
    const light = ease(.02, .48, p);
    if (previous !== p) {
      previous = p;
      curtain.parentElement!.style.setProperty("--pull", String(pull));
      curtain.style.setProperty("--surround", String(ease(.45, .5, p)));
      curtain.style.setProperty("--trim", String(ease(.54, .85, p)));
    }
    ctx.clearRect(0, 0, 1024, 510);

    // The lamp replaces the sky first. The planted bank and the matching
    // leather silhouette stay at their original positions until the pullback.
    ctx.save();
    ctx.globalAlpha = ease(0, .32, p);
    ctx.drawImage(screen, 0, 0, 1024, 510);
    if (light < 1) {
      const edge = 870 * light - 180;
      const mist = ctx.createLinearGradient(0, edge, 0, edge + 320);
      mist.addColorStop(0, "#fff");
      mist.addColorStop(1, "transparent");
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, 1024, 510);
    }
    ctx.restore();
    if (p < .5) {
      const glow = ctx.createRadialGradient(416, 102, 22, 416, 102, 520);
      glow.addColorStop(0, "#ffffd3");
      glow.addColorStop(.38, "#ffdb8b99");
      glow.addColorStop(1, "#ff782800");
      ctx.globalAlpha = .77 * Math.sin(light * Math.PI);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1024, 510);
    }

    ctx.globalAlpha = ease(.09, .34, p) * (1 - ease(.36, .62, p));
    if (ctx.globalAlpha > 0) ctx.drawImage(rice, 0, 0, 1024, 510);

    ctx.globalAlpha = 1;
    // Scroll reveals the figures. Their answering gestures have their own tempo.
    const step = (time - lastTime + 3) % 3;
    lastTime = time;
    reachTime = p < .68 ? 0 : reachTime + Math.min(step, .1);
    const lower = ease(.73, .97, p) * ease(.05, 1.24, reachTime);
    const answer = ease(.80, .99, p) * ease(.53, 1.7, reachTime)
      * (.76 + .24 * Math.sin((time - .25) * tau / 3));
    puppet(mother(time, lower), true, ease(.69, .87, p), pull);
    puppet(calf(time, answer), false, ease(.06, .31, p), pull);
    ctx.globalAlpha = ease(.22, .5, p);
    ctx.drawImage(wings, 0, 0, 1024, 510);
    for (let i = 0; i < 19; i++) {
      const a = time * tau / 3 + i * 1.91;
      ctx.globalAlpha = light * (.4 + .37 * Math.sin(a));
      ctx.fillStyle = "#ffe899";
      ctx.beginPath();
      ctx.arc((i * 173.83) % 1024 + 9 * Math.sin(a), 341 - (i * 127) % 231 + 6 * Math.cos(a), 1.25, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

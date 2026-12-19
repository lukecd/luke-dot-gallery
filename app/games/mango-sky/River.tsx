"use client";

import { useEffect, useRef, useState } from "react";
import { FiPause, FiPlay } from "react-icons/fi";
import { assets } from "./story";
import { riverFragment } from "./riverShader";
import styles from "./story.module.css";

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 corner=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(corner*2.-1.,0.,1.);
  uv=vec2(corner.x,1.-corner.y);
}`;

const layers = ["valley", "houses", "tree", "trail", "reed", "boat", "leap"];

async function loadLayer(name: string) {
  const image = new Image();
  image.src = assets + "river/" + name + ".webp";
  await image.decode();
  return image;
}

function createScene(gl: WebGL2RenderingContext, images: HTMLImageElement[]) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, riverFragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const reason = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(reason ?? "River shader unavailable");
  }
  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const uniforms = (name: string) => gl.getUniformLocation(program, name);
  const textures = images.map((image, i) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(uniforms(layers[i]), i);
    return texture;
  });
  const time = uniforms("seconds");
  const aspect = uniforms("aspect");
  const position = uniforms("travel");
  return {
    draw(travel: number, seconds: number) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform1f(aspect, gl.drawingBufferWidth / gl.drawingBufferHeight);
      gl.uniform1f(position, travel);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      textures.forEach(texture => gl.deleteTexture(texture));
      gl.deleteProgram(program);
    },
  };
}

export function River() {
  const holder = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLCanvasElement>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const root = holder.current!;
    const canvas = view.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let scene: ReturnType<typeof createScene> | undefined;
    let loading = false;
    let disposed = false;
    let request = 0;
    let last = 0;
    let seconds = 0;
    let previous = -1;
    let travel = 0;
    let visible = false;

    function update(now: number) {
      request = 0;
      if (!scene || !visible || document.hidden || reduced.matches) {
        last = 0;
        return;
      }
      if (previous !== travel || now - last >= 1000 / 30 - 1) {
        if (!paused.current && last) seconds += Math.min(.08, (now - last) / 1000);
        scene.draw(travel, seconds);
        last = now;
        previous = travel;
      }
      if (!paused.current) request = requestAnimationFrame(update);
    }
    function scroll() {
      const bounds = root.getBoundingClientRect();
      if (bounds.top > window.innerHeight || bounds.bottom <= 0) {
        visible = false;
        return;
      }
      const height = canvas.offsetHeight;
      visible = true;
      // The reveal uses the visible height. Once pinned, map the full
      // scroll distance to the same 5.6 camera units at any toolbar height.
      const distance = bounds.height - height;
      travel = bounds.top < 0 && distance > 0 ? -bounds.top * 5.6 / distance : -bounds.top / height;
      root.style.setProperty("--landed", String(Math.min(1, Math.max(0, (travel - 4.76) / .7))));
      // Keep the water level while the last lines travel out of view.
      const edge = Math.max(-.2, Math.min(1, -travel));
      root.style.setProperty("--offset", -Math.max(0, edge) * height + "px");
      root.style.setProperty("--edge", edge * height + "px");
      const light = Math.min(1, Math.max(0, (travel + .98) / 1.04));
      root.style.setProperty("--light", String(light * light * (3 - 2 * light)));
      if (scene && !request) request = requestAnimationFrame(update);
    }
    function resize() {
      const factor = Math.min(devicePixelRatio, 2, 2048 / canvas.clientWidth, 1440 / canvas.clientHeight);
      canvas.width = Math.round(canvas.clientWidth * factor);
      canvas.height = Math.round(canvas.clientHeight * factor);
      previous = -1;
      scroll();
    }
    async function prepare() {
      if (loading || scene || reduced.matches) return;
      loading = true;
      try {
        const images = await Promise.all(layers.map(loadLayer));
        if (disposed) return;
        const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
        if (!gl || images.some(image => image.width > gl.getParameter(gl.MAX_TEXTURE_SIZE))) {
          root.dataset.still = "";
          return;
        }
        scene = createScene(gl, images);
        resize();
        delete root.dataset.still;
        root.dataset.ready = "";
      } catch {
        // The game still is also the reduced-motion version of this section.
        root.dataset.still = "";
        delete root.dataset.ready;
      } finally {
        loading = false;
      }
    }
    function lost(event: Event) {
      event.preventDefault();
      scene = undefined;
      root.dataset.still = "";
      delete root.dataset.ready;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void prepare();
    }, { rootMargin: "180% 0px" });
    observer.observe(root);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const control = root.querySelector("button")!;
    function toggle() {
      paused.current = !paused.current;
      setPlaying(!paused.current);
      last = 0;
      scroll();
    }
    control.addEventListener("click", toggle);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", prepare);
    document.addEventListener("visibilitychange", scroll);
    reduced.addEventListener("change", prepare);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      disposed = true;
      observer.disconnect();
      resizeObserver.disconnect();
      cancelAnimationFrame(request);
      scene?.dispose();
      window.removeEventListener("scroll", scroll);
      reduced.removeEventListener("change", prepare);
      document.removeEventListener("visibilitychange", scroll);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", prepare);
      control.removeEventListener("click", toggle);
    };
  }, []);

  return <div className={styles.river} ref={holder}>
    <div className={styles.bend}>
      <canvas ref={view} role="img" aria-label="Sunlight shimmers on the river. The view lifts to a mountain valley, where a boatman poles a bamboo raft carrying the young elephant. He somersaults onto a sandbar and finds a trail of larger footprints." />
      <button type="button" className={styles.playback} aria-label={playing ? "Pause the river" : "Play the river"}>
        {playing ? <FiPause aria-hidden /> : <FiPlay aria-hidden />}
      </button>
    </div>
  </div>;
}

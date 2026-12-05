import { narrative } from "@/lib/narrative";

/**
 * Portrait → point cloud.
 * Every bright pixel of the portrait becomes a dot. The portrait is completely
 * still until the user scrolls; scrolling then disintegrates it: each dot shrinks
 * to a fine speck and drifts outward/upward like dust before fading out.
 */

const vertex = /* glsl */ `
attribute vec3 aColor;
attribute vec4 aRand;           // xyz random, w seed
attribute float aAlpha;         // source pixel alpha (transparent light-mode cutout)
uniform float uTime;
uniform float uProgress;
uniform float uIntro;
uniform float uScale;           // portrait height in px
uniform float uSpacing;         // px between source pixels
uniform float uDpr;
uniform float uFade;
uniform float uHalfW;          // half the portrait width (height = 1)
uniform float uLight;           // 1 = light theme (dark specks on paper)
uniform float uCrisp;           // 1 = the real image covers the upper part at rest (light theme)
uniform vec2  uOffset;          // portrait centre (scene px)
varying vec3  vColor;
varying float vAlpha;

void main(){
  float seed = aRand.w;
  // fixed sub-pixel offset (never animated) breaks up the grid so it reads as grain, not mesh
  vec3 base = position + vec3((aRand.x - .5), (aRand.y - .5), 0.) * (uSpacing / uScale) * .25;
  // soften the crop: fade the bottom and the side edges of the photo
  float edge = smoothstep(-.5, -.3, position.y) * smoothstep(uHalfW, uHalfW - .15, abs(position.x));

  // ── intro: a static top-to-bottom scan reveal (dots never move until scroll)
  float reveal = clamp((uIntro * 1.2 - (.5 - position.y)) / .16, 0., 1.);

  // ── disintegrate: every dot first shrinks to a fine speck, then drifts away like dust and fades.
  // Staggered by height (the top lets go first) plus a per-dot seed, so it ripples instead of popping.
  // long, overlapping windows: each dot takes ~60% of the scroll range to dissolve, so the whole
  // portrait fades away gradually across the full scroll to the name rather than in one burst
  // start times are spread over the first half of the scroll (top first), and each dot then takes
  // the other half to dissolve — so the portrait fades roughly linearly all the way to the name
  float delay = seed * .36 + (.5 - position.y) * .14;              // 0 … .5
  float t = clamp((uProgress - delay) / .5, 0., 1.);
  float shrink = t * t;                                            // ease-in: dots keep their size early on
  float drift = smoothstep(.3, 1., t);
  drift = drift * drift * (3. - 2. * drift);

  vec2 world = base.xy * uScale + uOffset;
  vec2 dir = normalize(base.xy * vec2(1.4, 1.) + vec2((aRand.x - .5) * 1.1, .55 + aRand.y * .6));
  float dist = (.1 + aRand.z * .45) * uScale;                       // drift, don't fly
  float ang = (seed - .5) * 1.6 * drift;
  vec2 rdir = vec2(dir.x * cos(ang) - dir.y * sin(ang), dir.x * sin(ang) + dir.y * cos(ang));
  vec2 pos = world + rdir * dist * drift;
  // soft turbulence so the specks swirl rather than travel in straight lines
  pos += vec2(sin(uTime * .45 + seed * 60. + drift * 4.), cos(uTime * .35 + seed * 41. + drift * 3.)) * 7. * drift;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0., 1.);

  float lum = dot(aColor, vec3(.299, .587, .114));
  // dark: light-emitting dots (brighter = bigger). light: halftone ink (darker = bigger).
  float dot0 = mix(uSpacing * (1.05 + lum * .3), uSpacing * (.62 + (1. - lum) * .66), uLight);
  float speck = .9 + lum * .6;                     // css px — fine, but still visible while drifting
  // in light mode the halftone dots also shrink with the source alpha so faded edges dissolve softly
  float fadeSize = mix(1., .35 + .65 * aAlpha, uLight);
  gl_PointSize = max(mix(dot0 * fadeSize, speck, shrink) * uDpr, 1.);

  // specks brighten a touch as they shrink so the image dissolves instead of just dimming
  vec3 col = aColor * mix(1. + .35 * shrink, 1. - .3 * shrink, uLight);
  col = mix(col, mix(col, vec3(1., .5, .25), step(.8, aRand.y)), drift * .8);

  vColor = col;
  // crisp mode: at rest the <img> shows the upper ~half; dots only fill the fading lower part.
  // As soon as scrolling starts the image cross-fades out and every dot takes over.
  float fromTop = .5 - position.y;
  float restDots = smoothstep(.72, .92, fromTop);
  float handoff = smoothstep(0., .1, uProgress);
  float crisp = mix(1., max(restDots, handoff), uCrisp);
  vAlpha = crisp * aAlpha * reveal * uFade * mix(edge, 1., drift) * (1. - smoothstep(.7, 1., t));
}`;

const fragment = /* glsl */ `
uniform float uLight;
varying vec3 vColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .3, d) * vAlpha;
  if (a < .02) discard;
  gl_FragColor = vec4(vColor * mix(1.12, 1., uLight), a);
}`;

export function mountPortraitField(opts: {
  container: HTMLElement;
  anchor: HTMLElement; // element whose rect defines where the portrait sits
  src: string;
  light?: boolean;
  crisp?: boolean;
  skipIntro?: boolean;
  onReady: () => void;
  onFail: () => void;
}) {
  const { container, anchor, src, light = false, crisp = false, skipIntro = false, onReady, onFail } = opts;
  let disposed = false;
  let cleanup: (() => void) | null = null;

  (async () => {
    let THREE: typeof import("three");
    try {
      THREE = await import("three");
    } catch {
      return onFail();
    }
    if (disposed) return;

    const img = new Image();
    img.decoding = "async";
    img.src = src;
    try {
      await img.decode();
    } catch {
      return onFail();
    }
    if (disposed) return;

    // density follows the portrait's on-screen size: ~2 device px between dots
    // (denser than that and the dots alias into a moiré pattern)
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const shownH = anchor.getBoundingClientRect().height || 560;
    const rows = Math.max(120, Math.min(560, Math.round((shownH * dpr) / 2.0)));
    const aspect = img.naturalWidth / img.naturalHeight;
    const cols = Math.round(rows * aspect);
    const cv = document.createElement("canvas");
    cv.width = cols;
    cv.height = rows;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    if (!ctx) return onFail();
    ctx.drawImage(img, 0, 0, cols, rows);
    const { data } = ctx.getImageData(0, 0, cols, rows);

    const pos: number[] = [];
    const color: number[] = [];
    const rand: number[] = [];
    const alphaArr: number[] = [];
    // transparent cutouts (light mode) are sampled by alpha; opaque dark-mode art by luminance
    let transparent = false;
    for (let i = 3; i < data.length; i += 16) if (data[i] < 250) { transparent = true; break; }
    let s = 1337;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
        const l = 0.299 * r + 0.587 * g + 0.114 * b;
        const al = data[i + 3] / 255;
        if (transparent ? al < 0.06 : l < 0.04) continue;
        pos.push((x / cols - 0.5) * aspect, 0.5 - y / rows, 0);
        color.push(r, g, b);
        alphaArr.push(transparent ? al : 1);
        rand.push(rnd(), rnd(), rnd(), rnd());
      }
    }

    let renderer: import("three").WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      return onFail();
    }
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aColor", new THREE.Float32BufferAttribute(color, 3));
    geo.setAttribute("aRand", new THREE.Float32BufferAttribute(rand, 4));
    geo.setAttribute("aAlpha", new THREE.Float32BufferAttribute(alphaArr, 1));

    const u = {
      uTime: { value: 0 },
      uProgress: { value: narrative.hero },
      uIntro: { value: 0 },
      uScale: { value: 800 },
      uSpacing: { value: 3 },
      uDpr: { value: dpr },
      uFade: { value: 1 },
      uHalfW: { value: aspect / 2 },
      uLight: { value: light ? 1 : 0 },
      uCrisp: { value: crisp ? 1 : 0 },
      uOffset: { value: new THREE.Vector2() },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: u,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);

    let W = 1, H = 1;
    const layout = () => {
      W = container.clientWidth;
      H = container.clientHeight;
      renderer.setSize(W, H, false);
      camera.left = -W / 2;
      camera.right = W / 2;
      camera.top = H / 2;
      camera.bottom = -H / 2;
      camera.updateProjectionMatrix();
      const r = anchor.getBoundingClientRect();
      const c = container.getBoundingClientRect();
      u.uScale.value = r.height;
      u.uSpacing.value = r.height / rows;
      u.uOffset.value.set(r.left - c.left + r.width / 2 - W / 2, H / 2 - (r.top - c.top + r.height / 2));
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(container);
    ro.observe(anchor); // the portrait is resized per device — keep the dots aligned with it


    let raf = 0;
    let running = true;
    let heroVisible = true;
    let last = performance.now();
    const t0 = last;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      u.uTime.value = (now - t0) / 1000;
      u.uIntro.value = skipIntro ? 1 : Math.min(1, (now - t0) / 1600);
      // critically-damped follow of scroll progress
      const target = narrative.hero;
      u.uProgress.value += (target - u.uProgress.value) * (1 - Math.exp(-2.4 * dt));
      u.uFade.value = 1 - smoothstep(0.9, 1.0, u.uProgress.value);
      // the crisp <img> fades out exactly as the dots fade in (same curve as the shader's hand-off)
      if (crisp) anchor.style.opacity = String(1 - smoothstep(0, 0.1, u.uProgress.value));
      // off screen: keep animating until the effect has caught up with the scroll position,
      // then pause — clearing first so no half-dispersed frame is left frozen on the fixed canvas
      const settled = Math.abs(target - u.uProgress.value) < 0.002;
      if (!heroVisible && settled) {
        u.uProgress.value = target;
        if (target > 0.98) renderer.clear();
        else renderer.render(scene, camera);
        stop();
        return;
      }
      renderer.render(scene, camera);
    };
    const smoothstep = (a: number, b: number, x: number) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    const start = () => {
      if (!running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(loop);

    // pause when the hero (and the canvas' purpose) is off screen or the tab is hidden
    const hero = document.querySelector(".hero");
    const io = new IntersectionObserver(([e]) => {
      heroVisible = e.isIntersecting;
      // becoming hidden doesn't stop immediately — the loop pauses itself once settled
      if (!document.hidden) start();
    });
    if (hero) io.observe(hero);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    const onLost = (e: Event) => {
      e.preventDefault();
      stop();
      onFail();
    };
    renderer.domElement.addEventListener("webglcontextlost", onLost);

    onReady();

    cleanup = () => {
      stop();
      if (crisp) anchor.style.opacity = "";
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  })();

  return () => {
    disposed = true;
    cleanup?.();
  };
}

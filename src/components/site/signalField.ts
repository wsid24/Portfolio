/**
 * 2,400 points that morph between four formations:
 *  0 lattice  – a Rubik's-cube surface (3×3 stickers per face)
 *  1 ascent   – a rising rating-graph ribbon
 *  2 network  – a breathing fibonacci sphere
 *  3 tree     – a branching search tree (recursion / state-space search)
 */

const N = 2400;

const vertex = /* glsl */ `
attribute vec3 aAscent;
attribute vec3 aNetwork;
attribute vec3 aTree;
attribute float aSeed;
uniform vec4 uW;
uniform float uTime;
uniform float uPulse;
uniform vec2 uPointer;
varying float vGlow;
void main(){
  vec3 p = position * uW.x + aAscent * uW.y + aNetwork * uW.z + aTree * uW.w;
  // network breathes
  p *= 1. + uW.z * sin(uTime * 1.3 + aSeed * 6.283) * .035;
  // ascent flows along x
  p.y += uW.y * sin(p.x * 5. - uTime * 2.) * .035;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  float d = distance(ndc, uPointer);
  // ripple outward from cursor in screen space
  float ripple = sin(d * 18. - uTime * 5.) * exp(-d * 3.2);
  mv.xyz += normalize(mv.xyz) * ripple * .06;
  mv.xyz *= 1. + uPulse * .07;
  gl_Position = projectionMatrix * mv;
  vGlow = .35 + .55 * exp(-d * 4.) + .12 * ripple + uPulse * .3;
  gl_PointSize = clamp(15. / -mv.z, 1., 4.2);
}`;

const fragment = /* glsl */ `
uniform float uLight;
varying float vGlow;
void main(){
  float d = length(gl_PointCoord - .5);
  if (d > .5) discard;
  float g = smoothstep(.5, .95, vGlow);
  vec3 dark = mix(vec3(.66, .64, .6), vec3(1., .47, .22), g);      // additive on black
  vec3 light = mix(vec3(.2, .19, .17), vec3(.83, .32, .1), g);     // ink on paper
  gl_FragColor = vec4(mix(dark, light, uLight), (1. - smoothstep(.08, .5, d)) * mix(.85, .9, uLight));
}`;

function buildLattice() {
  const out = new Float32Array(N * 3);
  const per = N / 6; // 400 per face = 20×20
  const g = 20;
  const S = 1.05;
  for (let i = 0; i < N; i++) {
    const face = Math.floor(i / per);
    const k = i % per;
    let u = ((k % g) + 0.5) / g; // 0..1
    let v = (Math.floor(k / g) + 0.5) / g;
    // compress into 3×3 stickers with gaps
    const su = Math.floor(u * 3), sv = Math.floor(v * 3);
    u = (su + 0.5 + (u * 3 - su - 0.5) * 0.78) / 3;
    v = (sv + 0.5 + (v * 3 - sv - 0.5) * 0.78) / 3;
    const a = (u * 2 - 1) * S, b = (v * 2 - 1) * S;
    const p: [number, number, number] =
      face === 0 ? [S, a, b] : face === 1 ? [-S, a, b] : face === 2 ? [a, S, b] : face === 3 ? [a, -S, b] : face === 4 ? [a, b, S] : [a, b, -S];
    out.set(p, i * 3);
  }
  return out;
}

function buildAscent() {
  const out = new Float32Array(N * 3);
  const along = 120, across = 20;
  for (let i = 0; i < N; i++) {
    const t = (i % along) / (along - 1);
    const w = Math.floor(i / along) / (across - 1);
    const x = (t - 0.5) * 3.4;
    // contest-by-contest climb: a noisy staircase that trends upward
    const steps = Math.floor(t * 14);
    const stair = steps / 14;
    const noise = Math.sin(steps * 12.9898) * 0.06;
    const y = -0.95 + 1.55 * (0.55 * stair + 0.45 * t * t) + noise + Math.sin(t * 40) * 0.015;
    out.set([x, y, (w - 0.5) * 0.7], i * 3);
  }
  return out;
}

function buildTree() {
  // complete binary tree, depth 7 (127 nodes); points sit on the edges and cluster at the nodes
  const out = new Float32Array(N * 3);
  const depth = 7;
  const node = (i: number) => {
    const level = Math.floor(Math.log2(i + 1));
    const idx = i + 1 - 2 ** level;
    const x = ((idx + 0.5) / 2 ** level - 0.5) * 3.3;
    const y = 1.35 - level * (2.7 / (depth - 1));
    return [x, y];
  };
  for (let i = 0; i < N; i++) {
    // equal points per level (not per edge) so the upper branches read clearly instead of
    // everything piling into the 64 leaf edges
    const level = 1 + (i % (depth - 1));
    const idx = Math.floor(((i * 0.7548776662) % 1) * 2 ** level);
    const child = 2 ** level - 1 + idx;
    const parent = Math.floor((child - 1) / 2);
    const [cx, cy] = node(child), [px, py] = node(parent);
    let t = (i * 0.618034) % 1;
    if (i % 3 === 0) t = t < 0.5 ? t * 0.12 : 1 - (1 - t) * 0.12; // cluster at nodes
    out.set([px + (cx - px) * t, py + (cy - py) * t, Math.sin(i * 1.7) * 0.12], i * 3);
  }
  return out;
}

function buildNetwork() {
  const out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * i) / (N - 1);
    const r = Math.sqrt(1 - y * y);
    const th = 2.399963 * i;
    const R = 1.45 * (1 + 0.06 * Math.sin(i * 0.37));
    out.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], i * 3);
  }
  return out;
}

export function mountSignalField(container: HTMLElement, initial: number, initialLight = false) {
  let disposed = false;
  let api: { set: (i: number) => void; setLight: (l: boolean) => void; dispose: () => void } | null = null;
  let pending = initial;
  let pendingLight = initialLight;

  (async () => {
    const THREE = await import("three");
    if (disposed) return;
    let renderer: import("three").WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.z = 5.4;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(buildLattice(), 3));
    geo.setAttribute("aAscent", new THREE.BufferAttribute(buildAscent(), 3));
    geo.setAttribute("aNetwork", new THREE.BufferAttribute(buildNetwork(), 3));
    geo.setAttribute("aTree", new THREE.BufferAttribute(buildTree(), 3));
    const seeds = new Float32Array(N);
    for (let i = 0; i < N; i++) seeds[i] = (i * 0.618034) % 1;
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const w = (i: number) => new THREE.Vector4(+(i === 0), +(i === 1), +(i === 2), +(i === 3));
    const u = {
      uW: { value: w(pending) },
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uPointer: { value: new THREE.Vector2(9, 9) },
      uLight: { value: pendingLight ? 1 : 0 },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: pendingLight ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);

    const resize = () => {
      const W = container.clientWidth, H = container.clientHeight;
      camera.aspect = W / H;
      camera.position.z = W < 600 ? 6.6 : 5.4;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onMove = (e: PointerEvent) => {
      const r = container.getBoundingClientRect();
      u.uPointer.value.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    };
    const onLeave = () => u.uPointer.value.set(9, 9);
    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);

    let target = pending;
    let pulse = 0;
    const tgt = new THREE.Vector4();
    let raf = 0;
    let visible = false;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      u.uTime.value = now / 1000;
      u.uW.value.lerp(tgt.set(+(target === 0), +(target === 1), +(target === 2), +(target === 3)), 1 - Math.exp(-4 * dt));
      u.uPulse.value += (pulse - u.uPulse.value) * (1 - Math.exp(-8 * dt));
      pulse *= Math.exp(-4 * dt);
      pts.rotation.y += dt * (0.18 - (u.uW.value.y + u.uW.value.w) * 0.16);
      pts.rotation.x = 0.35 * u.uW.value.x + Math.sin(now * 0.0003) * 0.08;
      // the ribbon and the tree face the viewer
      if (u.uW.value.y + u.uW.value.w > 0.5) pts.rotation.y += (Math.sin(now * 0.0004) * 0.35 - pts.rotation.y) * (1 - Math.exp(-2 * dt));
      renderer.render(scene, camera);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(container);

    api = {
      set: (i) => {
        target = i;
        pulse = 1;
      },
      setLight: (l) => {
        u.uLight.value = l ? 1 : 0;
        mat.blending = l ? THREE.NormalBlending : THREE.AdditiveBlending;
        mat.needsUpdate = true;
        if (!visible) renderer.render(scene, camera);
      },
      dispose: () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        container.removeEventListener("pointermove", onMove);
        container.removeEventListener("pointerleave", onLeave);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      },
    };
  })();

  return {
    set(i: number) {
      pending = i;
      api?.set(i);
    },
    setLight(l: boolean) {
      pendingLight = l;
      api?.setLight(l);
    },
    dispose() {
      disposed = true;
      api?.dispose();
    },
  };
}

/**
 * Hero scene: three floating book-spine slabs in the brand colours (the logo motif), soft light, pointer
 * parallax and a slow drift. Loaded lazily, only with WebGL and no reduced-motion preference. ~120 KB gz (three).
 */
import { AmbientLight, BoxGeometry, Color, DirectionalLight, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, PointLight, Scene, WebGLRenderer } from 'three';

export function mount(host: HTMLElement) {
  const canvas = document.createElement('canvas');
  host.prepend(canvas);
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 15);

  scene.add(new AmbientLight(0xffffff, 0.9));
  const key = new DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 8); scene.add(key);
  const warm = new PointLight(0xf8a818, 14, 20); warm.position.set(-5, -3, 3); scene.add(warm);
  const cool = new PointLight(0x4fd1c5, 10, 20); cool.position.set(5, 3, -2); scene.add(cool);

  const group = new Group(); scene.add(group);
  const spec = [
    { color: 0xf8a818, x: -1.5, h: 4.6, z: -0.4, rot: -0.18 },
    { color: 0x1aa3a3, x: 0, h: 5.4, z: 0.2, rot: -0.08 },
    { color: 0xe86828, x: 1.5, h: 5.0, z: -0.1, rot: 0.02 },
  ];
  const slabs = spec.map((s) => {
    const m = new Mesh(new BoxGeometry(0.9, s.h, 0.5), new MeshStandardMaterial({ color: new Color(s.color), roughness: 0.42, metalness: 0.12, transparent: true, opacity: 0.92 }));
    m.position.set(s.x, 0, s.z); m.rotation.z = s.rot; m.userData.base = { ...s }; group.add(m); return m;
  });
  const isRtl = document.documentElement.dir === 'rtl';
  const placeGroup = () => {
    const w = host.clientWidth, h = host.clientHeight;
    const narrow = w < 900;
    group.position.set(narrow ? (isRtl ? 3.2 : -3.2) : (isRtl ? -1 : 1) * 5.9, narrow ? 4.4 : 3.3, -2);
    group.rotation.z = isRtl ? 0.35 : -0.35;
    group.scale.setScalar(narrow ? 0.36 : 0.5);
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
  };
  placeGroup();
  const ro = new ResizeObserver(placeGroup); ro.observe(host);

  let px = 0, py = 0, tx = 0, ty = 0;
  const onMove = (e: PointerEvent) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; };
  addEventListener('pointermove', onMove, { passive: true });
  if ('DeviceOrientationEvent' in window) addEventListener('deviceorientation', (e) => { if (e.gamma != null && e.beta != null) { tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); } }, { passive: true });

  let raf = 0; let visible = true; let t0 = performance.now();
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) loop(); });
  io.observe(host);
  const loop = () => {
    if (!visible || document.hidden) { raf = 0; return; }
    const t = (performance.now() - t0) / 1000;
    px += (tx - px) * 0.04; py += (ty - py) * 0.04;
    group.rotation.y = px * 0.35 + Math.sin(t * 0.25) * 0.12;
    group.rotation.x = -py * 0.2 + Math.cos(t * 0.2) * 0.05;
    slabs.forEach((m, i) => { const b = m.userData.base; m.position.y = Math.sin(t * 0.7 + i * 1.3) * 0.22; m.rotation.z = b.rot + Math.sin(t * 0.4 + i) * 0.03; });
    renderer.render(scene, camera); raf = requestAnimationFrame(loop);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) loop(); });
  loop();
  host.classList.add('scene-ready');
  // graceful context loss
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); host.classList.add('scene-fallback'); canvas.remove(); ro.disconnect(); io.disconnect(); }, { once: true });
}

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import glyphs from "./glyphs.json";

const S = 1 / 1000; // unidades da fonte → mundo
const AMBER = new THREE.Color("#ff8c0a");

function letterShapes(cmds) {
  const p = new THREE.ShapePath();
  for (const [t, ...c] of cmds) {
    if (t === "M") p.moveTo(c[0] * S, -c[1] * S);
    else if (t === "L") p.lineTo(c[0] * S, -c[1] * S);
    else if (t === "Q") p.quadraticCurveTo(c[0] * S, -c[1] * S, c[2] * S, -c[3] * S);
  }
  return p.toShapes(false);
}

export function mountSign(canvas, hero) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  // parede de reboco que recebe a luz do letreiro
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 30),
    new THREE.MeshStandardMaterial({ color: "#3b322a", roughness: 0.95, metalness: 0 })
  );
  wall.position.z = -0.42;
  scene.add(wall);
  scene.add(new THREE.AmbientLight("#ffffff", 0.06));

  const group = new THREE.Group();
  scene.add(group);
  const W = glyphs.width * S;
  const H = 1.76;

  const side = new THREE.MeshStandardMaterial({ color: "#1b1714", roughness: 0.35, metalness: 0.85 });
  const letters = glyphs.letters.map((g) => {
    const geo = new THREE.ExtrudeGeometry(letterShapes(g.cmds), {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 6,
    });
    const face = new THREE.MeshStandardMaterial({ color: "#3a2a12", emissive: AMBER, emissiveIntensity: 0, roughness: 0.4 });
    const mesh = new THREE.Mesh(geo, [face, side]);
    mesh.position.x = -W / 2 + g.x * S;
    mesh.position.y = -H / 2;
    group.add(mesh);
    return { face, level: 0, target: 0 };
  });

  // luzes que "vazam" do letreiro na parede
  const lights = [-0.36, 0, 0.36].map((f) => {
    const l = new THREE.PointLight(AMBER, 0, 7, 1.6);
    l.position.set(f * W, 0, 0.25);
    group.add(l);
    return l;
  });

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.85, 0.5, 0.5);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // cabe na largura (86%) e não passa de 30% da altura
    const dW = W / 0.86 / camera.aspect / (2 * tan);
    const dH = H / 0.17 / (2 * tan);
    const d = Math.max(dW, dH);
    camera.position.set(0, 0, d);
    const vh = 2 * d * tan;
    const yFrac = 0.2; // centro do letreiro, de cima pra baixo
    group.position.y = (0.5 - yFrac) * vh;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);

  // sequência de ignição: cada letra pisca até firmar
  const t0 = performance.now();
  const plan = letters.map((_, i) => {
    const s = 200 + i * 150 + Math.random() * 120;
    return [s, s + 60, s + 120, s + 210, s + 290, s + 420];
  });
  let flickAt = t0 + 5000;
  let flickIdx = 3;

  let px = 0, py = 0, rx = 0, ry = 0;
  addEventListener("pointermove", (e) => {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(hero);

  let ready = false;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = now - t0;
    letters.forEach((L, i) => {
      const seq = plan[i];
      let on = 0;
      for (let k = 0; k < seq.length; k++) if (t > seq[k]) on = k % 2 === 0 ? 1 : 0.08;
      if (t > seq[seq.length - 1]) on = 1;
      // falha de vez em quando, como letreiro de verdade
      if (i === flickIdx && now > flickAt && now < flickAt + 260) on = Math.sin(now * 0.09) > 0 ? 0.15 : 1;
      L.level += (on - L.level) * 0.5;
      L.face.emissiveIntensity = 1.35 * L.level;
    });
    if (now > flickAt + 260) {
      flickAt = now + 4000 + Math.random() * 5000;
      flickIdx = Math.floor(Math.random() * letters.length);
    }
    const avg = letters.reduce((a, L) => a + L.level, 0) / letters.length;
    lights.forEach((l) => (l.intensity = 2 * avg));

    // sem mouse (celular), balança de leve sozinho
    const auto = matchMedia("(pointer: fine)").matches ? 0 : 1;
    const tx = auto ? Math.sin(now / 2600) * 0.12 : px;
    const ty = auto ? Math.cos(now / 3100) * 0.06 : py;
    rx += (ty * 0.18 - rx) * 0.06;
    ry += (tx * 0.32 - ry) * 0.06;
    group.rotation.set(rx, ry, 0);

    // some ao rolar a página
    const fade = 1 - Math.min(1, scrollY / (hero.clientHeight * 0.9));
    canvas.style.opacity = ready ? String(fade) : "";
    composer.render();
    if (!ready) {
      ready = true;
      canvas.classList.add("is-ready");
      hero.classList.add("has-gl");
    }
  }
  requestAnimationFrame(frame);
}

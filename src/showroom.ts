import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

// A floating-point studio panorama. Large light sources give the clearcoat
// readable highlights without downloading a second environment asset.
function softboxes() {
  const w = 512,
    h = 256;
  const data = new Uint16Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = x / w,
        b = y / h;
      const box = (l: number, r: number, t: number, d: number) =>
        a > l && a < r && b > t && b < d;
      const wall = 0.1 + 0.22 * Math.max(0, (b - 0.49) * 2);
      const white = box(0.08, 0.42, 0.69, 0.78)
        ? 2.4
        : box(0.47, 0.76, 0.59, 0.635)
          ? 3.7
          : box(0.05, 0.16, 0.51, 0.565)
            ? 2
            : box(0.38, 0.45, 0.48, 0.72)
              ? 2.2
              : box(0.78, 0.97, 0.68, 0.83)
                ? 4.5
                : box(0.62, 0.88, 0.45, 0.48)
                  ? 0.65
                  : 0;
      const warm = box(0.85, 0.98, 0.51, 0.646)
        ? 4
        : box(0.02, 0.035, 0.46, 0.69)
          ? 6
          : box(0.27, 0.39, 0.51, 0.63)
            ? 1.1
            : 0;
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++)
        data[i + c] = T.DataUtils.toHalfFloat(
          wall + white * [0.94, 0.98, 1][c] + warm * [1, 0.66, 0.36][c],
        );
      data[i + 3] = T.DataUtils.toHalfFloat(1);
    }
  const map = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType);
  map.mapping = T.EquirectangularReflectionMapping;
  map.needsUpdate = true;
  return map;
}
function contact() {
  const pad = document.createElement("canvas");
  pad.width = 512;
  pad.height = 1024;
  const ctx = pad.getContext("2d")!;
  ctx.filter = "blur(26px)";
  ctx.fillStyle = "#000b";
  ctx.beginPath();
  ctx.roundRect(91, 152, 334, 740, 109);
  ctx.fill();
  ctx.filter = "blur(11px)";
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.roundRect(110, 185, 292, 654, 86);
  ctx.fill();
  for (const x of [111, 401])
    for (const y of [300, 724]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 38, 60, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  const texture = new T.CanvasTexture(pad);
  const mesh = new T.Mesh(
    new T.PlaneGeometry(3, 6),
    new T.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  return mesh;
}
export async function mountCar(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const base = new URL(import.meta.env.BASE_URL + "studio/", location.origin)
    .href;
  const response = await fetch(base + "911.glb", { signal });
  if (!response.ok) throw Error("Model unavailable");
  const { scene: car } = await gl.parseAsync(
    await response.arrayBuffer(),
    base,
  );
  const materials = new Set<T.Material>(),
    geometry = new Set<T.BufferGeometry>(),
    textures = new Set<T.Texture>();
  function collect(obj: T.Object3D) {
    obj.traverse((m) => {
      if (!(m instanceof T.Mesh)) return;
      geometry.add(m.geometry);
      for (const mat of [m.material].flat()) {
        materials.add(mat);
        for (const prop of Object.values(mat))
          if (prop instanceof T.Texture) textures.add(prop);
      }
    });
  }
  collect(car);

  function dispose() {
    for (const m of materials) m.dispose();
    for (const g of geometry) g.dispose();
    for (const t of textures) {
      if (typeof ImageBitmap !== "undefined" && t.image instanceof ImageBitmap)
        t.image.close();
      t.dispose();
    }
  }
  if (signal.aborted) {
    dispose();
    return;
  }
  signal.addEventListener("abort", dispose, { once: true });
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  signal.addEventListener("abort", () => renderer.dispose(), { once: true });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.91;
  const scene = new T.Scene();
  scene.environment = softboxes();
  textures.add(scene.environment);
  const camera = new T.PerspectiveCamera(15.7, 2, 0.3, 35);
  const key = new T.DirectionalLight(0xffe1b3, 1.65);
  const fill = new T.DirectionalLight(0xeaf1ff, 1.05);
  fill.position.set(-5, 4, 4);
  const shadow = contact();
  collect(shadow);
  const rig = new T.Group();
  rig.add(car, shadow);
  scene.add(rig, key, fill, new T.HemisphereLight(0xfff9f1, 0x452f22, 0.46));
  car.position.y += 0.646;
  car.position.z -= 0.06;
  for (const m of materials) {
    if (!(m instanceof T.MeshStandardMaterial)) continue;
    switch (m.name) {
      case "paint":
        m.color.set("#545352");
        m.roughness = 0.31;
        m.metalness = 0.65;
        break;
      case "coat":
        m.roughness = 0.095;
        m.metalness = 1;
        m.opacity = 0.18;
        m.color.set("#adadad");
        m.depthWrite = false;
        break;
      case "silver":
        m.roughness = 0.24;
        m.metalness = 0.88;
        break;
      case "window":
        m.roughness = 0.13;
        m.metalness = 0.68;
        m.opacity = 0.99;
        m.color.set("#11191e");
        m.envMapIntensity = 0.45;
        break;
      case "glass":
        m.opacity = 0.22;
        m.roughness = 0.08;
        m.depthWrite = false;
        break;
      case "lights":
        m.emissive.set("#fff9ed");
        m.emissiveIntensity = 5;
        m.opacity = 0.98;
        break;
      case "license":
        m.color.set("#0d0e0f");
        m.opacity = 1;
        m.transparent = false;
        break;
      case "Material.001":
        m.color.set("#a32713");
        break;
    }
  }
  const painter = renderer;
  let lastSize = 0;
  function render(progress: number, look: number) {
    const width = Math.round(
      Math.min(1728, canvas.clientWidth * Math.min(2, devicePixelRatio)),
    );
    if (!width) return;
    if (width !== lastSize) {
      painter.setSize(width, Math.round(width / 2), false);
      lastSize = width;
    }
    const angle = -0.74 - 0.45 * progress + look * 0.04;
    const radius = 9.25 + 0.22 * progress;
    camera.position.set(
      radius * Math.sin(angle),
      1.61 + 0.72 * progress,
      radius * Math.cos(angle),
    );
    camera.lookAt(0, 0.59, 0);
    rig.rotation.y = 0.1 * progress;
    key.position.set(3 - progress * 6, 4, -4);
    scene.environmentRotation.y = 0.38 + progress * 0.21;
    painter.render(scene, camera);
  }
  return render;
}

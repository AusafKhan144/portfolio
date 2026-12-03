// Pip, the live 3D character shown in the open chat.
// A port of docs/pip/pip-prototype.html (the Revised cut). Where this file and the
// prototype disagree, the prototype is the reference; see docs/pip/pip-mascot-spec.md.
// three.js is pinned to 0.160.0: the look was checked on that version only.
import * as THREE from "three";

export type PipState = "idle" | "think" | "talk" | "none" | "happy";
export type PipTheme = "light" | "dark";

export type PipHandle = {
  setState: (s: PipState) => void;
  setTheme: (t: PipTheme) => void;
  setRunning: (on: boolean) => void;
  dispose: () => void;
};

type Cut = {
  top: number; a: number; p: number; lean: number; n: number; b: number; pinch: number;
  lump: number; socket: number; flat: number;
  eye: { x: number; y: number; rx: number; ry: number; hi2: boolean };
  mouth: { y: number; w: number };
  cheek: { x: number; y: number; on: boolean };
  rough: number; sheen: number; grain: number; print: number;
};

// The Revised cut, copied from the prototype.
const REV: Cut = {
  top: 1.25, a: 0.6, p: 2, lean: 0.14, n: 2.5, b: 0.95, pinch: 0.45, lump: 0.022, socket: 0.03, flat: 0.95,
  eye: { x: 0.34, y: -0.05, rx: 0.115, ry: 0.135, hi2: true },
  mouth: { y: -0.2, w: 0.19 },
  cheek: { x: 0.52, y: -0.2, on: true },
  rough: 0.82, sheen: 0.08, grain: 12, print: 0.28,
};

const DT = 1 / 60;
const GY = -1;
const HOLD: Record<PipState, number> = { idle: 0.5, think: 1, talk: 0.2, none: 2, happy: 1 };

// The prototype's own smoothstep. Several calls pass the edges in descending order.
const sm = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

function shape(P: Cut, x: number, y: number, z: number): [number, number, number] {
  if (y > 0) {
    const f = 1 - P.a * Math.pow(y, P.p);
    return [x * f + P.lean * y * y, P.top * y, z * f * 0.92 * (1 - P.pinch * sm(0.55, 1, y))];
  }
  const r = Math.hypot(x, z);
  if (r < 1e-6) return [0, -P.b, 0];
  const e = 2 / P.n, k = Math.pow(r, e) / r;
  return [x * k, -P.b * Math.pow(-y, e), z * k * 0.92];
}

function dirAt(P: Cut, X: number, Y: number) {
  let x: number, y: number;
  if (Y > 0) { y = Y / P.top; x = (X - P.lean * y * y) / (1 - P.a * Math.pow(y, P.p)); }
  else { const e = 2 / P.n; y = -Math.pow(-Y / P.b, 1 / e); x = X * Math.pow(Math.sqrt(1 - y * y), 1 - e); }
  return new THREE.Vector3(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y)));
}

function surf(P: Cut, X: number, Y: number) {
  const d = dirAt(P, X, Y);
  const t1 = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d).normalize();
  const t2 = new THREE.Vector3().crossVectors(d, t1);
  const h = 0.002;
  const f = (v: THREE.Vector3) => { const q = shape(P, v.x, v.y, v.z); return new THREE.Vector3(q[0], q[1], q[2]); };
  const p = f(d), pa = f(d.clone().addScaledVector(t1, h).normalize()), pb = f(d.clone().addScaledVector(t2, h).normalize());
  const n = new THREE.Vector3().crossVectors(pa.sub(p), pb.sub(p)).normalize();
  if (n.dot(d) < 0) n.negate();
  return { p, n };
}

function h3(x: number, y: number, z: number) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vn(x: number, y: number, z: number) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = x - X, fy = y - Y, fz = z - Z;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const L = (a: number, b: number, c: number) => a + (b - a) * c;
  return L(L(L(h3(X, Y, Z), h3(X + 1, Y, Z), u), L(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v),
    L(L(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), L(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v), w);
}

// The clay normal map: grain plus one fingerprint patch, fading out at the poles.
// Built once per page and cached.
const NW = 1024, NH = 512;
let grainCanvas: HTMLCanvasElement | null = null;
function grainCanvasFor(P: Cut) {
  if (grainCanvas) return grainCanvas;
  let s = 5;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const GR = new Float32Array(NW * NH), PR = new Float32Array(NW * NH), HT = new Float32Array(NW * NH);
  for (const [cell, amp] of [[4, 0.35], [8, 0.3], [16, 0.25], [32, 0.4]]) {
    const GX = NW / cell, GH = NH / cell + 1, g = new Float32Array(GX * GH);
    for (let i = 0; i < g.length; i++) g[i] = r();
    for (let y = 0; y < NH; y++) {
      const gy = y / cell, y0 = Math.floor(gy), fy = gy - y0, sy = fy * fy * (3 - 2 * fy);
      for (let x = 0; x < NW; x++) {
        const gx = x / cell, x0 = Math.floor(gx), fx = gx - x0, sx = fx * fx * (3 - 2 * fx), X0 = x0 % GX, X1 = (x0 + 1) % GX;
        GR[y * NW + x] += amp * ((g[y0 * GX + X0] * (1 - sx) + g[y0 * GX + X1] * sx) * (1 - sy) + (g[(y0 + 1) * GX + X0] * (1 - sx) + g[(y0 + 1) * GX + X1] * sx) * sy);
      }
    }
  }
  {
    const cx = Math.round(0.66 * NW), cy = Math.round(0.6 * NH), rx = 40, ry = 50;
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const d = Math.hypot(x / rx, y / ry);
      if (d >= 1) continue;
      PR[(cy + y) * NW + cx + x] = sm(1, 0.55, d) * Math.sin((Math.hypot(x, (y + ry * 0.9) * 0.8) / 7) * 6.2832);
    }
  }
  const g = (P.grain / 100) * 1.6, pr = P.print;
  for (let y = 0; y < NH; y++) {
    const v = y / NH, pf = sm(0, 0.16, v) * sm(1, 0.84, v);
    for (let x = 0; x < NW; x++) { const i = y * NW + x; HT[i] = (g * GR[i] + pr * PR[i]) * pf; }
  }
  const cv = document.createElement("canvas");
  cv.width = NW; cv.height = NH;
  const ctx = cv.getContext("2d")!;
  const im = ctx.createImageData(NW, NH), d = im.data, str = 3.2;
  for (let y = 0; y < NH; y++) {
    const yu = Math.max(0, y - 1) * NW, yd = Math.min(NH - 1, y + 1) * NW;
    for (let x = 0; x < NW; x++) {
      const nx = (HT[y * NW + ((x - 1 + NW) % NW)] - HT[y * NW + ((x + 1) % NW)]) * str, ny = (HT[yu + x] - HT[yd + x]) * str;
      const L = Math.hypot(nx, ny, 1), i = (y * NW + x) * 4;
      d[i] = (nx / L * 0.5 + 0.5) * 255; d[i + 1] = (ny / L * 0.5 + 0.5) * 255; d[i + 2] = (1 / L * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
  }
  ctx.putImageData(im, 0, 0);
  grainCanvas = cv;
  return cv;
}

function radTex() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const c = cv.getContext("2d")!, g = c.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

/** Throws if WebGL is unavailable: the caller keeps the still image in that case. */
export function createPip(
  canvas: HTMLCanvasElement,
  opts: { color: number; theme: PipTheme; onFirstFrame?: () => void },
): PipHandle {
  const P = REV;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1;
  R.setClearColor(0, 0);

  const S = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  cam.position.set(0, 0.6, 7.4);
  cam.lookAt(0, 0.15, 0);

  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 32), new THREE.MeshBasicMaterial({ color: 0x2e2a27, side: THREE.BackSide })));
  const sb = (w: number, h: number, x: number, y: number, z: number, i: number, c?: number) => {
    const m = new THREE.MeshBasicMaterial({ color: c ?? 0xffffff, side: THREE.DoubleSide });
    m.color.multiplyScalar(i);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z); p.lookAt(0, 0, 0); env.add(p);
  };
  sb(9, 6, 5, 7, 7, 4.2, 0xfff4ea); sb(6, 6, -8, 2, 4, 1.5, 0xdde8ff); sb(10, 3, 0, -6, 3, 0.3, 0xffe9dc); sb(4, 8, -4, 4, -8, 2.6, 0xffe6d6); sb(12, 2, 0, 10, 0, 2);
  const pmrem = new THREE.PMREMGenerator(R);
  const envRT = pmrem.fromScene(env, 0.04);
  S.environment = envRT.texture;
  pmrem.dispose();
  env.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });

  const key = new THREE.DirectionalLight(0xfff0e0, 1.45);
  key.position.set(2.6, 4.5, 3.6);
  S.add(key);

  const conM = new THREE.MeshBasicMaterial({ map: radTex(), transparent: true, depthWrite: false, color: 0x1d1c1a, opacity: 0.3 });
  const con = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), conM);
  con.rotation.x = -Math.PI / 2; con.position.y = GY - 0.004; S.add(con);

  const rig = new THREE.Group(); rig.position.y = GY; S.add(rig);
  const bodyG = new THREE.Group(); rig.add(bodyG);
  const geo = new THREE.SphereGeometry(1, 144, 108); geo.rotateY(-Math.PI / 2);
  const base = (geo.attributes.position.array as Float32Array).slice(), nV = base.length / 3, mott = new Float32Array(nV);
  for (let j = 0; j < nV; j++) {
    const x = base[j * 3], y = base[j * 3 + 1], z = base[j * 3 + 2];
    mott[j] = (vn(x * 3 + 11, y * 3, z * 3) - 0.5) * 0.09 + (vn(x * 9, y * 9 + 5, z * 9) - 0.5) * 0.04;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(nV * 3), 3));
  const nTex = new THREE.CanvasTexture(grainCanvasFor(P));
  nTex.wrapS = THREE.RepeatWrapping;
  const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: P.rough, normalMap: nTex, sheen: P.sheen, sheenRoughness: 0.7 });
  bodyG.add(new THREE.Mesh(geo, mat));

  const unit = new THREE.SphereGeometry(1, 32, 24);
  const eyeM = new THREE.MeshPhysicalMaterial({ color: 0x111012, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 });
  const hiM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const arcGeo = new THREE.TorusGeometry(0.098, 0.026, 8, 20, Math.PI);
  const eyes = [-1, 1].map((sx) => {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    const ball = new THREE.Mesh(unit, eyeM), h1 = new THREE.Mesh(unit, hiM), h2 = new THREE.Mesh(unit, hiM);
    inner.add(ball, h1, h2);
    const arc = new THREE.Mesh(arcGeo, eyeM); arc.visible = false;
    bodyG.add(g, arc);
    return { g, inner, ball, h1, h2, arc, sx };
  });
  const cheekM = new THREE.MeshStandardMaterial({ color: 0xff6f8e, roughness: 1, transparent: true, opacity: 0.3, depthWrite: false });
  const cheeks = [-1, 1].map((sx) => { const c = new THREE.Mesh(unit, cheekM); c.scale.set(0.1, 0.055, 0.012); bodyG.add(c); return { c, sx }; });
  const mouthM = new THREE.MeshStandardMaterial({ color: 0x2a1410, roughness: 0.7 });
  const holeM = new THREE.MeshStandardMaterial({ color: 0x140a08, roughness: 1 });
  const mouthG = new THREE.Group(); bodyG.add(mouthG);
  const ARC = 1.92, MR = 0.19 / (2 * Math.sin(ARC / 2)), coil = new THREE.Group(), ci = new THREE.Group();
  ci.position.y = (MR * (1 + Math.cos(ARC / 2))) / 2; coil.add(ci);
  const cm = new THREE.Mesh(new THREE.TorusGeometry(MR, 0.02, 10, 28, ARC), mouthM);
  cm.rotation.z = -Math.PI / 2 - ARC / 2; ci.add(cm);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(unit, mouthM); e.scale.setScalar(0.02);
    e.position.set(s * MR * Math.sin(ARC / 2), -MR * Math.cos(ARC / 2), 0); ci.add(e);
  }
  const bar = new THREE.Mesh(unit, mouthM); bar.scale.set(0.07, 0.02, 0.02);
  const hole = new THREE.Mesh(unit, holeM);
  mouthG.add(coil, bar, hole);
  const satM = new THREE.MeshStandardMaterial({ color: 0x1d1c1a, roughness: 0.9 });
  const sat = new THREE.Mesh(unit, satM); sat.scale.setScalar(0.12); sat.visible = false; S.add(sat);

  // Body: lumps (eased off over the face), eye sockets, the shape, then the thumb flat.
  const ZV = new THREE.Vector3(0, 0, 1);
  const TH = new THREE.Vector3(-0.78, -0.25, 0.57).normalize(), FC = new THREE.Vector3(0, -0.08, 1).normalize();
  const place = (o: THREE.Object3D, s: { p: THREE.Vector3; n: THREE.Vector3 }, off: number) => {
    o.position.copy(s.p).addScaledVector(s.n, off);
    o.quaternion.setFromUnitVectors(ZV, s.n);
  };
  {
    const pos = geo.attributes.position.array as Float32Array, ed = [-1, 1].map((s) => dirAt(P, s * P.eye.x, P.eye.y));
    for (let j = 0; j < nV; j++) {
      const x = base[j * 3], y = base[j * 3 + 1], z = base[j * 3 + 2];
      const af = Math.acos(Math.min(1, x * FC.x + y * FC.y + z * FC.z));
      let d = P.lump * ((vn(x * 1.6 + 3, y * 1.6, z * 1.6) - 0.5) + (vn(x * 4 + 7, y * 4, z * 4) - 0.5) * 0.36) * (1 - 0.85 * sm(0.8, 0.45, af));
      for (const e of ed) { const a = Math.acos(Math.min(1, x * e.x + y * e.y + z * e.z)); d -= P.socket * sm(P.eye.rx * 1.9, P.eye.rx * 0.8, a); }
      const q = shape(P, x, y, z);
      let qx = q[0] * (1 + d), qy = q[1] * (1 + d), qz = q[2] * (1 + d);
      const ex = qx * TH.x + qy * TH.y + qz * TH.z - P.flat;
      if (ex > 0) { qx -= TH.x * ex * 0.85; qy -= TH.y * ex * 0.85; qz -= TH.z * ex * 0.85; }
      pos[j * 3] = qx; pos[j * 3 + 1] = qy; pos[j * 3 + 2] = qz;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    bodyG.position.y = P.b;
    const E = P.eye, rz = E.rx * 0.6;
    for (const o of eyes) {
      const s = surf(P, o.sx * E.x, E.y);
      place(o.g, s, -rz * 0.25); o.ball.scale.set(E.rx, E.ry, rz);
      o.h1.position.set(0.29 * E.rx, 0.36 * E.ry, 0.92 * rz); o.h1.scale.setScalar(E.rx * 0.27);
      o.h2.position.set(-0.27 * E.rx, -0.33 * E.ry, 0.92 * rz); o.h2.scale.setScalar(E.rx * 0.11);
      place(o.arc, s, 0.012); o.arc.scale.setScalar(E.rx / 0.115);
    }
    place(mouthG, surf(P, 0, P.mouth.y), 0.004); mouthG.scale.setScalar(P.mouth.w / 0.19);
    for (const o of cheeks) { place(o.c, surf(P, o.sx * P.cheek.x, P.cheek.y), 0.003); o.c.visible = P.cheek.on; }
  }

  // Colours derived from the body colour.
  {
    const c = new THREE.Color(opts.color), col = geo.attributes.color.array as Float32Array;
    for (let j = 0; j < nV; j++) { const k = 1 + mott[j] * 0.5; col[j * 3] = Math.min(1, c.r * k); col[j * 3 + 1] = Math.min(1, c.g * k); col[j * 3 + 2] = Math.min(1, c.b * k); }
    geo.attributes.color.needsUpdate = true;
    mat.sheenColor.copy(c).lerp(new THREE.Color(0xffffff), 0.6);
    const h = { h: 0, s: 0, l: 0 }; c.getHSL(h);
    cheekM.color.setHSL(h.h < 0.5 ? h.h * 0.5 : h.h + (1 - h.h) * 0.5, Math.min(1, h.s + 0.1), Math.max(0, h.l - 0.1));
    mouthM.color.copy(c).multiplyScalar(0.2); holeM.color.copy(c).multiplyScalar(0.09);
  }

  // Motion.
  type Mouth = "smile" | "flat" | "o" | "open" | "frown";
  const pose = { y: 0, sy: 1, rx: 0, ry: 0, tl: 0, es: 1, ex: 0, ey: 0, m: "smile" as Mouth, hap: false, sat: false };
  let K: PipState | "boop" = "idle", st = 0, t = 0, px = 0, py = 0, hov = 0;
  let blinkT = -9, nextBlink = 2.5, glT = -9, glDir = 1, nextGlance = 12;
  let acc = 0, last = 0, raf = 0, running = false, onScreen = true, firstFrame = true, light = opts.theme === "light";
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  let red = mq.matches;
  let spv: Record<string, { x: number; v: number }> = {};
  const spr = (n: string, tg: number, k: number, d: number) => {
    const s = spv[n] || (spv[n] = { x: tg, v: 0 });
    s.v += (tg - s.x) * k; s.v *= d; s.x += s.v; return s.x;
  };

  function step() {
    t += DT; st += DT;
    const k = K;
    let ty = 0, tsy = 1 + Math.sin((t * 6.2832) / 4.5) * 0.012, tl = 0, tRy = px * 0.35 * hov, tRx = -py * 0.14 * hov;
    let ex = 0, ey = 0, m: Mouth = "smile", hap = false, tw = 0;
    const eS = 1;
    if (t > nextBlink) { blinkT = t; nextBlink = t + 3 + Math.random() * 4; }
    if (k === "idle") {
      if (t > nextGlance) { glT = t; glDir = Math.random() < 0.5 ? -1 : 1; nextGlance = t + 20 + Math.random() * 20; }
      const g = t - glT;
      if (g < 1.2) { ex = glDir * 0.02; tRy += glDir * 0.22 * Math.sin((g / 1.2) * Math.PI); }
    } else if (k === "think") { tl = 0.1 + Math.sin(t * 1.2) * 0.05; tRy = 0.28; tRx = -0.14; ex = 0.012; ey = 0.02; m = "flat"; }
    else if (k === "talk") {
      if (st < 1.5) { m = (["o", "open", "smile", "open", "o", "smile"] as Mouth[])[Math.floor(st * 7) % 6]; tRx = 0.04 + Math.sin(st * 9) * 0.03; tsy += 0.018 * Math.abs(Math.sin(st * 9)); }
      else tRx = 0.03;
    } else if (k === "none") {
      if (st < 0.3) { tsy = 1.06; m = "flat"; }
      else if (st < 0.95) { tRy = -0.3; ex = -0.02; tl = -0.06; m = "frown"; }
      else { tl = 0.07; tRy = 0.12; }
    } else if (k === "happy") {
      m = st < 1.6 ? "open" : "smile";
      if (st < 0.12) tsy = 0.82;
      else if (st < 0.62) { const p = (st - 0.12) / 0.5; ty = 0.55 * Math.sin(p * Math.PI); tw = Math.sin(p * Math.PI) * 0.785; hap = true; }
      else if (st < 0.74) { tsy = 0.86; hap = true; }
      else hap = st < 1.6;
      if (st > 1.8) setK("idle");
    } else if (k === "boop") {
      if (st < 0.1) tsy = 0.84;
      else tl = Math.sin((st - 0.1) * 15) * 0.08 * Math.exp(-(st - 0.1) * 4);
      hap = st < 0.7;
      if (st > 0.9) setK("idle");
    }
    const bl = !red && !hap && t - blinkT < 0.12 ? 0.08 : 1;
    pose.y = spr("y", ty, 0.16, 0.72); pose.sy = spr("sy", tsy, 0.2, 0.7); pose.rx = spr("rx", tRx, 0.06, 0.8);
    pose.ry = spr("ry", tRy, 0.05, 0.82) + tw; pose.tl = spr("tl", tl, 0.07, 0.78);
    pose.es = spr("es", eS, 0.3, 0.6) * bl; pose.ex = spr("ex", ex, 0.12, 0.74); pose.ey = spr("ey", ey, 0.12, 0.74);
    pose.m = m; pose.hap = hap; pose.sat = k === "think";
  }

  function apply() {
    const p = pose, sx = 1 + (1 - p.sy) * 0.7;
    rig.position.y = GY + p.y; rig.scale.set(sx, p.sy, sx); rig.rotation.set(p.rx, p.ry, p.tl);
    for (const o of eyes) {
      o.g.visible = !p.hap; o.arc.visible = p.hap;
      o.inner.scale.y = Math.max(0.06, p.es); o.inner.position.set(p.ex, p.ey, 0);
      const open = p.es > 0.45; o.h1.visible = open; o.h2.visible = open && P.eye.hi2;
    }
    coil.visible = p.m === "smile" || p.m === "frown"; coil.rotation.z = p.m === "frown" ? Math.PI : 0;
    bar.visible = p.m === "flat"; hole.visible = p.m === "o" || p.m === "open";
    if (p.m === "o") hole.scale.set(0.036, 0.042, 0.016); else hole.scale.set(0.066, 0.056, 0.018);
    sat.visible = p.sat;
    if (p.sat) sat.position.set(Math.cos(t * 2.4) * 1.45, 0.45 + Math.sin(t * 2.4) * 0.2, Math.sin(t * 2.4));
    const h = Math.max(0, p.y);
    con.scale.setScalar(Math.max(0.5, 1 - h * 0.4));
    conM.opacity = (light ? 0.3 : 0.6) * Math.max(0.25, 1 - h * 0.6);
  }

  function render() {
    R.render(S, cam);
    if (firstFrame) { firstFrame = false; opts.onFirstFrame?.(); }
  }

  // Reduced motion: no loop. Step silently to the state's hold time and draw one frame,
  // with a short opacity dip on the canvas standing in for a cross-fade.
  function settle() {
    spv = {}; st = 0;
    const kk = K, end = kk === "boop" ? 0.4 : HOLD[kk];
    let n = 0;
    while (st < end && n++ < 400 && K === kk) step();
    apply();
    if (firstFrame) { render(); return; }
    canvas.style.transition = "opacity 70ms linear";
    canvas.style.opacity = "0.55";
    window.setTimeout(() => { render(); canvas.style.opacity = "1"; }, 70);
  }

  function setK(n: PipState | "boop") {
    K = n; st = 0;
    if (red) settle();
  }

  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    acc += dt;
    let n = 0;
    while (acc >= DT && n < 5) { step(); acc -= DT; n++; }
    if (n === 5) acc = 0;
    apply();
    render();
  }

  function sync() {
    const want = running && onScreen && !document.hidden && !red;
    if (want && !raf) { last = performance.now(); acc = 0; raf = requestAnimationFrame(loop); }
    else if (!want && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    R.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w / h < 1 ? 38 : 26; cam.updateProjectionMatrix();
    if (!raf) { apply(); render(); }
  }

  // Pointer-follow only within about 240px of the character.
  const onMove = (e: PointerEvent) => {
    if (red) return;
    const r = canvas.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.55;
    const dx = e.clientX - cx, dy = e.clientY - cy;
    if (Math.hypot(dx, dy) > 240) { hov = 0; return; }
    px = Math.max(-1, Math.min(1, dx / (r.width / 2)));
    py = Math.max(-1, Math.min(1, -dy / (r.height / 2)));
    hov = 1;
  };
  const onClick = () => { if (!red) setK("boop"); };
  const onVis = () => sync();
  const onMotion = () => { red = mq.matches; if (red) { hov = 0; settle(); } sync(); };
  const ro = new ResizeObserver(size);
  const io = new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; sync(); });

  setTheme(opts.theme);
  window.addEventListener("pointermove", onMove);
  canvas.addEventListener("click", onClick);
  document.addEventListener("visibilitychange", onVis);
  mq.addEventListener("change", onMotion);
  ro.observe(canvas);
  io.observe(canvas);
  size();
  if (red) settle(); else { apply(); render(); }

  function setTheme(th: PipTheme) {
    light = th === "light";
    conM.color.set(light ? 0x1d1c1a : 0x000000);
    satM.color.set(light ? 0x1d1c1a : 0xe9e6df);
  }

  return {
    setState(s) { if (s !== K) setK(s); },
    setTheme(th) {
      setTheme(th);
      if (!raf) { apply(); render(); }
    },
    setRunning(on) { running = on; sync(); },
    dispose() {
      running = false; sync();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMotion);
      ro.disconnect(); io.disconnect();
      S.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of ms) { (m as THREE.MeshStandardMaterial).map?.dispose(); m.dispose(); }
        }
      });
      nTex.dispose(); envRT.dispose(); R.dispose();
    },
  };
}

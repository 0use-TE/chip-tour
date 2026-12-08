// ESP32 DevKit 教学模型：纯程序化建模（不依赖外部模型文件）。
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { J2, J3, PIN_PITCH, PIN_X0, ROW_Z, PIN_FILTERS, SIGNALS } from '../data/board-data.js';

const BOARD = { w: 55, d: 28, t: 1.6 };
const TOP = BOARD.t;
const MONO = '"JetBrains Mono", Consolas, monospace';

/* ---------------- textures ---------------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Laser-marking style label for IC tops (transparent background). */
function markTex(lines, { w = 512, h = 512, color = '#a6a49e', dot = true } = {}) {
  return canvasTex(w, h, (g) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((ln, i) => {
      const size = ln.size || Math.round(h / (n + 3));
      g.font = `${ln.bold ? 700 : 500} ${size}px ${MONO}`;
      g.fillText(ln.t, w / 2, h / 2 + (i - (n - 1) / 2) * size * 1.25);
    });
    if (dot) { g.beginPath(); g.arc(w * 0.12, h * 0.14, Math.min(w, h) * 0.045, 0, Math.PI * 2); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fill(); }
  });
}

const PX = 40;
const bx = (x) => (x + BOARD.w / 2) * PX;
const bz = (z) => (z + BOARD.d / 2) * PX;

function boardTex() {
  return canvasTex(BOARD.w * PX, BOARD.d * PX, (g, W, H) => {
    g.fillStyle = '#151719'; g.fillRect(0, 0, W, H);
    // subtle copper traces under the mask
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#1f2327'; g.lineWidth = 0.35 * PX;
    for (const s of SIGNALS) {
      g.beginPath();
      s.pts.forEach(([x, z], i) => (i ? g.lineTo(bx(x), bz(z)) : g.moveTo(bx(x), bz(z))));
      g.stroke();
    }
    g.lineWidth = 0.9 * PX; g.strokeStyle = '#1c1f23';
    g.beginPath(); g.moveTo(bx(25), bz(3)); g.lineTo(bx(4), bz(-9)); g.lineTo(bx(-6), bz(-9)); g.stroke();
    // vias
    g.fillStyle = '#2a2d31';
    for (const [x, z] of [[3, -9], [12, 2], [-5, 5], [19, -1], [1, 9], [-4, -2], [14, -9]]) { g.beginPath(); g.arc(bx(x), bz(z), 0.35 * PX, 0, 7); g.fill(); }

    // silkscreen
    g.strokeStyle = '#ecece8'; g.fillStyle = '#ecece8'; g.lineWidth = 0.14 * PX;
    const rect = (x, z, w, d) => g.strokeRect(bx(x - w / 2), bz(z - d / 2), w * PX, d * PX);
    for (const zr of [ROW_Z.J2, ROW_Z.J3]) g.strokeRect(bx(PIN_X0 - 1.4), bz(zr - 1.4), (18 * PIN_PITCH + 2.8) * PX, 2.8 * PX);
    rect(7, 0, 11.4, 7.2); rect(15.6, 4.6, 3.6, 2.8); rect(15.6, -4.6, 3.6, 2.8);
    rect(-2, -5.4, 8, 7.4); rect(22.6, 7.8, 5.6, 5.6); rect(22.6, -7.8, 5.6, 5.6);

    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${0.95 * PX}px ${MONO}`;
    J2.forEach((p, i) => g.fillText(p.name, bx(PIN_X0 + i * PIN_PITCH), bz(ROW_Z.J2 - 2.3)));
    J3.forEach((p, i) => g.fillText(p.name, bx(PIN_X0 + i * PIN_PITCH), bz(ROW_Z.J3 + 2.3)));
    g.font = `700 ${1.15 * PX}px ${MONO}`;
    g.fillText('EN', bx(22.6), bz(4.2)); g.fillText('BOOT', bx(22.6), bz(-4.2));
    g.font = `600 ${0.85 * PX}px ${MONO}`;
    g.fillText('U2', bx(7), bz(-4.4)); g.fillText('Q1', bx(13), bz(4.6)); g.fillText('Q2', bx(13), bz(-4.6));
    g.fillText('C_EN', bx(18.3), bz(6.4)); g.fillText('U4', bx(-6.8), bz(-5.4)); g.fillText('D1', bx(-2), bz(3.9));
    g.textAlign = 'left';
    g.font = `800 ${1.3 * PX}px ${MONO}`;
    g.fillText('ESP32-DEVKIT', bx(2.5), bz(6.8));
    g.font = `500 ${0.85 * PX}px "Microsoft YaHei", "PingFang SC", sans-serif`;
    g.fillText('ESP32 图解 · 教学模型', bx(2.5), bz(8.3));
    g.beginPath(); g.arc(bx(PIN_X0 - 2.2), bz(ROW_Z.J2), 0.35 * PX, 0, Math.PI * 2); g.fill();
  });
}

function modulePcbTex() {
  const W = 25.5 * PX, H = 18 * PX;
  return canvasTex(W, H, (g) => {
    g.fillStyle = '#1d3a5a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#c9a24a'; g.lineWidth = 0.5 * PX; g.lineJoin = 'miter';
    const m = (mm) => mm * PX;
    g.beginPath(); g.moveTo(m(6.6), m(15.5)); g.lineTo(m(1.2), m(15.5));
    let z = 15.5, up = true;
    for (let i = 0; i < 6; i++) {
      const nz = z - 2.2;
      g.lineTo(m(up ? 1.2 : 4.8), m(z)); g.lineTo(m(up ? 1.2 : 4.8), m(nz)); g.lineTo(m(up ? 4.8 : 1.2), m(nz));
      z = nz; up = !up;
    }
    g.stroke();
    g.fillStyle = '#c9a24a';
    g.fillRect(m(5.6), m(15), m(1.4), m(1.6));
    for (let i = 0; i < 14; i++) { g.fillRect(m(7.6 + i * 1.27), 0, m(0.9), m(0.9)); g.fillRect(m(7.6 + i * 1.27), H - m(0.9), m(0.9), m(0.9)); }
    for (let i = 0; i < 10; i++) g.fillRect(W - m(0.9), m(3.2 + i * 1.27), m(0.9), m(0.9));
  });
}

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });

/* ================================================================ */

export function createBoardScene(host, { onSelect, onHover, viewShift = 0, autoRotate = false }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // throws if no WebGL
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 1000);
  const HOME_TARGET = new THREE.Vector3(-2, 0, 0);
  const HOME_POS = new THREE.Vector3(8, 62, 70);
  camera.position.copy(HOME_POS);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(HOME_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 20;
  controls.maxDistance = 180;
  controls.autoRotate = autoRotate;
  controls.autoRotateSpeed = 0.55;
  // 滚轮默认留给页面滚动；按住 Ctrl / ⌘ 再滚才缩放模型
  controls.enableZoom = false;
  const onWheelGate = (e) => { controls.enableZoom = e.ctrlKey || e.metaKey; };
  host.addEventListener('wheel', onWheelGate, { capture: true, passive: true });
  // 触屏上竖着滑动交给页面滚动，横着拖才转模型
  renderer.domElement.style.touchAction = 'pan-y';

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8090a0, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.0);
  key.position.set(30, 60, 25);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -45, right: 45, top: 35, bottom: -35, near: 1, far: 150 });
  key.shadow.bias = -0.0005;
  key.shadow.radius = 6;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.6);
  fill.position.set(-50, 25, -30);
  scene.add(fill);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -9.5;
  ground.receiveShadow = true;
  scene.add(ground);

  const board = new THREE.Group();
  scene.add(board);
  const pickables = [];
  const groups = {};

  function add(mesh, pick, parent = board) {
    mesh.castShadow = true; mesh.receiveShadow = true;
    parent.add(mesh);
    if (pick) { mesh.userData.pick = pick; pickables.push(mesh); (groups[pick] ||= []).push(mesh); }
    return mesh;
  }
  function box(w, h, d, mat, x, y, z, pick, parent) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y + h / 2, z);
    return add(m, pick, parent);
  }
  function rbox(w, h, d, r, mat, x, y, z, pick, parent) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2 - 0.001, w / 2, d / 2)), mat);
    m.position.set(x, y + h / 2, z);
    return add(m, pick, parent);
  }
  /** decal plane lying on top of a surface (for markings) */
  function decal(w, d, tex, x, y, z, parent = board, rotY = 0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = rotY;
    m.position.set(x, y + 0.01, z);
    parent.add(m);
    return m;
  }
  const epoxy = () => std('#1a1b1d', { roughness: 0.42 });
  function ic(w, h, d, x, z, tex, pick, parent = board, y = TOP) {
    rbox(w, h, d, 0.25, epoxy(), x, y, z, pick, parent);
    if (tex) decal(w * 0.92, d * 0.92, tex, x, y + h, z, parent);
  }

  /* PCB */
  const pcbSide = std('#0d0e10', { roughness: 0.7 });
  const pcbTop = new THREE.MeshStandardMaterial({ map: boardTex(), roughness: 0.5, metalness: 0.05 });
  box(BOARD.w, BOARD.t, BOARD.d, [pcbSide, pcbSide, pcbTop, pcbSide, pcbSide, pcbSide], 0, 0, 0);

  /* module */
  const moduleGroup = new THREE.Group(); board.add(moduleGroup);
  const MOD = { x0: -33, x1: -7.5, z: 9 };
  const modSide = std('#13283f');
  const modTop = new THREE.MeshStandardMaterial({ map: modulePcbTex(), roughness: 0.5 });
  box(MOD.x1 - MOD.x0, 0.8, MOD.z * 2, [modSide, modSide, modTop, modSide, modSide, modSide].map((m) => m.clone()), (MOD.x0 + MOD.x1) / 2, TOP, 0, 'module', moduleGroup);
  const antHit = box(6.8, 0.06, 18, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), MOD.x0 + 3.4, TOP + 0.8, 0, 'antenna', moduleGroup);
  antHit.castShadow = false;

  const MY = TOP + 0.8;
  ic(5, 0.85, 5, -15.5, 1.5, markTex([{ t: 'ESPRESSIF', bold: true }, { t: 'ESP32' }, { t: 'D0WDQ6' }, { t: '2648' }]), 'soc', moduleGroup, MY);
  ic(5.2, 1.0, 5.4, -22.5, -3.5, markTex([{ t: 'GD25Q32', bold: true }, { t: '4MB' }, { t: 'SPI NOR' }]), 'flash', moduleGroup, MY);
  const metal = (r = 0.28) => std('#c9cdd2', { metalness: 1, roughness: r });
  rbox(3.2, 0.8, 2.5, 0.2, metal(0.22), -11, MY, -4.5, 'xtal', moduleGroup);

  const capMat = std('#a3825a', { roughness: 0.6 });
  const endMat = metal(0.3);
  function passive(x, z, rot = 0, parent = board, y = TOP, mat = capMat) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
    const b = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.5, 0.8, 2, 0.08), mat); b.position.y = 0.25; g.add(b);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.52, 0.82, 2, 0.06), endMat); e.position.set(s * 0.55, 0.26, 0); g.add(e); }
    g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
    parent.add(g);
  }
  [[-18.5, 5], [-12.5, 5.5], [-19.5, -7], [-15.5, -6.5], [-12, 2.5], [-24.5, 4], [-10.5, -1]].forEach(([x, z], i) => passive(x, z, i % 2 ? Math.PI / 2 : 0, moduleGroup, MY));

  // shield can
  const shieldTex = canvasTex(1024, 1024, (g, W, H) => {
    const grd = g.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, '#e1e4e8'); grd.addColorStop(1, '#c3c8ce');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.fillStyle = '#4d555e'; g.textAlign = 'left';
    g.font = `700 70px ${MONO}`; g.fillText('ESP32-WROOM-32', 90, 300);
    g.font = `500 46px ${MONO}`; g.fillText('2.4GHz Wi-Fi + BT + BLE', 90, 390); g.fillText('4MB SPI Flash', 90, 460);
    g.strokeStyle = '#4d555e'; g.lineWidth = 6; g.strokeRect(90, 560, 220, 220);
    g.font = '500 46px "Microsoft YaHei", sans-serif'; g.fillText('教学模型', 360, 690);
  });
  shieldTex.rotation = Math.PI / 2; shieldTex.center.set(0.5, 0.5);
  const shieldSide = std('#c9ced4', { metalness: 1, roughness: 0.3, transparent: true });
  const shieldTop = new THREE.MeshStandardMaterial({ map: shieldTex, metalness: 0.8, roughness: 0.35, transparent: true });
  const SH = { x0: -26, x1: -8, z: 8.6, h: 2.3 };
  const shield = box(SH.x1 - SH.x0, SH.h, SH.z * 2, [shieldSide, shieldSide, shieldTop, shieldSide, shieldSide, shieldSide], (SH.x0 + SH.x1) / 2, MY, 0, 'module', moduleGroup);
  const shieldBaseY = shield.position.y;

  /* USB */
  rbox(5.2, 2.6, 7.6, 0.6, metal(0.3), 25.4, TOP, 0, 'usb');
  const hole = new THREE.Mesh(new RoundedBoxGeometry(0.4, 1.4, 6.0, 2, 0.15), std('#0a0b0c'));
  hole.position.set(28.0, TOP + 1.3, 0); board.add(hole);

  /* CH340C */
  ic(9.9, 1.5, 3.9, 7, 0, markTex([{ t: 'WCH', bold: true, size: 90 }, { t: 'CH340C', bold: true, size: 110 }, { t: '2427A1B6', size: 70 }], { w: 1024, h: 400 }), 'ch340');
  const leadMat = metal(0.3);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
    const lead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 1.2), leadMat);
    lead.position.set(7 - 4.445 + i * 1.27, TOP + 0.35, s * 2.5);
    add(lead, 'ch340');
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.6), leadMat);
    foot.position.set(7 - 4.445 + i * 1.27, TOP + 0.08, s * 3.0);
    add(foot, 'ch340');
  }

  /* Q1 / Q2 */
  for (const [id, z] of [['q1', 4.6], ['q2', -4.6]]) {
    const sgn = id === 'q1' ? 1 : -1;
    ic(2.9, 1.0, 1.3, 15.6, z, markTex([{ t: 'J3Y', bold: true, size: 120 }], { w: 512, h: 256, dot: false }), id);
    box(0.4, 0.22, 0.9, leadMat, 14.65, TOP, z + 0.9 * sgn, id);
    box(0.4, 0.22, 0.9, leadMat, 16.55, TOP, z + 0.9 * sgn, id);
    box(0.4, 0.22, 0.9, leadMat, 15.6, TOP, z - 0.9 * sgn, id);
  }

  /* EN cap (0805) */
  const enCap = new THREE.Group(); board.add(enCap);
  enCap.position.set(18.3, TOP, 8.2);
  const capBody = new THREE.Mesh(new RoundedBoxGeometry(2.0, 1.0, 1.25, 2, 0.12), std('#9e7c55'));
  capBody.position.set(0, 0.5, 0);
  add(capBody, 'cap_en', enCap);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new RoundedBoxGeometry(0.45, 1.02, 1.27, 2, 0.08), endMat);
    e.position.set(s * 1.05, 0.51, 0);
    add(e, 'cap_en', enCap);
  }

  /* buttons */
  const btnCaps = {};
  function button(id, x, z) {
    rbox(5, 1.4, 5, 0.35, metal(0.4), x, TOP, z, id);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 1.0, 40), std('#202226', { roughness: 0.55 }));
    cap.position.set(x, TOP + 1.9, z);
    add(cap, id);
    btnCaps[id] = cap;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.8, 0.25, 0.8, leadMat, x + sx * 2.7, TOP, z + sz * 2.2, id);
  }
  button('btn_en', 22.6, 7.8);
  button('btn_boot', 22.6, -7.8);

  /* LDO */
  ic(6.5, 1.6, 3.5, -2, -5.2, markTex([{ t: 'AMS1117', bold: true, size: 120 }, { t: '3.3', size: 100 }], { w: 1024, h: 512 }), 'ldo');
  box(3.0, 0.25, 1.8, leadMat, -2, TOP, -8.1, 'ldo');
  for (const dx of [-2.3, 0, 2.3]) box(0.7, 0.25, 1.6, leadMat, -2 + dx, TOP, -2.6, 'ldo');

  /* LED */
  const ledMat = new THREE.MeshStandardMaterial({ color: '#ff5a5a', emissive: '#ff2020', emissiveIntensity: 2.0, roughness: 0.3 });
  rbox(1.6, 0.7, 0.8, 0.12, ledMat, -2, TOP, 2.6, 'led');
  const ledLight = new THREE.PointLight(0xff3030, 5, 10, 2);
  ledLight.position.set(-2, TOP + 1.5, 2.6); board.add(ledLight);

  [[3, -6], [4.5, -6], [12.5, 7.5], [12.5, -7.5], [-6, 2], [-6, 4], [1, 4.4], [17.5, 0], [20, 2.5], [20, -2.5]]
    .forEach(([x, z], i) => passive(x, z, i % 3 ? 0 : Math.PI / 2));

  /* headers */
  const pinMeshes = [];
  const plastic = std('#141517', { roughness: 0.7 });
  const gold = std('#d6ad5a', { metalness: 1, roughness: 0.28 });
  for (const [row, list] of [['J2', J2], ['J3', J3]]) {
    const z = ROW_Z[row];
    rbox(19 * PIN_PITCH, 2.5, 2.5, 0.2, plastic, PIN_X0 + 9 * PIN_PITCH, -2.5, z);
    list.forEach((p, i) => {
      const x = PIN_X0 + i * PIN_PITCH;
      const mat = std('#d6ad5a', { metalness: 1, roughness: 0.3 });
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 24), mat);
      pad.position.set(x, TOP + 0.04, z);
      add(pad, `pin:${row}:${i}`);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.0, 0.64), mat);
      tip.position.set(x, TOP + 0.5, z);
      add(tip, `pin:${row}:${i}`);
      const below = new THREE.Mesh(new THREE.BoxGeometry(0.64, 8.5, 0.64), gold);
      below.position.set(x, -4.35, z);
      add(below);
      pinMeshes.push({ p, mat });
    });
  }

  /* signal tubes */
  const sigGroup = new THREE.Group(); sigGroup.visible = false; board.add(sigGroup);
  const pulses = [];
  for (const s of SIGNALS) {
    const curve = new THREE.CatmullRomCurve3(s.pts.map(([x, z]) => new THREE.Vector3(x, TOP + 0.35, z)), false, 'catmullrom', 0.1);
    sigGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.22, 8, false), new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.6 })));
    for (let k = 0; k < 3; k++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshBasicMaterial({ color: s.color }));
      sigGroup.add(dot);
      pulses.push({ curve, dot, off: k / 3, speed: 2.5 / Math.max(6, curve.getLength()) });
    }
  }

  /* ---------- state + interaction ---------- */
  let hovered = null, selected = null, pinFilter = 'none', shieldOpen = false, shieldT = 0;
  let camAnim = null, userMoved = false;
  const HL_HOVER = new THREE.Color('#0d7d8a').multiplyScalar(0.25);
  const HL_SEL = new THREE.Color('#0d7d8a').multiplyScalar(0.6);
  const ZERO = new THREE.Color(0);

  function setEmissive(id, color) {
    for (const m of groups[id] || []) {
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mt of mats) if (mt.emissive && mt !== ledMat) mt.emissive.copy(color);
    }
  }
  function refresh() {
    for (const id of Object.keys(groups)) setEmissive(id, ZERO);
    const f = PIN_FILTERS.find((x) => x.id === pinFilter);
    const colorOf = (tags) => {
      if (pinFilter === 'both') return tags.includes('avoid') ? '#b24a2c' : tags.includes('safe') ? '#2c7a4b' : null;
      return f?.color && tags.includes(pinFilter) ? f.color : null;
    };
    for (const pm of pinMeshes) {
      const c = colorOf(pm.p.tags || []);
      pm.mat.color.set(c || '#d6ad5a');
      pm.mat.metalness = c ? 0.1 : 1;
      pm.mat.emissive.set(c || '#000000').multiplyScalar(c ? 0.55 : 1);
    }
    if (hovered && hovered !== selected) setEmissive(hovered, HL_HOVER);
    if (selected) setEmissive(selected, HL_SEL);
  }

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  function pickAt(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    mouse.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(pickables, false).filter((h) => !(h.object === shield && shieldOpen));
    return hits.length ? hits[0].object.userData.pick : null;
  }
  let downAt = null;
  const el = renderer.domElement;
  const onMove = (ev) => {
    const id = pickAt(ev);
    if (id !== hovered) { hovered = id; refresh(); }
    const r = host.getBoundingClientRect();
    onHover?.(id, ev.clientX - r.left, ev.clientY - r.top);
    el.style.cursor = id ? 'pointer' : '';
  };
  const onDown = (ev) => { downAt = [ev.clientX, ev.clientY]; };
  const onUp = (ev) => {
    if (!downAt) return;
    const moved = Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]);
    downAt = null;
    if (moved > 5) return;
    const id = pickAt(ev);
    select(id);
    onSelect?.(id);
  };
  const onLeave = () => { hovered = null; refresh(); onHover?.(null); };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointerleave', onLeave);
  controls.addEventListener('start', () => { userMoved = true; camAnim = null; controls.autoRotate = false; });

  function centerOf(id) {
    const b = new THREE.Box3();
    for (const m of groups[id] || []) b.expandByObject(m);
    return b.getCenter(new THREE.Vector3());
  }
  function animateTo(toT, toP) {
    camAnim = { t: 0, fromT: controls.target.clone(), toT, fromP: camera.position.clone(), toP };
  }
  function focusOn(target, dist) {
    const dir = camera.position.clone().sub(controls.target).setLength(dist);
    animateTo(target.clone(), target.clone().add(dir));
  }

  function select(id, focus = false) {
    selected = id;
    if (id && ['soc', 'flash', 'xtal'].includes(id)) shieldOpen = true;
    refresh();
    if (id && focus) focusOn(centerOf(id), 55);
  }

  /* ---------- loop ---------- */
  function fitHome() {
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const k = viewShift && host.clientWidth > 900 ? 1.25 + viewShift * 2.6 : 1;
    const dist = Math.max((36 * k) / Math.tan(hfov / 2), 30 / Math.tan(vfov / 2));
    HOME_POS.copy(HOME_TARGET).add(new THREE.Vector3(0.12, 0.72, 0.68).normalize().multiplyScalar(dist));
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // 把画面整体往右挪一点，给左侧的信息卡片让位（旋转中心仍然是板子）
    if (viewShift && w > 900) camera.setViewOffset(w, h, -w * viewShift, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    fitHome();
    if (!userMoved && !camAnim) camera.position.copy(HOME_POS);
  }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  const clock = new THREE.Clock();
  let raf;
  (function tick() {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    shieldT += ((shieldOpen ? 1 : 0) - shieldT) * Math.min(1, dt * 6);
    shield.position.y = shieldBaseY + shieldT * 14;
    shield.rotation.z = shieldT * 0.25;
    for (const m of shield.material) { m.opacity = 1 - shieldT * 0.85; m.depthWrite = shieldT < 0.5; }
    if (sigGroup.visible) for (const p of pulses) p.dot.position.copy(p.curve.getPointAt((t * p.speed + p.off) % 1));
    if (camAnim) {
      camAnim.t = Math.min(1, camAnim.t + dt * 1.6);
      const k = 1 - Math.pow(1 - camAnim.t, 3);
      controls.target.lerpVectors(camAnim.fromT, camAnim.toT, k);
      camera.position.lerpVectors(camAnim.fromP, camAnim.toP, k);
      if (camAnim.t >= 1) camAnim = null;
    }
    controls.update();
    renderer.render(scene, camera);
  })();

  return {
    select,
    setShield(v, instant = false) { shieldOpen = v; if (instant) shieldT = v ? 1 : 0; },
    setSignals(v) { sigGroup.visible = v; if (v) focusOn(new THREE.Vector3(6, 0, 0), 62); },
    setPinFilter(f) { pinFilter = f; refresh(); },
    stopRotate() { controls.autoRotate = false; },
    resetView() { userMoved = false; animateTo(HOME_TARGET.clone(), HOME_POS.clone()); },
    flip() {
      const tgt = controls.target.clone();
      const off = camera.position.clone().sub(tgt); off.y = -off.y;
      animateTo(tgt, tgt.clone().add(off));
    },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      host.removeEventListener('wheel', onWheelGate, { capture: true });
      el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp); el.removeEventListener('pointerleave', onLeave);
      scene.traverse((o) => {
        o.geometry?.dispose();
        const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        for (const m of mats) { m.map?.dispose(); m.dispose(); }
      });
      envTex.dispose(); pmrem.dispose(); renderer.dispose(); el.remove();
    },
  };
}

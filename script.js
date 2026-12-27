
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

/* PIND VERSE — 3D Punjabi Village Open World */

const $ = (id) => document.getElementById(id);

const loadingBar = $("loadingBar");
let loadProgress = 10;

const loadTimer = setInterval(() => {
  loadProgress = Math.min(90, loadProgress + 8);
  loadingBar.style.width = loadProgress + "%";
}, 120);

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc4d1);
scene.fog = new THREE.Fog(0x9bc4d1, 95, 310);

const camera = new THREE.PerspectiveCamera(
  65, innerWidth / innerHeight, 0.1, 650
);
camera.position.set(0, 5, 14);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

document.body.appendChild(renderer.domElement);

// LIGHTS
const hemi = new THREE.HemisphereLight(0xcce7ff, 0x56603c, 1.35);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xffe2ae, 2.1);
sun.position.set(-65, 95, 35);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -115;
sun.shadow.camera.right = 115;
sun.shadow.camera.top = 115;
sun.shadow.camera.bottom = -115;
sun.shadow.bias = -0.0002;
scene.add(sun);

// MATERIALS
const mat = (color, roughness = 0.9, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const materials = {
  grass: mat(0x657d3e),
  road: mat(0x4b4d46),
  roadEdge: mat(0xb5a987),
  soil: mat(0x80613b),
  wall: mat(0xc6ad82),
  white: mat(0xe1d9c4),
  roof: mat(0x9b583b),
  dark: mat(0x292d29),
  leaf: mat(0x365d32),
  leaf2: mat(0x55753a),
  trunk: mat(0x68452a),
  water: new THREE.MeshStandardMaterial({
    color: 0x367f91,
    roughness: 0.25,
    metalness: 0.15
  }),
  wheat: mat(0xb4a047),
  mustard: mat(0xd7c52f),
  concrete: mat(0x9b998a)
};

// TERRAIN HEIGHT
function groundHeight(x, z) {
  return (
    Math.sin(x * 0.018) * 0.72 +
    Math.cos(z * 0.016) * 0.62 +
    Math.sin((x + z) * 0.009) * 0.32
  );
}

function groundAt(x, z) {
  return groundHeight(x, z);
}

// TERRAIN
const terrainGeo = new THREE.PlaneGeometry(520, 520, 150, 150);
terrainGeo.rotateX(-Math.PI / 2);

const pos = terrainGeo.attributes.position;

for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i);
  const z = pos.getZ(i);
  pos.setY(i, groundHeight(x, z));
}

terrainGeo.computeVertexNormals();

const terrain = new THREE.Mesh(terrainGeo, materials.grass);
terrain.receiveShadow = true;
scene.add(terrain);

// OBJECT HELPERS
function box(parent, x, y, z, sx, sy, sz, material, cast = true) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );

  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);

  return m;
}

function cylinder(parent, x, y, z, r1, r2, h, material, segments = 10) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(r1, r2, h, segments),
    material
  );

  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);

  return m;
}

// ROADS
function road(x, z, w, d, rot = 0) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.12, d),
    materials.road
  );

  m.position.set(x, groundAt(x, z) + 0.08, z);
  m.rotation.y = rot;
  m.receiveShadow = true;
  scene.add(m);

  const edge1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.14, d),
    materials.roadEdge
  );

  edge1.position.set(x - w / 2, groundAt(x, z) + 0.1, z);
  edge1.rotation.y = rot;
  scene.add(edge1);

  const edge2 = edge1.clone();
  edge2.position.x = x + w / 2;
  scene.add(edge2);
}

road(0, 0, 8, 280);
road(0, 0, 260, 7, Math.PI / 2);
road(-54, 20, 6, 115, Math.PI / 2);
road(55, -25, 6, 120, Math.PI / 2);

// HOUSES
function makeHouse(x, z, scale = 1, kind = 0) {
  const g = new THREE.Group();
  scene.add(g);
  g.position.set(x, groundAt(x, z), z);

  const width = 7 * scale;
  const depth = 6 * scale;
  const height = (kind === 1 ? 3.8 : 3.1) * scale;

  const wallMat = kind === 1 ? materials.white : materials.wall;

  box(g, 0, height / 2, 0, width, height, depth, wallMat);

  const roofMat = kind === 1 ? mat(0x8a8a80) : materials.roof;

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(width * 0.78, 1.9 * scale, 4),
    roofMat
  );

  roof.position.set(0, height + 0.65 * scale, 0);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);

  box(g, 0, 1.05 * scale, depth / 2 + 0.04,
    0.95 * scale, 2.1 * scale, 0.13, materials.dark);

  box(g, -2 * scale, 1.8 * scale, depth / 2 + 0.08,
    1.2 * scale, 0.9 * scale, 0.12, mat(0x8eb0b2));

  box(g, 2 * scale, 1.8 * scale, depth / 2 + 0.08,
    1.2 * scale, 0.9 * scale, 0.12, mat(0x8eb0b2));

  box(g, 0, height - 0.15 * scale, depth / 2 + 1.15 * scale,
    width * 0.75, 0.18 * scale, 2.3 * scale, roofMat);

  for (let px of [-2.4, 2.4]) {
    cylinder(g, px, 1.45 * scale, depth / 2 + 1.9 * scale,
      0.09 * scale, 0.09 * scale, 2.8 * scale,
      materials.white, 8);
  }

  return g;
}

const houseSpots = [
  [-18, -18], [-31, -25], [-42, -8],
  [18, -20], [31, -32], [43, -12],
  [-22, 25], [-38, 38], [22, 28],
  [40, 42], [68, 5], [-70, 4]
];

houseSpots.forEach((p, i) => {
  makeHouse(p[0], p[1], i % 3 === 0 ? 1.12 : 0.88, i % 4 === 0 ? 1 : 0);
});

// GURDWARA
function makeGurdwara(x, z) {
  const g = new THREE.Group();
  scene.add(g);
  g.position.set(x, groundAt(x, z), z);

  box(g, 0, 2.3, 0, 17, 4.6, 13, materials.white);
  box(g, 0, 4.8, 0, 18, 0.45, 14, mat(0xd5c49c));

  const domeMat = mat(0xd9c99f, 0.45, 0.15);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(3.3, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    domeMat
  );

  dome.position.y = 5;
  dome.scale.y = 0.85;
  dome.castShadow = true;
  g.add(dome);

  cylinder(g, 0, 8.3, 0, 0.12, 0.05, 1.5, mat(0xd6b45e), 8);

  for (let xoff of [-5.5, 5.5]) {
    const d = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMat
    );

    d.position.set(xoff, 4.8, 0);
    d.scale.y = 0.7;
    g.add(d);
  }

  box(g, 0, 1.15, 6.58, 2.1, 2.3, 0.18, mat(0x5b3a26));
  box(g, 0, 4.1, 6.72, 7, 0.65, 0.16, mat(0x2d5b40));

  return g;
}

makeGurdwara(-52, -58);

// TREES
function makeTree(x, z, s = 1) {
  const g = new THREE.Group();
  scene.add(g);
  g.position.set(x, groundAt(x, z), z);

  cylinder(g, 0, 1.6 * s, 0,
    0.35 * s, 0.22 * s, 3.2 * s, materials.trunk, 8);

  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(1.8 * s, 10, 8),
    materials.leaf
  );

  crown.position.y = 3.5 * s;
  crown.scale.set(1.1, 1, 0.95);
  crown.castShadow = true;
  g.add(crown);

  const crown2 = new THREE.Mesh(
    new THREE.SphereGeometry(1.25 * s, 10, 8),
    materials.leaf2
  );

  crown2.position.set(0.7 * s, 4.2 * s, 0.2 * s);
  crown2.castShadow = true;
  g.add(crown2);
}

for (let i = 0; i < 90; i++) {
  const x = (Math.random() - 0.5) * 240;
  const z = (Math.random() - 0.5) * 240;

  if (Math.abs(x) < 10 || Math.abs(z) < 10) continue;

  makeTree(x, z, 0.65 + Math.random() * 0.65);
}

// FIELDS
function makeField(cx, cz, w, d, cropMat) {
  const group = new THREE.Group();
  scene.add(group);

  const geo = new THREE.CylinderGeometry(0.025, 0.06, 0.75, 4);
  const dummy = new THREE.Object3D();

  const count = Math.floor(w * 2.8);
  const inst = new THREE.InstancedMesh(geo, cropMat, count);

  let n = 0;

  for (let x = -w / 2; x < w / 2; x += 0.48) {
    for (let z = -d / 2; z < d / 2; z += 1.4) {
      dummy.position.set(
        cx + x,
        groundAt(cx + x, cz + z) + 0.38,
        cz + z
      );

      dummy.rotation.z = (Math.random() - 0.5) * 0.22;
      dummy.scale.set(1, 0.7 + Math.random() * 0.8, 1);
      dummy.updateMatrix();

      inst.setMatrixAt(n++, dummy.matrix);
    }
  }

  inst.count = n;
  inst.castShadow = true;
  group.add(inst);
}

makeField(-100, -35, 65, 95, materials.wheat);
makeField(105, 45, 72, 90, materials.mustard);
makeField(-115, 110, 75, 70, materials.wheat);
makeField(120, -115, 70, 70, materials.mustard);

// CANAL AND BRIDGE
const canal = new THREE.Mesh(
  new THREE.BoxGeometry(18, 0.25, 245),
  materials.water
);

canal.position.set(91, -0.1, 0);
canal.receiveShadow = true;
scene.add(canal);

for (let z = -120; z <= 120; z += 12) {
  box(scene, 91, groundAt(91, z) + 0.2, z,
    18, 0.12, 0.12, mat(0x9b9b85), false);
}

box(scene, 91, groundAt(91, 5) + 0.5, 5,
  24, 0.8, 12, mat(0x8c8878));

for (let x of [81, 101]) {
  box(scene, x, groundAt(91, 5) + 1.15, 5,
    0.35, 0.8, 12, materials.white);
}

// SHOPS
function makeShop(x, z, nameColor = 0x315a45) {
  const g = new THREE.Group();
  scene.add(g);
  g.position.set(x, groundAt(x, z), z);

  box(g, 0, 2, 0, 8, 4, 6, materials.wall);
  box(g, 0, 4.15, 0, 8.4, 0.4, 6.4, materials.roof);
  box(g, 0, 2.6, 3.08, 6.5, 0.75, 0.16, mat(nameColor));
  box(g, -2.2, 1.15, 3.12, 2.3, 2.3, 0.16, materials.dark);
  box(g, 1.3, 1.3, 3.12, 2.3, 2.6, 0.16, mat(0x6e9b9b));
}

makeShop(23, 12);
makeShop(-25, 12, 0x8a4935);
makeShop(44, 25);

// PLAYER CHARACTER
const player = new THREE.Group();
scene.add(player);

const bodyMat = mat(0x263f35);
const pantsMat = mat(0x252b2b);
const skinMat = mat(0x9a6849);
const turbanMat = mat(0x294f9b);
const beardMat = mat(0x171a18);

box(player, 0, 1.65, 0, 0.82, 1.05, 0.43, bodyMat);
cylinder(player, 0, 2.45, 0, 0.29, 0.29, 0.52, skinMat, 12);

const turban = new THREE.Mesh(
  new THREE.SphereGeometry(0.37, 16, 10),
  turbanMat
);

turban.position.set(0, 2.78, 0);
turban.scale.set(1, 0.65, 1);
turban.castShadow = true;
player.add(turban);

const beard = new THREE.Mesh(
  new THREE.SphereGeometry(0.22, 12, 10),
  beardMat
);

beard.position.set(0, 2.22, 0.18);
beard.scale.set(0.85, 1.05, 0.7);
player.add(beard);

const arms = [];
const legs = [];

for (const side of [-1, 1]) {
  const arm = cylinder(player, side * 0.53, 1.62, 0,
    0.13, 0.11, 0.95, bodyMat, 8);

  arm.rotation.z = side * -0.12;
  arms.push(arm);

  const leg = box(player, side * 0.22, 0.57, 0,
    0.28, 1.05, 0.32, pantsMat);

  legs.push(leg);

  box(player, side * 0.22, 0.12, 0.08,
    0.34, 0.2, 0.48, mat(0x171b1a));
}

player.position.set(0, groundAt(0, 18) + 0.04, 18);

let playerYaw = 0;
let moveX = 0;
let moveY = 0;
let isSprinting = false;
let inTractor = false;
let cameraMode = 0;
let walkPhase = 0;

// TRACTOR
const tractor = new THREE.Group();
scene.add(tractor);

const tractorRed = mat(0xb52e25);
const rubber = mat(0x171918);
const metal = mat(0x777a70, 0.55, 0.45);

box(tractor, 0, 1.15, 0, 2.3, 1.1, 3.8, tractorRed);
box(tractor, 0, 2.05, -0.15, 1.85, 0.9, 1.8, mat(0x293b3c));
box(tractor, 0, 2.08, 0.8, 1.95, 0.12, 1.5, mat(0x8eaaa6));
box(tractor, 0, 2.1, -1.25, 2.1, 0.22, 0.7, tractorRed);

for (let side of [-1, 1]) {
  for (let z of [-1.25, 1.2]) {
    const radius = z < 0 ? 0.76 : 0.48;

    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.42, 16),
      rubber
    );

    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 1.15, z < 0 ? 0.78 : 0.53, z);
    wheel.castShadow = true;
    tractor.add(wheel);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.44, 12),
      metal
    );

    hub.rotation.z = Math.PI / 2;
    hub.position.copy(wheel.position);
    tractor.add(hub);
  }
}

box(tractor, 0, 0.55, 2.05, 1.7, 0.15, 0.55, metal);
tractor.position.set(8, groundAt(8, 14), 14);

// ELECTRIC POLES
for (let z = -110; z <= 110; z += 22) {
  cylinder(scene, -8, groundAt(-8, z) + 4, z,
    0.12, 0.12, 8, mat(0x5c4b35), 7);

  box(scene, -8, groundAt(-8, z) + 7.8, z,
    3, 0.12, 0.12, mat(0x5c4b35), false);
}

// CLOUDS
const clouds = [];

for (let i = 0; i < 18; i++) {
  const g = new THREE.Group();

  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    transparent: true,
    opacity: 0.8
  });

  for (let j = 0; j < 5; j++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(2.8 + Math.random() * 1.5, 10, 8),
      cloudMat
    );

    puff.position.set(
      (j - 2) * 2.5,
      Math.random() * 1.1,
      Math.random() * 1.5
    );

    g.add(puff);
  }

  g.position.set(
    (Math.random() - 0.5) * 300,
    35 + Math.random() * 20,
    (Math.random() - 0.5) * 300
  );

  scene.add(g);
  clouds.push(g);
}

// RAIN
const rainCount = 900;
const rainGeo = new THREE.BufferGeometry();
const rainPositions = new Float32Array(rainCount * 3);

for (let i = 0; i < rainCount; i++) {
  rainPositions[i * 3] = (Math.random() - 0.5) * 100;
  rainPositions[i * 3 + 1] = Math.random() * 45;
  rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 100;
}

rainGeo.setAttribute(
  "position",
  new THREE.BufferAttribute(rainPositions, 3)
);

const rain = new THREE.Points(
  rainGeo,
  new THREE.PointsMaterial({
    color: 0xb9d7e8,
    size: 0.12,
    transparent: true,
    opacity: 0.65
  })
);

rain.visible = false;
scene.add(rain);

let rainy = false;
let night = false;

// MOBILE CONTROLS
const joy = $("joystick");
const stick = $("stick");

let joyPointer = null;
let joyCenter = { x: 0, y: 0 };

function resetJoy() {
  moveX = 0;
  moveY = 0;
  stick.style.transform = "translate(0px,0px)";
  joyPointer = null;
}

joy.addEventListener("pointerdown", e => {
  joyPointer = e.pointerId;
  joy.setPointerCapture(e.pointerId);

  const r = joy.getBoundingClientRect();

  joyCenter = {
    x: r.left + r.width / 2,
    y: r.top + r.height / 2
  };

  updateJoy(e);
});

joy.addEventListener("pointermove", e => {
  if (e.pointerId === joyPointer) updateJoy(e);
});

joy.addEventListener("pointerup", e => {
  if (e.pointerId === joyPointer) resetJoy();
});

joy.addEventListener("pointercancel", resetJoy);

function updateJoy(e) {
  const dx = e.clientX - joyCenter.x;
  const dy = e.clientY - joyCenter.y;

  const max = 39;
  const len = Math.hypot(dx, dy);
  const scale = len > max ? max / len : 1;

  const x = dx * scale;
  const y = dy * scale;

  stick.style.transform = `translate(${x}px, ${y}px)`;

  moveX = x / max;
  moveY = -y / max;
}

// CAMERA LOOK CONTROL
let lookPointer = null;
let lastLook = { x: 0, y: 0 };

const lookPad = $("lookPad");

lookPad.addEventListener("pointerdown", e => {
  lookPointer = e.pointerId;
  lastLook = { x: e.clientX, y: e.clientY };
  lookPad.setPointerCapture(e.pointerId);
});

lookPad.addEventListener("pointermove", e => {
  if (e.pointerId !== lookPointer) return;

  const dx = e.clientX - lastLook.x;
  playerYaw -= dx * 0.0042;

  lastLook = { x: e.clientX, y: e.clientY };
});

lookPad.addEventListener("pointerup", () => lookPointer = null);
lookPad.addEventListener("pointercancel", () => lookPointer = null);

// KEYBOARD
const keys = {};

addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === "e") interact();
});

addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

// BUTTONS
$("sprintBtn").addEventListener("pointerdown", () => {
  isSprinting = true;
});

["pointerup", "pointercancel", "pointerleave"].forEach(ev => {
  $("sprintBtn").addEventListener(ev, () => {
    isSprinting = false;
  });
});

$("interactBtn").addEventListener("click", interact);

$("cameraBtn").addEventListener("click", () => {
  cameraMode = (cameraMode + 1) % 3;

  toast(
    cameraMode === 0 ? "THIRD PERSON" :
    cameraMode === 1 ? "CLOSE CAMERA" :
    "WIDE CAMERA"
  );
});

$("dayBtn").addEventListener("click", () => {
  night = !night;
  updateLighting();
  toast(night ? "NIGHT MODE" : "DAY MODE");
});

$("weatherBtn").addEventListener("click", () => {
  rainy = !rainy;
  rain.visible = rainy;

  $("weatherLabel").textContent = rainy ? "RAIN" : "CLEAR";

  toast(rainy ? "RAIN STARTED" : "WEATHER CLEAR");
});

$("mapBtn").addEventListener("click", () => {
  $("mapPanel").style.display = "block";
});

$("closeMap").addEventListener("click", () => {
  $("mapPanel").style.display = "none";
});

// NOTIFICATIONS
function toast(message) {
  const t = $("toast");

  t.textContent = message;
  t.style.opacity = 1;

  clearTimeout(toast.timer);

  toast.timer = setTimeout(() => {
    t.style.opacity = 0;
  }, 1900);
}

// DAY AND NIGHT
function updateLighting() {
  if (night) {
    scene.background.set(0x101b35);
    scene.fog.color.set(0x101b35);

    sun.intensity = 0.22;
    hemi.intensity = 0.42;
    sun.color.set(0x7898d9);
  } else {
    scene.background.set(0x9bc4d1);
    scene.fog.color.set(0x9bc4d1);

    sun.intensity = rainy ? 1.0 : 2.1;
    hemi.intensity = rainy ? 0.8 : 1.35;
    sun.color.set(0xffe2ae);
  }

  $("clock").textContent = night ? "09:45 PM" : "08:30 AM";
}

// TRACTOR INTERACTION
function interact() {
  if (inTractor) {
    inTractor = false;
    player.visible = true;

    player.position.set(
      tractor.position.x + 2.8,
      groundAt(tractor.position.x + 2.8, tractor.position.z) + 0.04,
      tractor.position.z
    );

    toast("YOU LEFT THE TRACTOR");

    $("statusText").textContent = "ON FOOT";
    $("interactBtn").textContent = "ENTER";

    return;
  }

  const d = player.position.distanceTo(tractor.position);

  if (d < 7) {
    inTractor = true;
    player.visible = false;

    toast("TRACTOR MODE — DRIVE!");

    $("statusText").textContent = "TRACTOR";
    $("interactBtn").textContent = "EXIT";
  } else {
    toast("GO NEAR THE TRACTOR TO ENTER");
  }
}

// GAME LOOP
const clock = new THREE.Clock();

const cameraTarget = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();

let currentSpeed = 0;

function updatePlayer(dt) {
  const kx =
    (keys.d || keys.arrowright ? 1 : 0) -
    (keys.a || keys.arrowleft ? 1 : 0);

  const ky =
    (keys.w || keys.arrowup ? 1 : 0) -
    (keys.s || keys.arrowdown ? 1 : 0);

  let ix = THREE.MathUtils.clamp(moveX + kx, -1, 1);
  let iy = THREE.MathUtils.clamp(moveY + ky, -1, 1);

  const inputLen = Math.hypot(ix, iy);

  if (inputLen > 1) {
    ix /= inputLen;
    iy /= inputLen;
  }

  const running = isSprinting || keys.shift;
  const speed = running ? 10.5 : 6.2;

  currentSpeed = inputLen * speed;

  if (inTractor) {
    tractor.rotation.y = playerYaw;

    const dir = new THREE.Vector3(
      Math.sin(playerYaw), 0, Math.cos(playerYaw)
    );

    tractor.position.addScaledVector(dir, iy * speed * 1.22 * dt);

    tractor.position.x += Math.cos(playerYaw) * ix * speed * 0.7 * dt;

    tractor.position.x = THREE.MathUtils.clamp(
      tractor.position.x, -235, 235
    );

    tractor.position.z = THREE.MathUtils.clamp(
      tractor.position.z, -235, 235
    );

    tractor.position.y = groundAt(
      tractor.position.x, tractor.position.z
    );

  } else if (inputLen > 0.04) {
    const angle = playerYaw;

    const dx =
      Math.sin(angle) * iy +
      Math.cos(angle) * ix;

    const dz =
      Math.cos(angle) * iy -
      Math.sin(angle) * ix;

    const mag = Math.hypot(dx, dz) || 1;

    const nx = dx / mag;
    const nz = dz / mag;

    player.position.x += nx * speed * dt;
    player.position.z += nz * speed * dt;

    playerYaw = Math.atan2(nx, nz);
    player.rotation.y = playerYaw;

    player.position.x = THREE.MathUtils.clamp(
      player.position.x, -245, 245
    );

    player.position.z = THREE.MathUtils.clamp(
      player.position.z, -245, 245
    );

    walkPhase += dt * (running ? 13 : 8);

    legs[0].rotation.x = Math.sin(walkPhase) * 0.55;
    legs[1].rotation.x = -Math.sin(walkPhase) * 0.55;

    arms[0].rotation.x = -Math.sin(walkPhase) * 0.38;
    arms[1].rotation.x = Math.sin(walkPhase) * 0.38;

  } else {
    legs.forEach(l => {
      l.rotation.x = THREE.MathUtils.damp(l.rotation.x, 0, 10, dt);
    });

    arms.forEach(a => {
      a.rotation.x = THREE.MathUtils.damp(a.rotation.x, 0, 10, dt);
    });
  }

  if (!inTractor) {
    const targetY = groundAt(
      player.position.x, player.position.z
    ) + 0.05;

    player.position.y = THREE.MathUtils.damp(
      player.position.y, targetY, 14, dt
    );
  }

  $("speedText").textContent =
    Math.round(currentSpeed * (inTractor ? 3.6 : 1.8)) + " KM/H";
}

// CAMERA
function updateCamera(dt) {
  const focus = inTractor ? tractor : player;
  const yaw = playerYaw;

  const distance =
    cameraMode === 1 ? 5.5 :
    cameraMode === 2 ? 13 : 8.5;

  const height =
    cameraMode === 1 ? 3.1 :
    cameraMode === 2 ? 7.5 : 5.2;

  desiredCamera.set(
    focus.position.x - Math.sin(yaw) * distance,
    focus.position.y + height,
    focus.position.z - Math.cos(yaw) * distance
  );

  camera.position.lerp(
    desiredCamera,
    1 - Math.exp(-5 * dt)
  );

  cameraTarget.set(
    focus.position.x,
    focus.position.y + 1.7,
    focus.position.z
  );

  camera.lookAt(cameraTarget);
}

// RAIN UPDATE
function updateRain(dt) {
  if (!rainy) return;

  const a = rain.geometry.attributes.position;

  for (let i = 0; i < rainCount; i++) {
    a.array[i * 3 + 1] -= 28 * dt;

    if (a.array[i * 3 + 1] < 0) {
      a.array[i * 3] =
        player.position.x + (Math.random() - 0.5) * 80;

      a.array[i * 3 + 1] = 35 + Math.random() * 15;

      a.array[i * 3 + 2] =
        player.position.z + (Math.random() - 0.5) * 80;
    }
  }

  a.needsUpdate = true;
}

// ANIMATION
function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  updatePlayer(dt);
  updateCamera(dt);
  updateRain(dt);

  clouds.forEach(c => {
    c.position.x += dt * 0.65;

    if (c.position.x > 170) {
      c.position.x = -170;
    }
  });

  renderer.render(scene, camera);
}

// RESIZE
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
});

// START GAME
$("game").style.display = "block";

clearInterval(loadTimer);
loadingBar.style.width = "100%";

setTimeout(() => {
  $("loading").style.display = "none";
  toast("WELCOME TO PIND VERSE");
}, 450);

animate();

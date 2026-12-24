import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const wrap = document.getElementById('canvas-wrap');
const camListEl = document.getElementById('cam-list');
const btnCeiling = document.getElementById('btn-ceiling');
const btnOrbitView = document.getElementById('btn-orbit-view');
const btnExportAll = document.getElementById('btn-export-all');
const statusToast = document.getElementById('status-toast');

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
wrap.appendChild(renderer.domElement);

// --- Scene & Camera ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16181c);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(-14, 18, 17);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.8, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.02;
controls.update();

// --- Lights ---
scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2b2824, 0.95));

const sun = new THREE.DirectionalLight(0xffcf96, 1.7);
sun.position.set(-18, 22, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -14;
sun.shadow.camera.right = 14;
sun.shadow.camera.top = 14;
sun.shadow.camera.bottom = -14;
scene.add(sun);

const fillLight = new THREE.DirectionalLight(0xaac4e8, 0.45);
fillLight.position.set(16, 12, -12);
scene.add(fillLight);

// --- Materials ---
const matWall       = new THREE.MeshStandardMaterial({ color: 0xebe6dd, roughness: 0.78 });
const matWallDark   = new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.72 });
const matTravertine = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.52 });
const matOak        = new THREE.MeshStandardMaterial({ color: 0xb79066, roughness: 0.62 });
const matDeck       = new THREE.MeshStandardMaterial({ color: 0x8f6b47, roughness: 0.78 });
const matTileBath   = new THREE.MeshStandardMaterial({ color: 0xded9cf, roughness: 0.35 });
const matDarkMarble = new THREE.MeshStandardMaterial({ color: 0x2a2928, roughness: 0.25, metalness: 0.1 });
const matSofa       = new THREE.MeshStandardMaterial({ color: 0xe4ddd0, roughness: 0.88 });
const matWoodFurn   = new THREE.MeshStandardMaterial({ color: 0x6b4c32, roughness: 0.58 });
const matBedLinen   = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.9 });
const matPorcelain  = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18 });
const matPlant      = new THREE.MeshStandardMaterial({ color: 0x355e34, roughness: 0.85 });
const matGlass      = new THREE.MeshPhysicalMaterial({
  color: 0xaad4ec, transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.05
});

const H = 3.0; // Hauteur sous plafond (3m)
const W = 0.2; // Épaisseur murs

function addBox(w, h, d, x, y, z, mat, parent = scene) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addWall(x1, z1, x2, z2, height = H, mat = matWall) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, height, W), mat);
  mesh.position.set((x1 + x2) / 2, height / 2, (z1 + z2) / 2);
  mesh.rotation.y = -Math.atan2(dz, dx);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function addGlass(x1, z1, x2, z2, height = H - 0.15) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, height, 0.08), matGlass);
  mesh.position.set((x1 + x2) / 2, height / 2, (z1 + z2) / 2);
  mesh.rotation.y = -Math.atan2(dz, dx);
  scene.add(mesh);
}

// ============================================================
// 1. SOLS (fidèles au plan 205 m²)
// ============================================================
// Grand Balcon (gauche + haut)
addBox(3.4, 0.18, 12.2, -7.5, -0.09, -0.1, matDeck);
addBox(7.0, 0.18, 2.4, -2.3, -0.09, -5.0, matDeck);
// Grand Salon / Séjour / Cuisine / Hall
addBox(6.8, 0.18, 9.4, -2.4, -0.09, 0.9, matTravertine);
// Balcon Secondaire (haut Suite Parentale)
addBox(4.0, 0.18, 1.6, 3.0, -0.09, -6.0, matDeck);
// Suite Parentale + Dressing
addBox(4.0, 0.18, 6.4, 3.0, -0.09, -2.0, matOak);
// SDB Master
addBox(6.2, 0.18, 3.8, 8.1, -0.09, -3.3, matTileBath);
// Couloir / Dégagement
addBox(4.0, 0.18, 6.0, 3.0, -0.09, 4.2, matTravertine);
// Chambre 2 (agrandie : 6.2m × 3.2m)
addBox(6.2, 0.18, 3.2, 8.1, -0.09, 0.2, matOak);
// SDB 2
addBox(6.2, 0.18, 1.6, 8.1, -0.09, 2.6, matTileBath);
// Chambre 3 (agrandie : 6.2m × 3.8m)
addBox(6.2, 0.18, 3.8, 8.1, -0.09, 5.3, matOak);

// ============================================================
// 2. MURS & BAIES VITRÉES
// ============================================================
// Garde-corps vitrés des balcons (hauteur 1.1m)
addGlass(-9.2, -6.2, -9.2, 6.0, 1.1);
addGlass(-9.2, -6.2, 1.0, -6.2, 1.1);
addGlass(-9.2, 6.0, -5.8, 6.0, 1.1);
addGlass(1.0, -6.8, 5.0, -6.8, 1.1);

// Salon / Cuisine (baies vitrées côté océan gauche + haut)
addGlass(-5.8, -3.8, -5.8, 5.6);
addGlass(-5.8, -3.8, -2.2, -3.8);
addWall(-2.2, -3.8, 1.0, -3.8); // Mur fond cuisine
addWall(-5.8, 5.6, -0.6, 5.6);  // Mur bas salon (TV)
addWall(1.0, -3.8, 1.0, 1.1);   // Séparation Cuisine / Master-Dressing
addWall(1.0, 2.5, 1.0, 6.4);    // Séparation Hall / Buanderie

// Suite Parentale + Balcon Secondaire
addGlass(1.0, -5.2, 5.0, -5.2);
addWall(1.0, -5.2, 1.0, -3.8);
addWall(5.0, -5.2, 5.0, -3.4); // Porte vers SDB Master entre -3.4 et -2.4
addWall(5.0, -2.4, 5.0, -0.8);
addWall(1.0, -0.8, 3.8, -0.8); // Séparation Master / Dressing
addWall(1.0, 1.2, 3.8, 1.2);   // Bas Dressing

// SDB Master
addWall(5.0, -5.2, 11.2, -5.2);
addWall(11.2, -5.2, 11.2, -1.4);
addWall(5.0, -1.4, 11.2, -1.4);

// Chambre 2 + SDB 2 + Chambre 3 (murs extérieurs droite agrandis + cloisons)
addWall(11.2, -1.4, 11.2, 7.2);
addWall(5.0, -1.4, 5.0, 0.4);   // Porte Chambre 2
addWall(5.0, 1.3, 5.0, 3.4);
addWall(5.0, 1.8, 11.2, 1.8);   // Séparation Ch2 / SDB 2
addWall(5.0, 3.4, 11.2, 3.4);   // Séparation SDB 2 / Ch3
addWall(5.0, 4.3, 5.0, 7.2);    // Porte Chambre 3
addWall(1.0, 7.2, 11.2, 7.2);   // Mur bas complet

// WC Visiteurs & Buanderie
addWall(2.8, 2.6, 4.2, 2.6);
addWall(2.8, 2.6, 2.8, 4.4);
addWall(4.2, 2.6, 4.2, 4.4);
addWall(1.0, 4.4, 5.0, 4.4);

// ============================================================
// 3. MOBILIER DÉTAILLÉ (fidèle au plan 205 m²)
// ============================================================
const matChrome   = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.2, metalness: 0.85 });
const matBrass    = new THREE.MeshStandardMaterial({ color: 0xd4af7a, roughness: 0.25, metalness: 0.8 });
const matCushion  = new THREE.MeshStandardMaterial({ color: 0xd6cbb9, roughness: 0.92 });
const matMirror   = new THREE.MeshStandardMaterial({ color: 0xdce8f0, roughness: 0.05, metalness: 0.92 });
const matAppliance= new THREE.MeshStandardMaterial({ color: 0xe2e4e6, roughness: 0.28, metalness: 0.35 });
const matGlassDoor= new THREE.MeshPhysicalMaterial({ color: 0x1a1d20, roughness: 0.15, metalness: 0.3 });

// --- Helpers mobilier détaillé ---
function addArmchair(x, z, rotY = 0, fabricMat = matWoodFurn) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Pieds
  [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]].forEach(([lx, lz]) => {
    addBox(0.06, 0.22, 0.06, lx, 0.11, lz, matWallDark, g);
  });
  // Assise + coussin
  addBox(0.76, 0.18, 0.74, 0, 0.30, 0, fabricMat, g);
  addBox(0.64, 0.12, 0.64, 0, 0.44, 0.02, matCushion, g);
  // Dossier incliné + accoudoirs
  addBox(0.76, 0.50, 0.14, 0, 0.62, -0.32, fabricMat, g);
  addBox(0.11, 0.34, 0.72, -0.35, 0.52, 0, fabricMat, g);
  addBox(0.11, 0.34, 0.72,  0.35, 0.52, 0, fabricMat, g);
  scene.add(g);
}

function addChair(x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(([lx, lz]) => {
    addBox(0.04, 0.44, 0.04, lx, 0.22, lz, matWoodFurn, g);
  });
  addBox(0.44, 0.07, 0.44, 0, 0.46, 0, matSofa, g);
  addBox(0.44, 0.42, 0.06, 0, 0.69, -0.19, matSofa, g);
  scene.add(g);
}

function addBarStool(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.66, 10), matBrass);
  leg.position.y = 0.33;
  g.add(leg);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 14), matBrass);
  base.position.y = 0.02;
  g.add(base);
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.19, 0.09, 16), matSofa);
  seat.position.y = 0.68;
  g.add(seat);
  addBox(0.36, 0.22, 0.06, 0, 0.82, -0.16, matSofa, g);
  scene.add(g);
}

function addToilet(x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Réservoir arrière
  addBox(0.40, 0.46, 0.18, 0, 0.56, -0.22, matPorcelain, g);
  // Pied + cuvette
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.36, 14), matPorcelain);
  base.position.set(0, 0.18, 0.02);
  g.add(base);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.12, 16), matPorcelain);
  bowl.scale.set(0.92, 1, 1.25);
  bowl.position.set(0, 0.39, 0.05);
  g.add(bowl);
  // Bouton chasse chrome
  addBox(0.08, 0.02, 0.04, 0, 0.80, -0.22, matChrome, g);
  scene.add(g);
}

function addVanity(x, z, width = 1.2, rotY = 0, doubleSink = false) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Meuble bois + plan marbre
  addBox(width, 0.68, 0.52, 0, 0.48, 0, matWoodFurn, g);
  addBox(width + 0.04, 0.05, 0.55, 0, 0.84, 0, matPorcelain, g);
  // Vasque(s) + robinet(s)
  const offsets = doubleSink ? [-width * 0.26, width * 0.26] : [0];
  offsets.forEach((ox) => {
    addBox(0.44, 0.11, 0.34, ox, 0.91, 0.02, matPorcelain, g);
    addBox(0.03, 0.16, 0.03, ox, 0.94, -0.17, matChrome, g);
    addBox(0.03, 0.03, 0.12, ox, 1.01, -0.12, matChrome, g);
  });
  // Miroir mural
  addBox(width - 0.1, 0.85, 0.03, 0, 1.55, -0.24, matMirror, g);
  scene.add(g);
}

function addShower(x, z, w = 1.1, d = 1.1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  // Receveur
  addBox(w, 0.06, d, 0, 0.03, 0, matPorcelain, g);
  // Paroi vitrée
  addBox(0.04, 2.1, d, -w / 2, 1.05, 0, matGlass, g);
  // Colonne de douche + pommeau
  addBox(0.04, 1.9, 0.04, 0, 1.05, -d / 2 + 0.06, matChrome, g);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 14), matChrome);
  head.position.set(0, 2.02, -d / 2 + 0.24);
  g.add(head);
  scene.add(g);
}

function addBed(x, z, w = 1.9, d = 2.05, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Sommier + matelas
  addBox(w, 0.28, d, 0, 0.14, 0, matWoodFurn, g);
  addBox(w - 0.06, 0.26, d - 0.06, 0, 0.41, 0, matBedLinen, g);
  // Plaid au pied du lit
  addBox(w - 0.04, 0.04, 0.65, 0, 0.55, d * 0.28, matCushion, g);
  // Tête de lit capitonnée
  addBox(w + 0.2, 1.25, 0.14, 0, 0.62, -d / 2 - 0.05, matWoodFurn, g);
  // 2 oreillers
  addBox(0.65, 0.14, 0.42, -w * 0.24, 0.60, -d * 0.34, matPorcelain, g);
  addBox(0.65, 0.14, 0.42,  w * 0.24, 0.60, -d * 0.34, matPorcelain, g);
  // 2 tables de chevet + lampes
  [-w / 2 - 0.34, w / 2 + 0.34].forEach((nx) => {
    addBox(0.46, 0.44, 0.42, nx, 0.22, -d * 0.35, matWoodFurn, g);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.24, 12), matBrass);
    lamp.position.set(nx, 0.56, -d * 0.35);
    g.add(lamp);
  });
  scene.add(g);
}

function addWardrobe(x, z, w, d, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Caisson + étagères intérieures + barre penderie
  addBox(w, 2.45, 0.05, 0, 1.225, -d / 2, matWoodFurn, g);
  addBox(0.05, 2.45, d, -w / 2, 1.225, 0, matWoodFurn, g);
  addBox(0.05, 2.45, d,  w / 2, 1.225, 0, matWoodFurn, g);
  [0.45, 0.85, 1.95, 2.42].forEach((sy) => {
    addBox(w, 0.04, d, 0, sy, 0, matWoodFurn, g);
  });
  // Tringle penderie laiton
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, w - 0.12, 8), matBrass);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 1.78, 0);
  g.add(rod);
  scene.add(g);
}

function addWasherDryer(x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  addBox(0.62, 0.85, 0.60, 0, 0.425, 0, matAppliance, g);
  // Hublot rond
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.04, 20), matGlassDoor);
  drum.rotation.x = Math.PI / 2;
  drum.position.set(0, 0.46, 0.30);
  g.add(drum);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.025, 8, 20), matChrome);
  ring.position.set(0, 0.46, 0.31);
  g.add(ring);
  scene.add(g);
}

// --- GRAND SALON : Canapé en L détaillé + coussins + table basse + 2 fauteuils + meuble TV ---
// Base canapé en L
addBox(3.5, 0.36, 0.96, -3.45, 0.18, 2.15, matSofa);
addBox(3.5, 0.44, 0.18, -3.45, 0.56, 1.76, matSofa); // Dossier haut
addBox(0.96, 0.36, 2.35, -4.72, 0.18, 3.45, matSofa);
addBox(0.18, 0.44, 2.35, -5.11, 0.56, 3.45, matSofa); // Dossier gauche
// Coussins d'assise & déco
[-4.4, -3.45, -2.5].forEach((cx) => addBox(0.88, 0.12, 0.72, cx, 0.42, 2.22, matCushion));
[2.9, 3.85].forEach((cz) => addBox(0.72, 0.12, 0.88, -4.65, 0.42, cz, matCushion));
// Table basse + tapis
addBox(3.8, 0.02, 3.2, -3.3, 0.01, 3.4, matCushion);
addBox(1.25, 0.34, 1.15, -3.2, 0.17, 3.55, matWoodFurn);
// 2 Fauteuils lounge détaillés face au canapé
addArmchair(-1.55, 3.35, -Math.PI / 2, matWoodFurn);
addArmchair(-1.55, 4.35, -Math.PI / 2.2, matWoodFurn);
// Meuble TV + écran TV mural
addBox(2.5, 0.46, 0.45, -3.4, 0.23, 5.22, matWallDark);
addBox(1.65, 0.92, 0.05, -3.4, 1.18, 5.42, matGlassDoor);

// --- SALLE À MANGER : Table + 8 chaises ---
addBox(1.15, 0.06, 2.75, -3.8, 0.75, -1.4, matWoodFurn);
addBox(0.12, 0.72, 0.12, -4.2, 0.36, -2.5, matWallDark);
addBox(0.12, 0.72, 0.12, -3.4, 0.36, -2.5, matWallDark);
addBox(0.12, 0.72, 0.12, -4.2, 0.36, -0.3, matWallDark);
addBox(0.12, 0.72, 0.12, -3.4, 0.36, -0.3, matWallDark);
[-2.25, -1.4, -0.55].forEach((cz) => {
  addChair(-4.65, cz,  Math.PI / 2);
  addChair(-2.95, cz, -Math.PI / 2);
});
addChair(-3.8, -3.05, 0);
addChair(-3.8,  0.25, Math.PI);

// --- CUISINE OUVERTE : Comptoir en L + Îlot + 4 tabourets + Frigo + Évier ---
addBox(3.0, 0.92, 0.70, -0.5, 0.46, -3.35, matDarkMarble);
addBox(0.70, 0.92, 4.4, 0.55, 0.46, -1.4, matDarkMarble);
addBox(1.15, 0.92, 2.55, -1.0, 0.46, -1.2, matDarkMarble);
// Plaques de cuisson + Évier + Robinet
addBox(0.55, 0.03, 0.75, 0.52, 0.94, -1.4, matGlassDoor);
addBox(0.48, 0.04, 0.42, -1.0, 0.93, -1.2, matChrome);
// Frigo double porte
addBox(0.72, 2.15, 0.95, 0.55, 1.075, 0.35, matAppliance);
// 4 Tabourets de bar devant l'îlot
[-2.1, -1.5, -0.9, -0.3].forEach((sz) => addBarStool(-1.82, sz));

// --- GRAND BALCON : Table 6 places + Salon extérieur + Transats + Plantes ---
addBox(1.05, 0.06, 2.4, -7.5, 0.74, -1.0, matWoodFurn);
[-1.75, -1.0, -0.25].forEach((cz) => {
  addChair(-8.25, cz,  Math.PI / 2);
  addChair(-6.75, cz, -Math.PI / 2);
});
// Coin salon terrasse nord
addBox(2.0, 0.42, 0.82, -3.0, 0.21, -5.0, matSofa);
addBox(2.0, 0.38, 0.14, -3.0, 0.52, -5.36, matSofa);
addArmchair(-4.45, -5.0,  Math.PI / 2, matSofa);
addArmchair(-1.65, -5.0, -Math.PI / 2, matSofa);
// 2 Transats inclinés
[-0.6, 0.25].forEach((tx) => {
  addBox(0.72, 0.28, 1.85, tx, 0.14, -5.0, matSofa);
  addBox(0.72, 0.36, 0.12, tx, 0.42, -5.8, matSofa);
});
// Coin détente terrasse sud-ouest
addArmchair(-7.8, 3.8,  0.4, matSofa);
addArmchair(-6.8, 4.4, -0.6, matSofa);
[[-8.6, -5.6], [-8.6, 5.3], [-5.3, -3.2], [0.5, -5.5], [1.6, -6.1]].forEach(([px, pz]) => {
  addBox(0.55, 0.45, 0.55, px, 0.225, pz, matWallDark);
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 10), matPlant);
  p.position.set(px, 0.72, pz);
  scene.add(p);
});

// --- SUITE PARENTALE + DRESSING + BALCON SECONDAIRE ---
addBed(2.15, -3.2, 2.0, 2.1, Math.PI / 2);
addArmchair(4.35, -4.35, -2.4, matSofa);
addArmchair(4.35, -6.0, -2.2, matSofa); // Fauteuil balcon secondaire
// Dressing détaillé en U (étagères + penderies)
addWardrobe(2.4, -0.45, 2.5, 0.52, 0);
addWardrobe(2.4,  0.85, 2.5, 0.52, Math.PI);
addWardrobe(1.32, 0.20, 1.1, 0.52, Math.PI / 2);

// --- SDB MASTER : Baignoire îlot + Double vasque + Douche vitrée + WC ---
// Baignoire îlot ovale
const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.40, 0.58, 22), matPorcelain);
tub.scale.set(1, 1, 1.9);
tub.position.set(8.25, 0.29, -2.55);
scene.add(tub);
addVanity(6.55, -1.72, 1.75, Math.PI, true);
addShower(8.3, -4.55, 1.15, 1.15);
addToilet(5.55, -4.65, 0);

// --- WC VISITEURS (près du hall/couloir) ---
addToilet(3.55, 3.05, 0);
addVanity(3.55, 4.10, 0.65, Math.PI, false);

// --- BUANDERIE / CELLIER (lave-linge + sèche-linge + plan + étagères) ---
addWasherDryer(1.55, 5.95, Math.PI);
addWasherDryer(2.25, 5.95, Math.PI);
addBox(1.45, 0.05, 0.64, 1.9, 0.88, 5.95, matWoodFurn); // Plan de travail
addBox(1.45, 0.04, 0.35, 1.9, 1.55, 6.10, matWoodFurn); // Étagère murale 1
addBox(1.45, 0.04, 0.35, 1.9, 1.95, 6.10, matWoodFurn); // Étagère murale 2
addVanity(3.15, 5.95, 0.60, Math.PI, false);             // Évier buanderie

// --- SDB 3 (à côté de la buanderie) ---
addToilet(4.10, 4.85, 0);
addVanity(4.10, 6.05, 0.72, Math.PI, false);
addShower(4.45, 5.45, 0.85, 0.85);

// --- CHAMBRE 2 + SDB 2 ---
addBed(8.6, -0.1, 1.85, 2.05, 0);
addWardrobe(5.38, 0.2, 2.5, 0.55, Math.PI / 2);
addArmchair(10.2, 1.0, -2.4, matSofa);
// SDB 2
addVanity(7.2, 3.08, 1.25, Math.PI, false);
addToilet(8.6, 3.02, Math.PI);
addShower(10.3, 2.60, 1.2, 1.3);

// --- CHAMBRE 3 ---
addBed(8.6, 5.8, 1.85, 2.05, Math.PI);
addWardrobe(5.38, 5.3, 2.6, 0.55, Math.PI / 2);
addArmchair(10.2, 4.2, -0.8, matSofa);

// ============================================================
// 4. PLAFOND (désactivé en vue maquette, activé pour exports 360°)
// ============================================================
const ceilingGroup = new THREE.Group();
addBox(17.4, 0.15, 13.0, 2.7, H + 0.075, 0.9, matWall, ceilingGroup);
ceilingGroup.visible = false;
scene.add(ceilingGroup);

// ============================================================
// 5. LES 8 POINTS CAMÉRA 360° (placés dans les espaces ouverts, avec recul)
// ============================================================
const CAMERAS_360 = [
  { id: '01_grand_salon',       name: '1. Grand Salon / Séjour',   pos: [-2.3, 1.55,  1.1] },
  { id: '02_cuisine_ouverte',   name: '2. Cuisine Ouverte',        pos: [-2.2, 1.55, -1.2] },
  { id: '03_balcon_principal',  name: '3. Balcon Principal',       pos: [-6.2, 1.55, -4.8] },
  { id: '04_suite_parentale',   name: '4. Suite Parentale',        pos: [ 3.9, 1.55, -2.2] },
  { id: '05_balcon_secondaire', name: '5. Balcon Secondaire',      pos: [ 2.8, 1.55, -5.9] },
  { id: '06_sdb_master',        name: '6. SDB Master',             pos: [ 6.6, 1.55, -3.2] },
  { id: '07_chambre_2',         name: '7. Chambre 2',              pos: [ 6.6, 1.55,  1.0] },
  { id: '08_chambre_3',         name: '8. Chambre 3',              pos: [ 6.6, 1.55,  4.2] },
];

const markersGroup = new THREE.Group();
scene.add(markersGroup);

const markerMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
CAMERAS_360.forEach((cam, idx) => {
  // Sphère marqueur 3D
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), markerMat);
  sphere.position.set(...cam.pos);
  markersGroup.add(sphere);

  // Bouton dans le panneau gauche
  const btn = document.createElement('button');
  btn.className = 'cam-btn';
  btn.innerHTML = `<span>${cam.name}</span><span class="cam-badge">360°</span>`;
  btn.addEventListener('click', () => focusCameraPoint(idx));
  camListEl.appendChild(btn);
});

function showToast(msg, duration = 2600) {
  statusToast.textContent = msg;
  statusToast.style.display = 'block';
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { statusToast.style.display = 'none'; }, duration);
}

function focusCameraPoint(idx) {
  const cam = CAMERAS_360[idx];
  document.querySelectorAll('.cam-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
  camera.fov = 90;
  camera.updateProjectionMatrix();
  camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
  controls.target.set(cam.pos[0] + 0.5, cam.pos[1], cam.pos[2] - 0.5);
  controls.update();
  showToast(`Caméra 360° (grand-angle 90°) : ${cam.name}`);
}

btnOrbitView.addEventListener('click', () => {
  document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
  camera.fov = 45;
  camera.updateProjectionMatrix();
  camera.position.set(-14, 18, 17);
  controls.target.set(0, 0.8, 0);
  controls.update();
});

btnCeiling.addEventListener('click', () => {
  ceilingGroup.visible = !ceilingGroup.visible;
  btnCeiling.textContent = `Plafond : ${ceilingGroup.visible ? 'ON' : 'OFF'}`;
});

// ============================================================
// 6. EXPORTATEUR 360° ÉQUIRECTANGULAIRE (2:1) POUR NANO BANANA
// ============================================================
const equiScene = new THREE.Scene();
const equiCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const equiMat = new THREE.ShaderMaterial({
  uniforms: { tCube: { value: null } },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
  `,
  fragmentShader: `
    uniform samplerCube tCube;
    varying vec2 vUv;
    const float PI = 3.14159265359;
    void main() {
      float lon = (vUv.x - 0.5) * 2.0 * PI;
      float lat = (vUv.y - 0.5) * PI;
      vec3 dir = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
      gl_FragColor = textureCube(tCube, dir);
    }
  `,
});
equiScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), equiMat));

function renderEquirectangularDataURL(pos, width = 2048, height = 1024) {
  const cubeRT = new THREE.WebGLCubeRenderTarget(1024, { generateMipmaps: false });
  const cubeCam = new THREE.CubeCamera(0.08, 120, cubeRT);
  cubeCam.position.set(pos[0], pos[1], pos[2]);

  const prevMarkers = markersGroup.visible;
  const prevCeiling = ceilingGroup.visible;
  markersGroup.visible = false;
  ceilingGroup.visible = true;

  cubeCam.update(renderer, scene);

  const equiRT = new THREE.WebGLRenderTarget(width, height);
  equiMat.uniforms.tCube.value = cubeRT.texture;

  renderer.setRenderTarget(equiRT);
  renderer.render(equiScene, equiCam);

  const pixels = new Uint8Array(width * height * 4);
  renderer.readRenderTargetPixels(equiRT, 0, 0, width, height, pixels);
  renderer.setRenderTarget(null);

  markersGroup.visible = prevMarkers;
  ceilingGroup.visible = prevCeiling;
  cubeRT.dispose();
  equiRT.dispose();

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(width, height);
  // Flip vertical (WebGL -> Canvas)
  for (let y = 0; y < height; y++) {
    const srcRow = (height - 1 - y) * width * 4;
    const dstRow = y * width * 4;
    imgData.data.set(pixels.subarray(srcRow, srcRow + width * 4), dstRow);
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.92);
}

btnExportAll.addEventListener('click', async () => {
  showToast('Export des 8 panoramas 360° (2048×1024) en cours...', 5000);
  for (const cam of CAMERAS_360) {
    const dataUrl = renderEquirectangularDataURL(cam.pos, 2048, 1024);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${cam.id}_360.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    await new Promise((r) => setTimeout(r, 280));
  }
  showToast('8 photos 360° (2:1) téléchargées ! Prêtes pour Nano Banana.', 4000);
});

// --- Loop ---
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

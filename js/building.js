import * as THREE from 'three';

/**
 * Construit le modèle 3D architectural de la résidence DIVINITY (Les Mamelles, Dakar)
 * avec 10 étages interactifs (survol + clic) et environnement coucher de soleil.
 */
export function createDivinityScene(scene) {
  const buildingGroup = new THREE.Group();
  scene.add(buildingGroup);

  // --- Matériaux architecturaux ---
  const matWhiteConcrete = new THREE.MeshStandardMaterial({
    color: 0xf2efe9,
    roughness: 0.45,
    metalness: 0.05,
  });

  const matAnthracite = new THREE.MeshStandardMaterial({
    color: 0x3b3a38,
    roughness: 0.65,
    metalness: 0.12,
  });

  const matDarkWood = new THREE.MeshStandardMaterial({
    color: 0x4a3222,
    roughness: 0.6,
    metalness: 0.08,
  });

  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0x1c252c,
    roughness: 0.12,
    metalness: 0.2,
    transmission: 0.35,
    transparent: true,
    opacity: 0.85,
  });

  const matRailing = new THREE.MeshPhysicalMaterial({
    color: 0xdbe6ec,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
  });

  const matWarmInterior = new THREE.MeshStandardMaterial({
    color: 0xffd296,
    emissive: 0xffa94d,
    emissiveIntensity: 0.55,
    roughness: 0.8,
  });

  const matFoliage = new THREE.MeshStandardMaterial({
    color: 0x2d4a2b,
    roughness: 0.85,
  });

  // --- Ciel Golden Hour (Shader) ---
  const skyGeo = new THREE.SphereGeometry(220, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor:    { value: new THREE.Color(0x162238) },
      midColor:    { value: new THREE.Color(0xc86b42) },
      horizonColor:{ value: new THREE.Color(0xf6be78) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.22, max(h, 0.0)));
        col = mix(col, topColor, smoothstep(0.18, 0.65, max(h, 0.0)));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // --- Sol, Route & Océan Atlantique au loin ---
  const groundGeo = new THREE.CircleGeometry(210, 64);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x1a1917,
    roughness: 0.92,
    metalness: 0.05,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Anneau océanique scintillant à l'horizon
  const oceanGeo = new THREE.RingGeometry(48, 210, 64);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x1c2b3a,
    roughness: 0.28,
    metalness: 0.65,
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = 0.04;
  scene.add(ocean);

  // Parvis dallé autour de la résidence
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(22, 0.2, 20),
    new THREE.MeshStandardMaterial({ color: 0x2c2a27, roughness: 0.8 })
  );
  plaza.position.y = 0.1;
  plaza.receiveShadow = true;
  buildingGroup.add(plaza);

  // --- Podium RDC + Enseigne "DIVINITY" ---
  const podiumHeight = 3.2;
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, podiumHeight, 9.6),
    matDarkWood
  );
  podium.position.y = podiumHeight / 2 + 0.2;
  podium.castShadow = true;
  podium.receiveShadow = true;
  buildingGroup.add(podium);

  // Baie vitrée lumineuse du lobby RDC
  const lobbyGlass = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.1, 9.72),
    matWarmInterior
  );
  lobbyGlass.position.set(-0.6, 1.35, 0);
  buildingGroup.add(lobbyGlass);

  // Bandeau béton gris du podium
  const fascia = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.85, 10.2),
    matAnthracite
  );
  fascia.position.y = podiumHeight + 0.45;
  buildingGroup.add(fascia);

  // Enseigne "DIVINITY" sur la façade avant (canvas texture)
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 128;
  const sctx = signCanvas.getContext('2d');
  sctx.fillStyle = '#3b3a38';
  sctx.fillRect(0, 0, 512, 128);
  sctx.fillStyle = '#f8f5ef';
  sctx.font = '600 56px Georgia, serif';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillText('DIVINITY', 256, 66);
  const signTex = new THREE.CanvasTexture(signCanvas);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.8),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  signMesh.position.set(-2.2, podiumHeight + 0.45, 5.13);
  buildingGroup.add(signMesh);

  // Végétation sur la terrasse du podium
  for (let i = -4.5; i <= 4.5; i += 1.5) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), matFoliage);
    bush.position.set(i, podiumHeight + 1.05, 4.7);
    bush.scale.set(1.2, 0.8, 0.9);
    buildingGroup.add(bush);
  }

  // --- Construction des 10 Étages Interactifs ---
  const floorHeight = 2.4;
  const baseY = podiumHeight + 1.1;
  const floorWidth = 11.0;
  const floorDepth = 9.0;

  const floorInteractables = [];
  const floorGroups = {};

  for (let f = 1; f <= 10; f++) {
    const fg = new THREE.Group();
    const y = baseY + (f - 1) * floorHeight;
    fg.position.y = y;
    fg.userData = { floor: f };

    // Noyau vitré intérieur lumineux
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(floorWidth - 1.2, floorHeight - 0.25, floorDepth - 1.2),
      matWarmInterior
    );
    core.position.y = floorHeight / 2;
    fg.add(core);

    // Façade vitrée périphérique
    const glassBox = new THREE.Mesh(
      new THREE.BoxGeometry(floorWidth - 0.8, floorHeight - 0.2, floorDepth - 0.8),
      matGlass
    );
    glassBox.position.y = floorHeight / 2;
    fg.add(glassBox);

    // Dalle balcon blanche signature (en porte-à-faux avant + gauche)
    const isDarkBand = (f === 4 || f === 5 || f === 9);
    const slabMat = isDarkBand ? matAnthracite : matWhiteConcrete;

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(floorWidth + 0.8, 0.32, floorDepth + 0.8),
      slabMat
    );
    slab.position.y = 0.16;
    slab.castShadow = true;
    slab.receiveShadow = true;
    fg.add(slab);

    // Aile droite en pierre gris anthracite (comme sur la photo DIVINITY)
    const rightWing = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, floorHeight, floorDepth + 0.2),
      matAnthracite
    );
    rightWing.position.set(floorWidth / 2 - 1.2, floorHeight / 2, -0.1);
    rightWing.castShadow = true;
    fg.add(rightWing);

    // Fenêtres horizontales sur l'aile droite (tous les côtés)
    const rightWin = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.05, floorDepth + 0.32),
      matWarmInterior
    );
    rightWin.position.set(floorWidth / 2 - 1.2, floorHeight / 2 + 0.1, -0.1);
    fg.add(rightWin);

    // Garde-corps vitrés sur les balcons avant, gauche et arrière
    const frontRail = new THREE.Mesh(
      new THREE.BoxGeometry(floorWidth - 2.6, 0.85, 0.08),
      matRailing
    );
    frontRail.position.set(-1.5, 0.72, floorDepth / 2 + 0.34);
    fg.add(frontRail);

    const backRail = new THREE.Mesh(
      new THREE.BoxGeometry(floorWidth - 2.6, 0.85, 0.08),
      matRailing
    );
    backRail.position.set(-1.5, 0.72, -(floorDepth / 2 + 0.34));
    fg.add(backRail);

    const leftRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.85, floorDepth + 0.68),
      matRailing
    );
    leftRail.position.set(-(floorWidth / 2 + 0.34), 0.72, 0);
    fg.add(leftRail);

    // Touche de végétation sur certains balcons
    if (f % 2 === 0) {
      const plant = new THREE.Mesh(new THREE.SphereGeometry(0.38, 7, 7), matFoliage);
      plant.position.set(1.2, 0.75, floorDepth / 2 + 0.1);
      fg.add(plant);
    }

    // Cadre lumineux doré de surbrillance (invisible par défaut, s'allume au survol)
    const highlightMat = new THREE.MeshBasicMaterial({
      color: 0xf0d7a8,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const highlightBox = new THREE.Mesh(
      new THREE.BoxGeometry(floorWidth + 1.15, floorHeight - 0.08, floorDepth + 1.15),
      highlightMat
    );
    highlightBox.position.y = floorHeight / 2;
    fg.add(highlightBox);

    // Contour wireframe doré au survol
    const edgesGeo = new THREE.EdgesGeometry(
      new THREE.BoxGeometry(floorWidth + 1.18, floorHeight - 0.05, floorDepth + 1.18)
    );
    const edgesMat = new THREE.LineBasicMaterial({
      color: 0xffdfa0,
      transparent: true,
      opacity: 0.0,
    });
    const edgeLines = new THREE.LineSegments(edgesGeo, edgesMat);
    edgeLines.position.y = floorHeight / 2;
    fg.add(edgeLines);

    // Hitbox invisible pour un raycast fiable sur les 4 côtés
    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(floorWidth + 1.2, floorHeight, floorDepth + 1.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = floorHeight / 2;
    hitMesh.userData = { floor: f };
    fg.add(hitMesh);

    floorInteractables.push(hitMesh);
    floorGroups[f] = {
      group: fg,
      highlightMat,
      edgesMat,
      centerY: y + floorHeight / 2,
    };

    buildingGroup.add(fg);
  }

  // --- Couronnement Penthouse (Toit débordant blanc + Pergola bois) ---
  const topY = baseY + 10 * floorHeight;

  // Tour verticale bois sombre en haut-centre (signature de la photo)
  const woodAccent = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 5.2, 1.4),
    matDarkWood
  );
  woodAccent.position.set(1.6, topY - 1.6, floorDepth / 2 + 0.15);
  buildingGroup.add(woodAccent);

  // Casquette blanche débordante du Penthouse
  const roofCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(floorWidth - 1.8, 0.45, floorDepth + 1.4),
    matWhiteConcrete
  );
  roofCanopy.position.set(-1.3, topY + 0.3, 0);
  roofCanopy.castShadow = true;
  buildingGroup.add(roofCanopy);

  // Pergola sombre à droite du toit
  const pergola = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.25, floorDepth),
    matDarkWood
  );
  pergola.position.set(floorWidth / 2 - 1.2, topY + 0.35, 0);
  buildingGroup.add(pergola);

  // --- Quelques arbres stylisés autour de la résidence ---
  const treePositions = [
    [-9.5, -4], [-10, 3.5], [9.2, 4.2], [10.2, -3.5], [-6, -9.5], [6.5, -9.2]
  ];
  const matTrunk = new THREE.MeshStandardMaterial({ color: 0x3a281c, roughness: 0.9 });
  treePositions.forEach(([tx, tz]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.2, 8), matTrunk);
    trunk.position.set(tx, 1.6, tz);
    buildingGroup.add(trunk);

    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 1), matFoliage);
    crown.position.set(tx, 3.8, tz);
    crown.scale.set(1, 1.25, 1);
    buildingGroup.add(crown);
  });

  // --- Éclairage Golden Hour ---
  const hemiLight = new THREE.HemisphereLight(0xffdcb0, 0x2a2420, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffb86c, 2.2);
  sunLight.position.set(-28, 22, 24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x6b8cce, 0.65);
  rimLight.position.set(24, 14, -22);
  scene.add(rimLight);

  return {
    buildingGroup,
    floorInteractables,
    floorGroups,
  };
}

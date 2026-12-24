import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { PROJECT_CONFIG } from '../config.js?v=9';

// --- État ---
let mode = 'intro'; // 'intro' (vue drone) | 'exterior' (façade étages) | 'interior' (360°)
let selectedFloor = 7;
let currentRoomId = 'salon';
let isTransitioning = false;
let viewer = null;
let markersPlugin = null;
const preloadedImages = new Set();

// --- DOM ---
const exteriorView = document.getElementById('exterior-view');
const buildingStage = document.getElementById('building-stage');
const introVideo = document.getElementById('intro-video');
const introTrigger = document.getElementById('intro-trigger');
const btnDrone = document.getElementById('btn-drone');
const scrollCue = document.getElementById('scroll-cue');
const sectionGallery = document.getElementById('section-gallery');
const sectionPlans = document.getElementById('section-plans');
const floorOverlays = document.getElementById('floor-overlays');
const psvContainer = document.getElementById('psv-container');
const transitionVideo = document.getElementById('transition-video');
const loaderEl = document.getElementById('loader');
const transitionOverlay = document.getElementById('transition-overlay');
const floorTooltip = document.getElementById('floor-tooltip');
const floorRail = document.getElementById('floor-rail');
const roomNav = document.getElementById('room-nav');
const btnExit = document.getElementById('btn-exit');
const btnFullscreen = document.getElementById('btn-fullscreen');
const btnCapture = document.getElementById('btn-capture');
const btnSound = document.getElementById('btn-sound');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const bgMusic = document.getElementById('bg-music');
const captureToast = document.getElementById('capture-toast');
const brandLogo = document.getElementById('brand-logo');
const roomBanner = document.getElementById('room-banner');
const bannerKicker = document.getElementById('banner-kicker');
const bannerTitle = document.getElementById('banner-title');
const minimapWidget = document.getElementById('minimap-widget');
const minimapBody = document.getElementById('minimap-body');
const btnToggleMinimap = document.getElementById('btn-toggle-minimap');
const minimapPins = document.getElementById('minimap-pins');
const minimapCone = document.getElementById('minimap-cone');

// ============================================================
// 0. VUE DRONE D'INTRO -> DESCENTE VERS LA FAÇADE AU CLIC
// ============================================================
function startDroneDescent() {
  if (mode !== 'intro' || isTransitioning) return;
  isTransitioning = true;
  introTrigger.classList.add('fade-out');

  introVideo.currentTime = 0;
  introVideo.play().catch(() => finishDroneDescent());
}

function finishDroneDescent() {
  introVideo.classList.add('done');
  floorOverlays.classList.remove('hidden');
  floorRail.classList.remove('hidden');
  btnDrone.classList.remove('hidden');
  scrollCue?.classList.remove('hidden');
  mode = 'exterior';
  isTransitioning = false;
}

function resetToDroneView() {
  if (mode !== 'exterior' || isTransitioning) return;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setHoveredFloor(null);
  floorOverlays.classList.add('hidden');
  floorRail.classList.add('hidden');
  btnDrone.classList.add('hidden');
  scrollCue?.classList.add('hidden');
  introVideo.pause();
  introVideo.currentTime = 0;
  introVideo.classList.remove('done');
  introTrigger.classList.remove('fade-out');
  mode = 'intro';
}

introVideo.addEventListener('click', startDroneDescent);
introTrigger.addEventListener('click', startDroneDescent);
introVideo.addEventListener('ended', finishDroneDescent);
btnDrone.addEventListener('click', resetToDroneView);

// ============================================================
// 1. FAÇADE EXTÉRIEURE : 10 ZONES D'ÉTAGES CALIBRÉES
// ============================================================
const FLOOR_BOUNDS = {
  10: { top: 11.2, height: 8.1, left: 40.3, width: 19.9 },
  9:  { top: 19.5, height: 5.7, left: 40.3, width: 19.9 },
  8:  { top: 25.4, height: 6.0, left: 40.2, width: 20.0 },
  7:  { top: 31.6, height: 6.2, left: 40.2, width: 20.0 },
  6:  { top: 38.0, height: 6.1, left: 40.2, width: 20.0 },
  5:  { top: 44.3, height: 6.1, left: 40.2, width: 20.0 },
  4:  { top: 50.6, height: 6.1, left: 40.2, width: 20.0 },
  3:  { top: 56.9, height: 6.2, left: 40.2, width: 20.0 },
  2:  { top: 63.3, height: 6.2, left: 40.2, width: 20.0 },
  1:  { top: 69.7, height: 6.3, left: 40.2, width: 20.0 },
};

for (let f = PROJECT_CONFIG.totalFloors; f >= 1; f--) {
  const b = FLOOR_BOUNDS[f];

  const zone = document.createElement('div');
  zone.className = 'floor-zone';
  zone.dataset.floor = f;
  zone.style.top = `${b.top}%`;
  zone.style.height = `${b.height}%`;
  zone.style.left = `${b.left}%`;
  zone.style.width = `${b.width}%`;
  zone.innerHTML = `<span class="floor-zone-tag">Étage ${f}</span>`;
  zone.addEventListener('mouseenter', () => setHoveredFloor(f));
  zone.addEventListener('mouseleave', () => setHoveredFloor(null));
  zone.addEventListener('click', () => enterFloor(f, b.top + b.height / 2));
  floorOverlays.appendChild(zone);

  const btn = document.createElement('button');
  btn.className = 'floor-pill';
  btn.textContent = f;
  btn.dataset.floor = f;
  btn.title = `Étage ${f}`;
  btn.addEventListener('mouseenter', () => setHoveredFloor(f));
  btn.addEventListener('mouseleave', () => setHoveredFloor(null));
  btn.addEventListener('click', () => enterFloor(f, b.top + b.height / 2));
  floorRail.appendChild(btn);
}

function setHoveredFloor(floorNum) {
  if (mode !== 'exterior' || isTransitioning) return;
  document.querySelectorAll('.floor-zone').forEach((el) => {
    el.classList.toggle('active', Number(el.dataset.floor) === floorNum);
  });
  document.querySelectorAll('.floor-pill').forEach((el) => {
    el.classList.toggle('active', Number(el.dataset.floor) === floorNum);
  });

  if (!floorNum) {
    floorTooltip.classList.remove('visible');
    return;
  }
  const info = PROJECT_CONFIG.floors[floorNum];
  if (!info) return;

  document.getElementById('tt-floor').textContent = `Étage ${floorNum}`;
  const badge = document.getElementById('tt-badge');
  badge.textContent = info.status;
  badge.className = 'tooltip-badge' + (info.status === 'Réservé' ? ' reserved' : '');
  document.getElementById('tt-title').textContent = info.unit;
  document.getElementById('tt-area').textContent = info.area;
  document.getElementById('tt-rooms').textContent = info.rooms;
  document.getElementById('tt-price').textContent = info.price;
  document.getElementById('tt-view').textContent = info.view;
  floorTooltip.classList.add('visible');
}

// ============================================================
// 2. BARRE DES 8 PIÈCES & MINI-PLAN 2D INTERACTIF
// ============================================================
PROJECT_CONFIG.roomsOrder.forEach((roomId, idx) => {
  const room = PROJECT_CONFIG.rooms[roomId];

  // Bouton barre inférieure
  const tab = document.createElement('button');
  tab.className = 'room-tab';
  tab.dataset.room = roomId;
  tab.textContent = room.name;
  tab.addEventListener('click', () => goToRoom(roomId));
  roomNav.appendChild(tab);

  // Point cliquable sur le mini-plan 2D
  const pin = document.createElement('button');
  pin.className = 'minimap-pin';
  pin.dataset.room = roomId;
  pin.style.left = `${room.mapPos.x}%`;
  pin.style.top = `${room.mapPos.y}%`;
  pin.title = room.fullName;
  pin.innerHTML = `<span>${idx + 1}</span>`;
  pin.addEventListener('click', (e) => {
    e.stopPropagation();
    goToRoom(roomId);
  });
  minimapPins.appendChild(pin);
});

// Repliable sur mobile par défaut
if (window.innerWidth <= 768) {
  minimapWidget.classList.add('collapsed');
  btnToggleMinimap.textContent = '+';
}

btnToggleMinimap.addEventListener('click', () => {
  const collapsed = minimapWidget.classList.toggle('collapsed');
  btnToggleMinimap.textContent = collapsed ? '+' : '−';
});

function updateActiveRoomUI(roomId) {
  document.querySelectorAll('.room-tab').forEach((el) => {
    el.classList.toggle('active', el.dataset.room === roomId);
  });
  document.querySelectorAll('.minimap-pin').forEach((el) => {
    el.classList.toggle('active', el.dataset.room === roomId);
  });

  const room = PROJECT_CONFIG.rooms[roomId];
  if (room) {
    minimapCone.style.left = `${room.mapPos.x}%`;
    minimapCone.style.top = `${room.mapPos.y}%`;
  }
}

function updateVisionCone(yawRad) {
  const room = PROJECT_CONFIG.rooms[currentRoomId];
  if (!room) return;
  const deg = (yawRad * 180) / Math.PI + (room.mapHeadingOffset || 0);
  minimapCone.style.transform = `translate(-50%, -50%) rotate(${deg}deg)`;
}

// ============================================================
// 3. PRÉCHARGEMENT DES PIÈCES ADJACENTES (ZÉRO ÉCRAN NOIR)
// ============================================================
function preloadRoom(roomId) {
  const room = PROJECT_CONFIG.rooms[roomId];
  if (!room || preloadedImages.has(room.panorama)) return;
  preloadedImages.add(room.panorama);
  const img = new Image();
  img.src = room.panorama;
}

function preloadAdjacent(roomId) {
  const room = PROJECT_CONFIG.rooms[roomId];
  if (!room) return;
  room.hotspots.forEach((hs) => preloadRoom(hs.target));
}

// Précharge le Salon dès l'arrivée sur la façade
preloadRoom('salon');

// ============================================================
// 4. MOTEUR PHOTO SPHERE VIEWER v5 + HOTSPOTS + DEBUG YAW/PITCH
// ============================================================
function buildMarkersForRoom(roomId) {
  const room = PROJECT_CONFIG.rooms[roomId];
  if (!room) return [];

  return room.hotspots.map((hs, i) => ({
    id: `hs-${roomId}-${i}`,
    position: { yaw: hs.yaw, pitch: hs.pitch },
    html: `
      <div class="psv-hotspot">
        <span class="psv-hotspot-ring"></span>
        <span class="psv-hotspot-dot"></span>
        <span class="psv-hotspot-tooltip">${hs.label}</span>
      </div>
    `,
    anchor: 'center center',
    data: { target: hs.target, arrivalYaw: hs.arrivalYaw },
  }));
}

function initViewer(initialRoomId) {
  const room = PROJECT_CONFIG.rooms[initialRoomId];

  viewer = new Viewer({
    container: psvContainer,
    panorama: room.panorama,
    defaultYaw: room.defaultYaw,
    defaultPitch: room.defaultPitch,
    defaultZoomLvl: 0, // Grand-angle bien dézoomé (vue spacieuse)
    minFov: 40,
    maxFov: 110,
    fisheye: false,
    moveInertia: 0.88,
    mousewheel: true,
    navbar: false, // UI luxe personnalisée
    rendererParameters: { preserveDrawingBuffer: true },
    plugins: [
      [MarkersPlugin, { markers: buildMarkersForRoom(initialRoomId) }],
    ],
  });

  markersPlugin = viewer.getPlugin(MarkersPlugin);

  // Clic sur un hotspot → transition fluide droit devant vers la pièce cible
  markersPlugin.addEventListener('select-marker', ({ marker }) => {
    if (marker.data?.target) {
      goToRoom(marker.data.target, marker.data.arrivalYaw);
    }
  });

  // Synchronisation en temps réel du cône de vision sur le mini-plan 2D
  viewer.addEventListener('position-updated', ({ position }) => {
    updateVisionCone(position.yaw);
  });

  // Mode debug console : affiche yaw / pitch au clic pour ajustement au millimètre
  viewer.addEventListener('click', ({ data }) => {
    const yawDeg = ((data.yaw * 180) / Math.PI).toFixed(1);
    const pitchDeg = ((data.pitch * 180) / Math.PI).toFixed(1);
    console.log(`[DIVINITY Debug · ${currentRoomId}] yaw: '${yawDeg}deg', pitch: '${pitchDeg}deg'`);
  });

  viewer.addEventListener('ready', () => {
    updateVisionCone(viewer.getPosition().yaw);
    preloadAdjacent(initialRoomId);
  }, { once: true });
}

// ============================================================
// 5. PARCOURS : FAÇADE -> APPARTEMENT 360° -> PIÈCES -> RETOUR
// ============================================================
async function enterFloor(floorNum, centerYPct, initialRoomId = 'salon') {
  if (isTransitioning) return;
  setHoveredFloor(null);
  floorTooltip.classList.remove('visible');
  floorTooltip.classList.add('hidden');
  isTransitioning = true;
  selectedFloor = floorNum;

  // Zoom doux vers l'étage cliqué + fondu enchaîné
  if (centerYPct !== null) {
    buildingStage.style.transformOrigin = `50% ${centerYPct}%`;
    buildingStage.style.transform = 'scale(1.65)';
    await new Promise((r) => setTimeout(r, 260));
  }
  transitionOverlay.classList.add('active');
  await new Promise((r) => setTimeout(r, 420));

  mode = 'interior';
  currentRoomId = initialRoomId;
  document.body.classList.add('interior-open');

  exteriorView.classList.add('hidden');
  sectionGallery?.classList.add('hidden');
  sectionPlans?.classList.add('hidden');
  floorRail.classList.add('hidden');
  btnDrone.classList.add('hidden');
  brandLogo.classList.add('hidden');
  psvContainer.classList.remove('hidden');
  btnExit.classList.remove('hidden');
  btnFullscreen.classList.remove('hidden');
  btnCapture.classList.remove('hidden');
  roomNav.classList.remove('hidden');
  minimapWidget.classList.remove('hidden');

  const startRoom = PROJECT_CONFIG.rooms[initialRoomId] || PROJECT_CONFIG.rooms.salon;
  if (!viewer) {
    initViewer(startRoom.id);
  } else {
    await viewer.setPanorama(startRoom.panorama, {
      position: { yaw: startRoom.defaultYaw, pitch: startRoom.defaultPitch },
      zoom: 0,
      transition: false,
    });
    markersPlugin.setMarkers(buildMarkersForRoom(startRoom.id));
    updateVisionCone(viewer.getPosition().yaw);
  }

  updateActiveRoomUI(startRoom.id);
  preloadAdjacent(startRoom.id);

  buildingStage.style.transform = 'scale(1)';
  await new Promise((r) => setTimeout(r, 120));
  transitionOverlay.classList.remove('active');

  const floorInfo = PROJECT_CONFIG.floors[floorNum];
  showRoomBanner(`ÉTAGE ${floorNum} · ${floorInfo.unit} (${floorInfo.area})`, startRoom.fullName);
  isTransitioning = false;
}

// Clic sur une photo de la Galerie (Section 2) -> ouvre directement cette pièce en 360°
document.querySelectorAll('[data-open-room]').forEach((card) => {
  card.addEventListener('click', () => {
    const roomId = card.dataset.openRoom || 'salon';
    enterFloor(9, null, roomId);
  });
});

async function goToRoom(targetRoomId, arrivalYaw = null) {
  if (isTransitioning || targetRoomId === currentRoomId || !viewer) return;
  isTransitioning = true;

  const room = PROJECT_CONFIG.rooms[targetRoomId];
  if (!room) {
    isTransitioning = false;
    return;
  }

  const targetYaw = arrivalYaw || room.defaultYaw;
  const transitionKey = `${currentRoomId}->${targetRoomId}`;
  const tr = PROJECT_CONFIG.transitions?.[transitionKey];

  markersPlugin.clearMarkers();

  if (tr && tr.video) {
    try {
      // 1. Aligne la caméra 360° sur la Start Frame de la vidéo
      await viewer.animate({
        yaw: tr.startYaw,
        pitch: tr.startPitch,
        zoom: 0,
        speed: 450,
      });

      // 2. Prépare et joue la vidéo Higgsfield en plein écran (avec sécurité anti-blocage)
      transitionVideo.src = tr.video;
      transitionVideo.muted = true;
      transitionVideo.currentTime = 0;

      if (transitionVideo.readyState < 2) {
        await new Promise((resolve) => {
          const done = () => {
            transitionVideo.removeEventListener('loadeddata', done);
            transitionVideo.removeEventListener('canplay', done);
            transitionVideo.removeEventListener('error', done);
            resolve();
          };
          transitionVideo.addEventListener('loadeddata', done);
          transitionVideo.addEventListener('canplay', done);
          transitionVideo.addEventListener('error', done);
          setTimeout(done, 3000);
          transitionVideo.load();
        });
      }

      transitionVideo.classList.add('playing');
      const playPromise = transitionVideo.play();

      // 3. Charge le panorama d'arrivée en arrière-plan pendant que la vidéo tourne
      currentRoomId = targetRoomId;
      updateActiveRoomUI(targetRoomId);
      const panoLoadPromise = viewer.setPanorama(room.panorama, {
        position: { yaw: tr.endYaw, pitch: tr.endPitch },
        zoom: 0,
        transition: false,
      });

      // 4. Attend la fin de la vidéo + chargement du panorama
      await Promise.all([
        panoLoadPromise,
        new Promise((resolve) => {
          const done = () => {
            transitionVideo.removeEventListener('ended', done);
            transitionVideo.removeEventListener('error', done);
            resolve();
          };
          transitionVideo.addEventListener('ended', done);
          transitionVideo.addEventListener('error', done);
          setTimeout(done, 8000);
          playPromise?.catch(done);
        }),
      ]);
    } catch (err) {
      console.warn('Transition vidéo fallback:', err);
      currentRoomId = targetRoomId;
      updateActiveRoomUI(targetRoomId);
      await viewer.setPanorama(room.panorama, {
        position: { yaw: room.defaultYaw, pitch: room.defaultPitch },
        zoom: 0,
        transition: { speed: 650, rotation: true, effect: 'fade' },
      });
    } finally {
      transitionVideo.classList.remove('playing');
    }
  } else {
    currentRoomId = targetRoomId;
    updateActiveRoomUI(targetRoomId);

    // Fallback fluide natif Photo Sphere Viewer : avance droit devant (sans demi-tour)
    await viewer.setPanorama(room.panorama, {
      position: { yaw: targetYaw, pitch: room.defaultPitch },
      zoom: 0,
      transition: {
        speed: 650,
        rotation: false,
        effect: 'fade',
      },
    });
  }

  markersPlugin.setMarkers(buildMarkersForRoom(targetRoomId));
  updateVisionCone(viewer.getPosition().yaw);
  preloadAdjacent(targetRoomId);

  showRoomBanner(`ÉTAGE ${selectedFloor} · ${room.subtitle}`, room.fullName);
  isTransitioning = false;
}

async function exitToExterior() {
  if (isTransitioning) return;
  isTransitioning = true;

  transitionOverlay.classList.add('active');
  await new Promise((r) => setTimeout(r, 380));

  mode = 'exterior';
  document.body.classList.remove('interior-open');
  psvContainer.classList.add('hidden');
  btnExit.classList.add('hidden');
  btnFullscreen.classList.add('hidden');
  btnCapture.classList.add('hidden');
  roomNav.classList.add('hidden');
  minimapWidget.classList.add('hidden');
  exteriorView.classList.remove('hidden');
  sectionGallery?.classList.remove('hidden');
  sectionPlans?.classList.remove('hidden');
  floorRail.classList.remove('hidden');
  btnDrone.classList.remove('hidden');
  brandLogo.classList.remove('hidden');
  floorTooltip.classList.remove('hidden');

  await new Promise((r) => setTimeout(r, 80));
  transitionOverlay.classList.remove('active');
  isTransitioning = false;
}

btnExit.addEventListener('click', exitToExterior);

btnFullscreen.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

// --- Bannière titre de pièce ---
let bannerTimer = null;
function showRoomBanner(kicker, title) {
  clearTimeout(bannerTimer);
  bannerKicker.textContent = kicker;
  bannerTitle.textContent = title;
  roomBanner.classList.add('visible');
  bannerTimer = setTimeout(() => {
    roomBanner.classList.remove('visible');
  }, 2400);
}

// --- Mode Capture de Transition (Bouton + Touche C) & Masquer UI (Touche H) ---
function showCaptureToast(msg) {
  captureToast.textContent = msg;
  captureToast.style.display = 'block';
  clearTimeout(showCaptureToast._t);
  showCaptureToast._t = setTimeout(() => { captureToast.style.display = 'none'; }, 2400);
}

async function captureTransitionFrame() {
  if (mode !== 'interior' || !viewer) return;
  const wasHidden = document.body.classList.contains('ui-hidden');
  document.body.classList.add('ui-hidden');
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const pos = viewer.getPosition();
  const yaw = Number(((pos.yaw * 180) / Math.PI).toFixed(1));
  const pitch = Number(((pos.pitch * 180) / Math.PI).toFixed(1));
  const fov = Number((viewer.renderer?.camera?.fov ?? 75).toFixed(1));

  const meta = { scene: currentRoomId, yaw, pitch, fov };
  const jsonStr = JSON.stringify(meta);

  const canvas = psvContainer.querySelector('canvas');
  if (canvas) {
    viewer.needsUpdate();
    await new Promise((r) => requestAnimationFrame(r));
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${currentRoomId}_yaw${yaw}_pitch${pitch}_fov${fov}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  console.log('[DIVINITY Capture Frame]', jsonStr, meta);
  navigator.clipboard?.writeText(jsonStr).catch(() => {});

  if (!wasHidden) document.body.classList.remove('ui-hidden');
  showCaptureToast(`📸 Frame capturée & JSON copié : ${currentRoomId} (${yaw}°, ${pitch}°, FOV ${fov}°)`);
}

btnCapture.addEventListener('click', captureTransitionFrame);

window.addEventListener('keydown', (e) => {
  if (mode !== 'interior') return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  const key = e.key.toLowerCase();
  if (key === 'c') {
    captureTransitionFrame();
  } else if (key === 'h') {
    document.body.classList.toggle('ui-hidden');
  }
});

// ============================================================
// MUSIQUE D'AMBIANCE (en boucle dès l'ouverture du rideau + bouton Mute)
// ============================================================
let userMuted = false;
let musicStarted = false;

function updateSoundIcon(muted) {
  iconSoundOn.classList.toggle('hidden', muted);
  iconSoundOff.classList.toggle('hidden', !muted);
  btnSound.classList.toggle('muted', muted);
}

function startBackgroundMusic() {
  if (!bgMusic || userMuted || musicStarted) return;
  bgMusic.volume = 0.55;
  bgMusic.loop = true;
  const p = bgMusic.play();
  if (p) {
    p.then(() => {
      musicStarted = true;
      updateSoundIcon(false);
    }).catch(() => {
      // Si le navigateur bloque l'autoplay audio, on démarre dès la 1re interaction
      const unlock = () => {
        if (!userMuted && !musicStarted) {
          bgMusic.play().then(() => {
            musicStarted = true;
            updateSoundIcon(false);
          }).catch(() => {});
        }
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('pointerdown', unlock, { once: true });
      window.addEventListener('keydown', unlock, { once: true });
    });
  }
}

btnSound.addEventListener('click', (e) => {
  e.stopPropagation();
  if (bgMusic.paused || bgMusic.muted) {
    userMuted = false;
    bgMusic.muted = false;
    bgMusic.volume = 0.55;
    bgMusic.play().then(() => {
      musicStarted = true;
      updateSoundIcon(false);
    }).catch(() => {});
  } else {
    userMuted = true;
    bgMusic.muted = true;
    updateSoundIcon(true);
  }
});

// ============================================================
// SÉQUENCE D'OUVERTURE EN ARCHE 100% GPU (60/120 FPS)
// ============================================================
function runArchCurtainReveal() {
  loaderEl.classList.add('text-out');
  startBackgroundMusic();

  setTimeout(() => {
    loaderEl.classList.add('opening');
  }, 220);

  // Lance la descente drone au moment où l'arche s'ouvre en grand
  setTimeout(() => {
    startDroneDescent();
  }, 1150);

  // Masque le préloader une fois l'animation terminée
  setTimeout(() => {
    loaderEl.classList.add('done');
  }, 1950);
}

setTimeout(runArchCurtainReveal, 2000);

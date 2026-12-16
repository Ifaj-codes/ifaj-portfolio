import * as THREE from "three";
import { getSelectedWolfSound } from "@/data/wolfSounds";
import type { InteractiveHotspot, RoomTheme } from "./buildRamenScene";

export interface NightTrackers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
  makeCanvasTexture: (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) => THREE.CanvasTexture;
}

export interface HorrorNightHandle {
  setTheme: (theme: RoomTheme) => void;
  howlWolf: () => void;
  playNightAmbience: () => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

let nightAudioCtx: AudioContext | null = null;
let sharedSoftClipCurve: Float32Array<ArrayBuffer> | null = null;

function getSoftClipCurve(): Float32Array<ArrayBuffer> {
  if (sharedSoftClipCurve) return sharedSoftClipCurve;
  const n = 512;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh(x * 2.4);
  }
  sharedSoftClipCurve = curve;
  return curve;
}

function getNightAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!nightAudioCtx) nightAudioCtx = new Ctx();
  if (nightAudioCtx.state === "suspended") {
    void nightAudioCtx.resume().catch(() => undefined);
  }
  return nightAudioCtx;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleCount = Math.floor(ctx.sampleRate * durationSec);
  const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buf.getChannelData(0);
  // Pink-tinted noise via Voss-style 3-pole running average for organic air & wind
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < sampleCount; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
  }
  return buf;
}

function playColdNightWind(ctx: AudioContext, duration = 3.4, volume = 0.055): void {
  const now = ctx.currentTime;
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, duration);

  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(220, now);
  band.frequency.linearRampToValueAtTime(480, now + duration * 0.42);
  band.frequency.linearRampToValueAtTime(190, now + duration);
  band.Q.value = 2.6;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.65);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(band);
  band.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + duration + 0.05);
}

function playNightCrickets(ctx: AudioContext, startDelay = 0.4): void {
  const baseTime = ctx.currentTime + startDelay;
  // Two gentle nocturnal cricket chirps offset cleanly in timing
  [0, 0.95].forEach((offset, idx) => {
    const t0 = baseTime + offset;
    for (let pulse = 0; pulse < 4; pulse++) {
      const pStart = t0 + pulse * 0.055;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = idx === 0 ? 4320 : 4180;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, pStart);
      g.gain.linearRampToValueAtTime(0.014, pStart + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, pStart + 0.042);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(pStart);
      osc.stop(pStart + 0.048);
    }
  });
}

let wolfSampleAudio: HTMLAudioElement | null = null;

function stopWolfSampleAudio(): void {
  if (wolfSampleAudio) {
    wolfSampleAudio.pause();
    wolfSampleAudio = null;
  }
}

/**
 * Physical-modeling formant timber-wolf howl fallback when audio files cannot decode:
 * Glottal sawtooth larynx + chest sub-harmonic + breath turbulence + soft saturation
 * routed through 3 parallel swept vocal-tract formants (F1/F2/F3) and forest echo.
 */
function playSynthesizedWolfHowl(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const dur = 3.2;

  playColdNightWind(ctx, 4.0, 0.06);
  playNightCrickets(ctx, 0.85);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  // Slow breath intake -> resonant chest rise -> long tapering midnight fade
  master.gain.linearRampToValueAtTime(0.08, now + 0.28);
  master.gain.linearRampToValueAtTime(0.24, now + 0.88);
  master.gain.linearRampToValueAtTime(0.19, now + 1.95);
  master.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  // Nocturnal alleyway & distant pine canyon reflections
  const wetGain = ctx.createGain();
  wetGain.gain.value = 0.42;

  const tap1 = ctx.createDelay(1.0);
  tap1.delayTime.value = 0.24;
  const tap2 = ctx.createDelay(1.0);
  tap2.delayTime.value = 0.56;

  const echoTone = ctx.createBiquadFilter();
  echoTone.type = "lowpass";
  echoTone.frequency.value = 920;

  const echoFeedback = ctx.createGain();
  echoFeedback.gain.value = 0.34;

  master.connect(ctx.destination);
  master.connect(tap1);
  tap1.connect(echoTone);
  tap2.connect(echoTone);
  echoTone.connect(echoFeedback);
  echoFeedback.connect(tap2);
  echoTone.connect(wetGain);
  wetGain.connect(ctx.destination);

  // 1) Canine glottal fundamental (sawtooth gives dense natural harmonics)
  const glottis = ctx.createOscillator();
  glottis.type = "sawtooth";
  glottis.frequency.setValueAtTime(148, now);
  glottis.frequency.exponentialRampToValueAtTime(225, now + 0.36);
  glottis.frequency.exponentialRampToValueAtTime(415, now + 0.86);
  glottis.frequency.linearRampToValueAtTime(438, now + 1.18);
  glottis.frequency.exponentialRampToValueAtTime(348, now + 2.05);
  glottis.frequency.exponentialRampToValueAtTime(242, now + 2.72);
  glottis.frequency.exponentialRampToValueAtTime(175, now + dur);

  // Sub-harmonic chest rumble for throat depth
  const chestGrowl = ctx.createOscillator();
  chestGrowl.type = "triangle";
  chestGrowl.frequency.setValueAtTime(74, now);
  chestGrowl.frequency.exponentialRampToValueAtTime(112, now + 0.36);
  chestGrowl.frequency.exponentialRampToValueAtTime(207, now + 0.86);
  chestGrowl.frequency.exponentialRampToValueAtTime(174, now + 2.05);
  chestGrowl.frequency.exponentialRampToValueAtTime(88, now + dur);

  // Organic larynx pitch quiver (slow biological trembling rather than rigid vibrato)
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 3.8;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.setValueAtTime(1.5, now);
  lfoDepth.gain.linearRampToValueAtTime(6.5, now + 1.15);
  lfoDepth.gain.linearRampToValueAtTime(3.0, now + dur);
  lfo.connect(lfoDepth);
  lfoDepth.connect(glottis.frequency);

  // Breathy rushing airway turbulence (subtle aspirated gravel)
  const breathSrc = ctx.createBufferSource();
  breathSrc.buffer = createNoiseBuffer(ctx, dur + 0.1);
  const breathBand = ctx.createBiquadFilter();
  breathBand.type = "bandpass";
  breathBand.frequency.setValueAtTime(1350, now);
  breathBand.Q.value = 1.6;
  const breathGain = ctx.createGain();
  breathGain.gain.value = 0.22;
  breathSrc.connect(breathBand);
  breathBand.connect(breathGain);

  // Soft vocal-fold saturation before the formant chamber
  const glottalMix = ctx.createGain();
  glottalMix.gain.value = 0.85;
  const chestGain = ctx.createGain();
  chestGain.gain.value = 0.32;
  const shaper = ctx.createWaveShaper();
  shaper.curve = getSoftClipCurve();

  glottis.connect(glottalMix);
  chestGrowl.connect(chestGain);
  chestGain.connect(glottalMix);
  breathGain.connect(glottalMix);
  glottalMix.connect(shaper);

  // 2) Parallel vocal-tract formants (snout/throat "ooooh -> aaaaah -> ooooh")
  const formants = [
    { fStart: 310, fPeak: 550, fEnd: 330, q: 5.2, gain: 0.72 },
    { fStart: 720, fPeak: 1120, fEnd: 680, q: 6.4, gain: 0.44 },
    { fStart: 1750, fPeak: 2120, fEnd: 1620, q: 4.5, gain: 0.16 },
  ];

  for (const fm of formants) {
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = fm.q;
    bp.frequency.setValueAtTime(fm.fStart, now);
    bp.frequency.exponentialRampToValueAtTime(fm.fPeak, now + 0.92);
    bp.frequency.exponentialRampToValueAtTime(fm.fEnd, now + dur);

    const fg = ctx.createGain();
    fg.gain.value = fm.gain;

    shaper.connect(bp);
    bp.connect(fg);
    fg.connect(master);
  }

  glottis.start(now);
  chestGrowl.start(now);
  lfo.start(now);
  breathSrc.start(now);

  glottis.stop(now + dur + 0.05);
  chestGrowl.stop(now + dur + 0.05);
  lfo.stop(now + dur + 0.05);
  breathSrc.stop(now + dur + 0.05);
}

/**
 * Plays the user's selected real field-recorded timber wolf audio clip layered over cold night wind & crickets,
 * automatically falling back to physical-modeling formant synthesis if browser audio is blocked.
 */
function playWolfHowlAudio(): void {
  const ctx = getNightAudio();
  if (ctx) {
    playColdNightWind(ctx, 4.2, 0.055);
    playNightCrickets(ctx, 0.9);
  }

  stopWolfSampleAudio();
  if (typeof Audio !== "undefined") {
    const picked = getSelectedWolfSound();
    const audio = new Audio(picked.src);
    audio.volume = 0.85;
    wolfSampleAudio = audio;
    void audio.play().catch(() => {
      if (ctx) playSynthesizedWolfHowl(ctx);
    });
    return;
  }
  if (ctx) playSynthesizedWolfHowl(ctx);
}

export function buildHorrorNight(
  scene: THREE.Scene,
  hotspots: InteractiveHotspot[],
  trackers: NightTrackers,
): HorrorNightHandle {
  const { trackGeo, trackMat, trackTex, makeCanvasTexture } = trackers;

  const horrorGroup = new THREE.Group();
  scene.add(horrorGroup);

  // Haunting pale moon high in the midnight sky (fog-free so it pierces mist)
  const moonTex = trackTex(
    makeCanvasTexture(256, 256, (ctx) => {
      const halo = ctx.createRadialGradient(128, 128, 40, 128, 128, 124);
      halo.addColorStop(0, "rgba(241, 245, 249, 0.96)");
      halo.addColorStop(0.45, "rgba(226, 232, 240, 0.75)");
      halo.addColorStop(0.7, "rgba(148, 163, 184, 0.2)");
      halo.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, 256, 256);

      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(128, 128, 54, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(100, 116, 139, 0.25)";
      [
        [110, 112, 14],
        [146, 138, 10],
        [124, 152, 8],
      ].forEach(([cx, cy, r]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }),
  );
  const moonSprite = new THREE.Sprite(
    trackMat(new THREE.SpriteMaterial({ map: moonTex, transparent: true, opacity: 0.92, fog: false })),
  );
  moonSprite.scale.set(5.6, 5.6, 1);
  // Positioned cleanly in upper-left midnight sky above the dead tree & wolf
  moonSprite.position.set(-14.6, 6.2, -9.0);
  horrorGroup.add(moonSprite);

  // Drifting spooky midnight ground mist layers
  const mistTex = trackTex(
    makeCanvasTexture(256, 256, (ctx) => {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
      grad.addColorStop(0, "rgba(186, 202, 224, 0.34)");
      grad.addColorStop(0.55, "rgba(148, 163, 184, 0.14)");
      grad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }),
  );
  const mistPatches: { mesh: THREE.Mesh; baseX: number; phase: number }[] = [];
  const mistMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: mistTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
      side: THREE.DoubleSide,
    }),
  );
  [
    [-3.55, 0.14, 2.05],
    [-4.35, 0.18, 1.15],
    [2.6, 0.14, -1.7],
    [0.1, 0.16, -2.5],
  ].forEach(([mx, my, mz], idx) => {
    const m = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 2.4)), mistMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(mx, my, mz);
    horrorGroup.add(m);
    mistPatches.push({ mesh: m, baseX: mx, phase: idx * 1.6 });
  });

  // Twisted dead night tree framing the left alley silhouette directly behind the wolf
  const deadBarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22202b, roughness: 0.9 }));
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.65, 0, 1.15),
    new THREE.Vector3(-4.48, 1.35, 1.22),
    new THREE.Vector3(-4.28, 2.55, 1.32),
    new THREE.Vector3(-4.08, 3.55, 1.4),
  ]);
  const treeTrunk = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(trunkCurve, 16, 0.12, 8, false)), deadBarkMat);
  treeTrunk.castShadow = true;
  horrorGroup.add(treeTrunk);

  const rightBranchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.28, 2.75, 1.33),
    new THREE.Vector3(-3.88, 3.14, 1.48),
    new THREE.Vector3(-3.55, 3.28, 1.58),
  ]);
  horrorGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(rightBranchCurve, 10, 0.04, 7, false)), deadBarkMat));

  const leftLimbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.42, 2.25, 1.26),
    new THREE.Vector3(-5.05, 2.78, 1.32),
    new THREE.Vector3(-5.45, 3.12, 1.38),
  ]);
  horrorGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(leftLimbCurve, 10, 0.036, 7, false)), deadBarkMat));

  // Moonlight rim + cool key illumination so both the sculpted wolf and dead tree read crisply from landing view
  const horrorRimLight = new THREE.PointLight(0x94a3b8, 4.4, 8.2, 1.25);
  horrorRimLight.position.set(-4.35, 2.4, 1.15);
  horrorGroup.add(horrorRimLight);

  const wolfFrontFill = new THREE.PointLight(0xcbd5e1, 3.2, 5.5, 1.3);
  wolfFrontFill.position.set(-2.5, 1.55, 3.2);
  horrorGroup.add(wolfFrontFill);

  // Realistic procedural canine fur coat & winter silver undercoat textures
  const wolfFurTex = trackTex(
    makeCanvasTexture(256, 256, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, "#1c212c");
      grad.addColorStop(0.55, "#2b3242");
      grad.addColorStop(1, "#4b5568");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Thousands of layered fine guard hairs and silver highlights
      for (let i = 0; i < 2400; i++) {
        const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const y = (Math.cos(i * 78.233) * 19341.123) % 1;
        const px = Math.abs(x) * 256;
        const py = Math.abs(y) * 256;
        ctx.strokeStyle = i % 5 === 0 ? "rgba(186, 198, 218, 0.34)" : i % 2 === 0 ? "rgba(18, 22, 30, 0.55)" : "rgba(71, 85, 105, 0.45)";
        ctx.lineWidth = i % 7 === 0 ? 1.4 : 0.9;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + ((i % 3) - 1) * 2.2, py + 7 + (i % 5));
        ctx.stroke();
      }
    }),
  );

  const wolfCoatMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: wolfFurTex,
      bumpMap: wolfFurTex,
      bumpScale: 0.022,
      roughness: 0.88,
      metalness: 0.04,
    }),
  );
  const wolfRuffMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: wolfFurTex,
      color: 0x7b889c,
      bumpMap: wolfFurTex,
      bumpScale: 0.028,
      roughness: 0.86,
    }),
  );
  const wolfDarkMaskMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.84 }));
  const wolfMuzzlePaleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.82 }));
  const wolfNoseMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.16, metalness: 0.25 }));
  const wolfInnerEarMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }));
  const wolfEyeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.85,
      roughness: 0.15,
    }),
  );

  // Sculpted sitting grey timber wolf visibly perched to the left of the lamppost (100% clear of all signs)
  const wolfGroup = new THREE.Group();
  wolfGroup.position.set(-3.55, 0, 2.05);
  wolfGroup.rotation.y = 0.85;
  wolfGroup.scale.setScalar(1.25);

  // Anatomical spine-to-ribcage lathe silhouette
  const spinePoints = [
    new THREE.Vector2(0.01, -0.34),
    new THREE.Vector2(0.19, -0.26),
    new THREE.Vector2(0.24, -0.1),
    new THREE.Vector2(0.21, 0.08),
    new THREE.Vector2(0.25, 0.26),
    new THREE.Vector2(0.22, 0.42),
    new THREE.Vector2(0.13, 0.54),
    new THREE.Vector2(0.01, 0.58),
  ];
  const torsoMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(spinePoints, 18)), wolfCoatMat);
  torsoMesh.scale.set(0.88, 1.0, 1.08);
  torsoMesh.position.set(0, 0.36, -0.02);
  torsoMesh.rotation.x = 0.48;
  torsoMesh.castShadow = true;
  wolfGroup.add(torsoMesh);

  // Folded muscular hind thighs, tapered hocks & hind paws grounded cleanly
  [-0.17, 0.17].forEach((side) => {
    const thigh = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.11, 0.22, 8, 12)), wolfCoatMat);
    thigh.scale.set(0.75, 1.0, 1.15);
    thigh.position.set(side, 0.22, -0.14);
    thigh.rotation.x = -0.78;
    thigh.rotation.z = side > 0 ? -0.16 : 0.16;
    thigh.castShadow = true;
    wolfGroup.add(thigh);

    const hock = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.045, 0.22, 6, 10)), wolfCoatMat);
    hock.position.set(side * 1.05, 0.06, -0.02);
    hock.rotation.x = Math.PI / 2 - 0.14;
    wolfGroup.add(hock);

    // Sculpted 3-toe hind paw
    for (let t = -1; t <= 1; t++) {
      const toe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.024, 8, 6)), wolfDarkMaskMat);
      toe.scale.set(0.85, 0.65, 1.5);
      toe.position.set(side * 1.05 + t * 0.022, 0.022, 0.12);
      wolfGroup.add(toe);
    }
  });

  // Multi-tuft silver-ash neck collar & winter chest ruff
  for (let i = 0; i < 6; i++) {
    const angle = (i - 2.5) * 0.36;
    const ruffTuft = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.28, 7)), wolfRuffMat);
    ruffTuft.position.set(Math.sin(angle) * 0.14, 0.64 - Math.abs(angle) * 0.06, 0.15 + Math.cos(angle) * 0.07);
    ruffTuft.rotation.x = Math.PI - 0.42;
    ruffTuft.rotation.z = -angle * 0.55;
    wolfGroup.add(ruffTuft);
  }

  // Sculpted forelimbs (shoulder scapula -> tapered forearm -> carpus -> splayed toes)
  [-0.125, 0.125].forEach((side) => {
    const forearm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.062, 0.04, 0.58, 12)), wolfCoatMat);
    forearm.position.set(side, 0.32, 0.23);
    forearm.rotation.x = 0.08;
    forearm.castShadow = true;
    wolfGroup.add(forearm);

    const metacarpal = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.036, 0.06, 6, 8)), wolfDarkMaskMat);
    metacarpal.position.set(side, 0.055, 0.27);
    metacarpal.rotation.x = 0.55;
    wolfGroup.add(metacarpal);

    for (let t = -1; t <= 1; t++) {
      const toe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 8, 6)), wolfDarkMaskMat);
      toe.scale.set(0.85, 0.68, 1.55);
      toe.position.set(side + t * 0.022, 0.02, 0.32);
      wolfGroup.add(toe);
    }
  });

  // Articulated bushy tail composed of overlapping tapered fur segments along a curve
  const wolfTailGroup = new THREE.Group();
  wolfTailGroup.position.set(0, 0.16, -0.34);
  wolfGroup.add(wolfTailGroup);
  const tailSegments = [
    { pos: [0.02, 0.0, -0.08], r: 0.062 },
    { pos: [0.09, -0.02, -0.19], r: 0.078 },
    { pos: [0.19, -0.03, -0.27], r: 0.084 },
    { pos: [0.3, -0.02, -0.26], r: 0.068 },
    { pos: [0.39, 0.0, -0.16], r: 0.042 },
  ];
  tailSegments.forEach((seg, idx) => {
    const puff = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(seg.r, 10, 8)),
      idx >= 3 ? wolfDarkMaskMat : wolfCoatMat,
    );
    puff.scale.set(0.95, 0.85, 1.45);
    puff.position.set(seg.pos[0], seg.pos[1], seg.pos[2]);
    wolfTailGroup.add(puff);
  });

  // Anatomical wolf skull pivot (rotates smoothly skyward when howling)
  const wolfHeadGroup = new THREE.Group();
  wolfHeadGroup.position.set(0, 0.92, 0.25);
  wolfGroup.add(wolfHeadGroup);

  const wolfCranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.155, 18, 14)), wolfCoatMat);
  wolfCranium.scale.set(0.92, 0.88, 1.16);
  wolfHeadGroup.add(wolfCranium);

  // Cheekbone winter fur flares (creates iconic wide timber-wolf face diamond)
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.085, 0.2, 6)), wolfRuffMat);
    cheek.position.set(side * 0.115, -0.02, 0.02);
    cheek.rotation.z = side * -1.15;
    cheek.rotation.y = side * 0.35;
    wolfHeadGroup.add(cheek);
  });

  // Sculpted upper muzzle bridge + pale whisker lip pads + glossy black nose leather
  const muzzleProfile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.042, 0.03),
    new THREE.Vector2(0.064, 0.13),
    new THREE.Vector2(0.084, 0.25),
    new THREE.Vector2(0.01, 0.27),
  ];
  const upperSnout = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(muzzleProfile, 12)), wolfCoatMat);
  upperSnout.scale.set(0.94, 1.0, 0.82);
  upperSnout.rotation.x = -Math.PI / 2 + 0.08;
  upperSnout.position.set(0, -0.015, 0.33);
  wolfHeadGroup.add(upperSnout);

  const paleWhiskerPad = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 10, 8)), wolfMuzzlePaleMat);
  paleWhiskerPad.scale.set(1.06, 0.62, 1.65);
  paleWhiskerPad.position.set(0, -0.038, 0.22);
  wolfHeadGroup.add(paleWhiskerPad);

  const wetNose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.026, 10, 8)), wolfNoseMat);
  wetNose.scale.set(1.15, 0.85, 0.9);
  wetNose.position.set(0, -0.018, 0.345);
  wolfHeadGroup.add(wetNose);

  // Articulated lower mandible jaw
  const wolfJaw = new THREE.Group();
  wolfJaw.position.set(0, -0.048, 0.08);
  wolfHeadGroup.add(wolfJaw);

  const lowerMandible = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.038, 0.14, 6, 10)), wolfMuzzlePaleMat);
  lowerMandible.scale.set(1.0, 1.0, 0.72);
  lowerMandible.rotation.x = Math.PI / 2;
  lowerMandible.position.set(0, -0.018, 0.12);
  wolfJaw.add(lowerMandible);

  // Tall concave pointed wolf ears (outer charcoal fur + recessed pale inner pinna)
  [-0.088, 0.088].forEach((ex) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(ex, 0.14, -0.02);
    earGroup.rotation.z = ex < 0 ? 0.22 : -0.22;
    earGroup.rotation.x = 0.14;

    const earOuter = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.048, 0.17, 7)), wolfDarkMaskMat);
    earOuter.scale.set(0.9, 1.0, 0.58);
    earGroup.add(earOuter);

    const earInner = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.03, 0.12, 6)), wolfInnerEarMat);
    earInner.scale.set(0.85, 1.0, 0.45);
    earInner.position.set(0, -0.01, 0.016);
    earGroup.add(earInner);

    wolfHeadGroup.add(earGroup);
  });

  // Recessed dark eye sockets with natural nocturnal amber glint
  [-0.058, 0.058].forEach((ex) => {
    const brow = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 8, 6)), wolfDarkMaskMat);
    brow.scale.set(1.25, 0.85, 1.15);
    brow.position.set(ex, 0.036, 0.125);
    wolfHeadGroup.add(brow);

    const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.016, 10, 8)), wolfEyeMat);
    eye.position.set(ex, 0.028, 0.138);
    wolfHeadGroup.add(eye);
  });

  horrorGroup.add(wolfGroup);

  hotspots.push({
    mesh: wolfGroup,
    station: "overview",
    title: "Midnight Timber Wolf — Click for realistic howl",
    action: "wolf",
  });

  horrorGroup.visible = false;

  let active = false;
  let lastElapsed = 0;
  let howlUntil = 0;
  let lastAmbienceCycle = -1;

  const howlWolf = () => {
    if (!active) return;
    howlUntil = lastElapsed + 4.4;
    playWolfHowlAudio();
  };

  const playNightAmbience = () => {
    if (!active) return;
    howlWolf();
  };

  const setTheme = (theme: RoomTheme) => {
    active = theme === "night";
    horrorGroup.visible = active;
    if (!active) {
      howlUntil = 0;
      stopWolfSampleAudio();
      if (nightAudioCtx && nightAudioCtx.state === "running") {
        void nightAudioCtx.suspend().catch(() => undefined);
      }
    }
  };

  const update = (elapsed: number) => {
    lastElapsed = elapsed;
    if (!active) return;

    // Gentle midnight mist drift
    for (const m of mistPatches) {
      m.mesh.position.x = m.baseX + Math.sin(elapsed * 0.26 + m.phase) * 0.45;
    }

    // Periodic midnight wolf howl once Web Audio is unlocked by user gesture
    const cycleIdx = Math.floor(elapsed / 18);
    if (cycleIdx !== lastAmbienceCycle && elapsed > 4) {
      lastAmbienceCycle = cycleIdx;
      if (nightAudioCtx && nightAudioCtx.state === "running") {
        howlWolf();
      }
    }

    // Wolf slow breathing, tail sway & skyward moon-howl posture
    const isHowling = elapsed < howlUntil;
    wolfTailGroup.rotation.y = Math.sin(elapsed * 1.45) * 0.09;
    if (isHowling) {
      wolfHeadGroup.rotation.x = -0.62 + Math.sin(elapsed * 3.8) * 0.04;
      wolfJaw.rotation.x = 0.28;
      wolfEyeMat.emissiveIntensity = 1.65;
    } else {
      wolfHeadGroup.rotation.x = Math.sin(elapsed * 0.9) * 0.045;
      wolfHeadGroup.rotation.y = Math.sin(elapsed * 0.42) * 0.06;
      wolfJaw.rotation.x = 0;
      wolfEyeMat.emissiveIntensity = 0.72 + Math.sin(elapsed * 2.1) * 0.2;
    }
    torsoMesh.scale.x = 0.88 + Math.sin(elapsed * 1.9) * 0.018;
  };

  const dispose = () => {
    stopWolfSampleAudio();
    if (nightAudioCtx && nightAudioCtx.state === "running") {
      void nightAudioCtx.suspend().catch(() => undefined);
    }
  };

  return { setTheme, howlWolf, playNightAmbience, update, dispose };
}

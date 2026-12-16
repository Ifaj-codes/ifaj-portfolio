import * as THREE from "three";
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
  hootOwl: () => void;
  playNightAmbience: () => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

let nightAudioCtx: AudioContext | null = null;

function getNightAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!nightAudioCtx) nightAudioCtx = new Ctx();
  if (nightAudioCtx.state === "suspended") {
    void nightAudioCtx.resume().catch(() => undefined);
  }
  return nightAudioCtx;
}

function playColdNightWind(ctx: AudioContext, duration = 2.6, volume = 0.045): void {
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(260, ctx.currentTime);
  band.frequency.linearRampToValueAtTime(520, ctx.currentTime + duration * 0.45);
  band.frequency.linearRampToValueAtTime(210, ctx.currentTime + duration);
  band.Q.value = 3.2;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.55);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  noise.connect(band);
  band.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
  noise.stop(ctx.currentTime + duration + 0.05);
}

export function playWolfHowlAudio(): void {
  const ctx = getNightAudio();
  if (!ctx) return;

  playColdNightWind(ctx, 2.8, 0.04);

  const now = ctx.currentTime + 0.05;
  const master = ctx.createGain();
  master.gain.value = 0.72;
  master.connect(ctx.destination);

  const delay = ctx.createDelay(0.6);
  delay.delayTime.value = 0.24;
  const fb = ctx.createGain();
  fb.gain.value = 0.34;
  const damp = ctx.createBiquadFilter();
  damp.type = "lowpass";
  damp.frequency.value = 1150;
  delay.connect(damp);
  damp.connect(fb);
  fb.connect(delay);
  damp.connect(master);

  // Two slightly detuned haunting voices mimicking a wolf howl rising & fading in dark woods
  [1, 1.007].forEach((detune, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(195 * detune, now);
    osc.frequency.exponentialRampToValueAtTime(415 * detune, now + 0.65);
    osc.frequency.linearRampToValueAtTime(360 * detune, now + 1.45);
    osc.frequency.exponentialRampToValueAtTime(175 * detune, now + 2.35);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 920;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(idx === 0 ? 0.095 : 0.055, now + 0.35);
    env.gain.setValueAtTime(idx === 0 ? 0.08 : 0.045, now + 1.35);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.38);

    osc.connect(filter);
    filter.connect(env);
    env.connect(master);
    env.connect(delay);
    osc.start(now);
    osc.stop(now + 2.45);
  });
}

export function playOwlHootAudio(): void {
  const ctx = getNightAudio();
  if (!ctx) return;

  const now = ctx.currentTime + 0.03;
  const master = ctx.createGain();
  master.gain.value = 0.78;
  master.connect(ctx.destination);

  const delay = ctx.createDelay(0.5);
  delay.delayTime.value = 0.22;
  const damp = ctx.createBiquadFilter();
  damp.type = "lowpass";
  damp.frequency.value = 900;
  const fb = ctx.createGain();
  fb.gain.value = 0.28;
  delay.connect(damp);
  damp.connect(fb);
  fb.connect(delay);
  damp.connect(master);

  // Classic spooky nocturnal owl cadence: "Hooo... hoo-hoo... hooooooo"
  const hoots = [
    { start: 0.0, dur: 0.36, f0: 365, f1: 315, gain: 0.085 },
    { start: 0.52, dur: 0.17, f0: 385, f1: 345, gain: 0.07 },
    { start: 0.75, dur: 0.19, f0: 375, f1: 335, gain: 0.072 },
    { start: 1.05, dur: 0.62, f0: 355, f1: 280, gain: 0.09 },
  ];

  for (const h of hoots) {
    const t0 = now + h.start;
    const t1 = t0 + h.dur;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(h.f0, t0);
    osc.frequency.exponentialRampToValueAtTime(h.f1, t1);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(h.gain, t0 + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, t1);

    osc.connect(env);
    env.connect(master);
    env.connect(delay);
    osc.start(t0);
    osc.stop(t1 + 0.02);
  }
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
  moonSprite.scale.set(5.4, 5.4, 1);
  moonSprite.position.set(-10.2, 6.2, -19.5);
  horrorGroup.add(moonSprite);

  // Drifting spooky midnight ground mist layers
  const mistTex = trackTex(
    makeCanvasTexture(256, 256, (ctx) => {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
      grad.addColorStop(0, "rgba(148, 163, 184, 0.22)");
      grad.addColorStop(0.55, "rgba(100, 116, 139, 0.08)");
      grad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }),
  );
  const mistPatches: { mesh: THREE.Mesh; baseX: number; phase: number }[] = [];
  const mistMat = trackMat(
    new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0.48, side: THREE.DoubleSide }),
  );
  [
    [-3.1, 0.14, -1.6],
    [-2.4, 0.18, 0.4],
    [2.6, 0.14, -1.7],
    [0.1, 0.16, -2.5],
  ].forEach(([mx, my, mz], idx) => {
    const m = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 2.4)), mistMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(mx, my, mz);
    horrorGroup.add(m);
    mistPatches.push({ mesh: m, baseX: mx, phase: idx * 1.6 });
  });

  // Twisted dead night tree behind left-rear shop corner where the owl perches
  const deadBarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15131a, roughness: 0.94 }));
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.95, 0, -2.05),
    new THREE.Vector3(-2.82, 1.35, -1.85),
    new THREE.Vector3(-2.62, 2.55, -1.68),
    new THREE.Vector3(-2.45, 3.45, -1.52),
  ]);
  const treeTrunk = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(trunkCurve, 16, 0.11, 8, false)), deadBarkMat);
  treeTrunk.castShadow = true;
  horrorGroup.add(treeTrunk);

  const owlPerchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.62, 2.75, -1.66),
    new THREE.Vector3(-2.46, 3.05, -1.48),
    new THREE.Vector3(-2.22, 3.18, -1.35),
  ]);
  horrorGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(owlPerchCurve, 10, 0.042, 7, false)), deadBarkMat));

  const leftLimbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.75, 2.25, -1.75),
    new THREE.Vector3(-3.35, 2.75, -1.62),
    new THREE.Vector3(-3.75, 3.1, -1.48),
  ]);
  horrorGroup.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(leftLimbCurve, 10, 0.036, 7, false)), deadBarkMat));

  // Eerie rim moonlight catching the wolf and owl behind the shop
  const horrorRimLight = new THREE.PointLight(0x818cf8, 2.8, 6.5, 1.4);
  horrorRimLight.position.set(-3.1, 2.4, -2.4);
  horrorGroup.add(horrorRimLight);

  // Sitting wolf behind the shop left-rear corner
  const wolfGroup = new THREE.Group();
  wolfGroup.position.set(-2.95, 0, -1.45);
  wolfGroup.rotation.y = 0.62;

  const wolfFurMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262936, roughness: 0.86 }));
  const wolfBellyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 }));
  const wolfEyeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 2.2 }),
  );

  // Seated haunches & upright wolf chest
  const haunch = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 16, 14)), wolfFurMat);
  haunch.scale.set(0.95, 0.92, 1.25);
  haunch.position.set(0, 0.28, -0.18);
  haunch.castShadow = true;
  wolfGroup.add(haunch);

  const chest = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.21, 0.42, 8, 14)), wolfFurMat);
  chest.position.set(0, 0.56, 0.08);
  chest.rotation.x = 0.42;
  chest.castShadow = true;
  wolfGroup.add(chest);

  const ruff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 14, 12)), wolfBellyMat);
  ruff.scale.set(0.95, 1.15, 0.85);
  ruff.position.set(0, 0.72, 0.18);
  wolfGroup.add(ruff);

  // Upright front legs & paws
  [-0.12, 0.12].forEach((lx) => {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.042, 0.58, 10)), wolfFurMat);
    leg.position.set(lx, 0.3, 0.24);
    leg.castShadow = true;
    wolfGroup.add(leg);

    const paw = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.06, 10, 8)), wolfFurMat);
    paw.scale.set(0.9, 0.55, 1.35);
    paw.position.set(lx, 0.035, 0.29);
    wolfGroup.add(paw);
  });

  // Curled bushy wolf tail on street behind haunch
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.18, -0.42),
    new THREE.Vector3(0.22, 0.14, -0.48),
    new THREE.Vector3(0.36, 0.18, -0.25),
  ]);
  const wolfTail = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(tailCurve, 12, 0.065, 8, false)), wolfFurMat);
  wolfGroup.add(wolfTail);

  // Wolf head, muzzle, jaw & glowing amber predator eyes
  const wolfHeadGroup = new THREE.Group();
  wolfHeadGroup.position.set(0, 0.96, 0.26);
  wolfGroup.add(wolfHeadGroup);

  const wolfCranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 16, 14)), wolfFurMat);
  wolfCranium.scale.set(0.92, 0.9, 1.15);
  wolfHeadGroup.add(wolfCranium);

  const snout = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.088, 0.24, 10)), wolfFurMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.02, 0.2);
  wolfHeadGroup.add(snout);

  const wolfJaw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.04, 0.18)), wolfFurMat);
  wolfJaw.position.set(0, -0.07, 0.16);
  wolfHeadGroup.add(wolfJaw);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.052, 0.15, 6)), wolfFurMat);
    ear.position.set(side * 0.09, 0.16, -0.02);
    ear.rotation.z = -side * 0.18;
    wolfHeadGroup.add(ear);

    const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 8, 8)), wolfEyeMat);
    eye.position.set(side * 0.068, 0.035, 0.135);
    wolfHeadGroup.add(eye);
  });

  horrorGroup.add(wolfGroup);

  // Night owl with glowing eyes perched on the dead branch
  const owlGroup = new THREE.Group();
  owlGroup.position.set(-2.34, 3.16, -1.4);
  owlGroup.rotation.y = 0.55;

  const owlFeatherMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e212d, roughness: 0.85 }));
  const owlChestMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b3f54, roughness: 0.85 }));
  const owlEyeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 2.2 }),
  );
  const darkBeakMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));

  const owlBody = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.11, 0.14, 8, 14)), owlFeatherMat);
  owlBody.position.y = 0.14;
  owlBody.castShadow = true;
  owlGroup.add(owlBody);

  const owlChest = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 12, 10)), owlChestMat);
  owlChest.position.set(0, 0.13, 0.045);
  owlGroup.add(owlChest);

  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 10, 10)), owlFeatherMat);
    wing.scale.set(0.42, 1.35, 0.82);
    wing.position.set(side * 0.1, 0.14, -0.01);
    owlGroup.add(wing);
  });

  const owlHead = new THREE.Group();
  owlHead.position.set(0, 0.3, 0.01);
  owlGroup.add(owlHead);

  const owlSkull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.098, 14, 12)), owlFeatherMat);
  owlHead.add(owlSkull);

  const owlBeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.02, 0.05, 6)), darkBeakMat);
  owlBeak.rotation.x = Math.PI / 2 + 0.35;
  owlBeak.position.set(0, -0.015, 0.1);
  owlHead.add(owlBeak);

  [-1, 1].forEach((side) => {
    const horn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.024, 0.075, 6)), owlFeatherMat);
    horn.position.set(side * 0.068, 0.095, 0.02);
    horn.rotation.z = -side * 0.38;
    owlHead.add(horn);

    // Bright horror eye discs that pulse vividly when owl hoots
    const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.026, 10, 10)), owlEyeMat);
    eye.position.set(side * 0.045, 0.015, 0.088);
    owlHead.add(eye);
  });

  const owlEyeLight = new THREE.PointLight(0xfacc15, 1.8, 3.2, 1.6);
  owlEyeLight.position.set(0, 0.32, 0.16);
  owlGroup.add(owlEyeLight);

  horrorGroup.add(owlGroup);

  // Register interactive hotspots on the Wolf and Owl
  [chest, wolfCranium, snout].forEach((m) => {
    hotspots.push({
      mesh: m,
      station: "overview",
      action: "wolf",
      title: "Midnight Wolf · Click for Night Howl",
    });
  });

  [owlBody, owlSkull].forEach((m) => {
    hotspots.push({
      mesh: m,
      station: "overview",
      action: "owl",
      title: "Night Owl · Click for Spooky Hoot",
    });
  });

  let active = true;
  let lastElapsed = 0;
  let howlUntil = 0;
  let hootUntil = 0;
  let lastAmbienceCycle = -1;

  const howlWolf = () => {
    if (!active) return;
    howlUntil = lastElapsed + 2.4;
    playWolfHowlAudio();
  };

  const hootOwl = () => {
    if (!active) return;
    hootUntil = lastElapsed + 1.85;
    playOwlHootAudio();
  };

  const playNightAmbience = () => {
    if (!active) return;
    hootOwl();
  };

  const setTheme = (theme: RoomTheme) => {
    active = theme === "night";
    horrorGroup.visible = active;
    if (!active) {
      howlUntil = 0;
      hootUntil = 0;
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
      m.mesh.position.x = m.baseX + Math.sin(elapsed * 0.28 + m.phase) * 0.45;
    }

    // Periodic spooky night sounds once Web Audio has been unlocked by a click
    const cycleIdx = Math.floor(elapsed / 16);
    if (cycleIdx !== lastAmbienceCycle && elapsed > 3) {
      lastAmbienceCycle = cycleIdx;
      if (nightAudioCtx && nightAudioCtx.state === "running") {
        if (cycleIdx % 2 === 0) howlWolf();
        else hootOwl();
      }
    }

    // Wolf breathing + moonward howling posture
    const isHowling = elapsed < howlUntil;
    if (isHowling) {
      wolfHeadGroup.rotation.x = -0.58 + Math.sin(elapsed * 5) * 0.05;
      wolfJaw.rotation.x = 0.34;
      wolfEyeMat.emissiveIntensity = 3.2;
    } else {
      wolfHeadGroup.rotation.x = Math.sin(elapsed * 1.1) * 0.05;
      wolfJaw.rotation.x = 0;
      wolfEyeMat.emissiveIntensity = 1.7 + Math.sin(elapsed * 2.4) * 0.35;
    }
    chest.scale.setScalar(1 + Math.sin(elapsed * 2.1) * 0.02);

    // Owl head eerie swivel & glowing horror eyes pulse
    const isHooting = elapsed < hootUntil;
    owlHead.rotation.y = Math.sin(elapsed * 0.85) * 0.55;
    if (isHooting) {
      const pulse = 2.8 + Math.abs(Math.sin(elapsed * 10)) * 1.8;
      owlEyeMat.emissiveIntensity = pulse;
      owlEyeLight.intensity = 3.4;
      owlHead.rotation.x = -0.14;
    } else {
      const idleGlow = 1.9 + Math.sin(elapsed * 3.1) * 0.7;
      owlEyeMat.emissiveIntensity = idleGlow;
      owlEyeLight.intensity = 1.3 + Math.sin(elapsed * 3.1) * 0.45;
      owlHead.rotation.x = 0;
    }
  };

  const dispose = () => {
    if (nightAudioCtx && nightAudioCtx.state === "running") {
      void nightAudioCtx.suspend().catch(() => undefined);
    }
  };

  return { setTheme, howlWolf, hootOwl, playNightAmbience, update, dispose };
}

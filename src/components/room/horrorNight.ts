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
  setMuted: (muted: boolean) => void;
  playNightAmbience: () => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

let nightAudioCtx: AudioContext | null = null;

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

function playSoftNightBreeze(ctx: AudioContext, duration = 4.5, volume = 0.025): void {
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  for (let i = 0; i < sampleCount; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.996 * b0 + white * 0.08;
    b1 = 0.94 * b1 + white * 0.25;
    data[i] = (b0 + b1) * 0.16;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(240, ctx.currentTime);
  band.frequency.linearRampToValueAtTime(420, ctx.currentTime + duration * 0.5);
  band.frequency.linearRampToValueAtTime(210, ctx.currentTime + duration);
  band.Q.value = 2.4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.8);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  noise.connect(band);
  band.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
  noise.stop(ctx.currentTime + duration + 0.05);
}

/**
 * Natural multi-voice nocturnal crickets & soft night breeze chorus (no harsh tones).
 */
function playNightInsectsAudio(): void {
  const ctx = getNightAudio();
  if (!ctx) return;

  playSoftNightBreeze(ctx, 5.2, 0.028);

  const master = ctx.createGain();
  master.gain.value = 0.026;
  master.connect(ctx.destination);

  const now = ctx.currentTime;
  const phrases = [
    { start: 0.08, freq: 4280, pulses: 4, spacing: 0.058, amp: 0.85 },
    { start: 0.92, freq: 4160, pulses: 4, spacing: 0.056, amp: 0.72 },
    { start: 1.85, freq: 4340, pulses: 3, spacing: 0.06, amp: 0.68 },
    { start: 2.75, freq: 4240, pulses: 4, spacing: 0.057, amp: 0.8 },
    { start: 3.72, freq: 4120, pulses: 4, spacing: 0.059, amp: 0.62 },
  ];

  for (const ph of phrases) {
    for (let i = 0; i < ph.pulses; i++) {
      const t0 = now + ph.start + i * ph.spacing;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(ph.freq, t0);
      osc.frequency.linearRampToValueAtTime(ph.freq - 95, t0 + 0.042);

      // High harmonic shimmer typical of natural Gryllus field cricket wing-stridulation
      const overtone = ctx.createOscillator();
      overtone.type = "sine";
      overtone.frequency.setValueAtTime(ph.freq * 2, t0);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(ph.amp, t0 + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.044);

      const ovGain = ctx.createGain();
      ovGain.gain.value = 0.16;

      osc.connect(env);
      overtone.connect(ovGain);
      ovGain.connect(env);
      env.connect(master);

      osc.start(t0);
      overtone.start(t0);
      osc.stop(t0 + 0.048);
      overtone.stop(t0 + 0.048);
    }
  }
}

export function buildHorrorNight(
  scene: THREE.Scene,
  _hotspots: InteractiveHotspot[],
  trackers: NightTrackers,
): HorrorNightHandle {
  const { trackGeo, trackMat, trackTex, makeCanvasTexture } = trackers;

  const horrorGroup = new THREE.Group();
  scene.add(horrorGroup);

  // Haunting pale moon in upper-left midnight sky (fog-free so it stays luminous)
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
  moonSprite.position.set(-14.6, 6.2, -9.0);
  horrorGroup.add(moonSprite);

  // Drifting midnight ground mist layers
  const mistTex = trackTex(
    makeCanvasTexture(256, 256, (ctx) => {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
      grad.addColorStop(0, "rgba(186, 202, 224, 0.28)");
      grad.addColorStop(0.55, "rgba(148, 163, 184, 0.1)");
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
      opacity: 0.55,
      side: THREE.DoubleSide,
    }),
  );
  [
    [-3.4, 0.14, 1.5],
    [-2.8, 0.18, 0.1],
    [2.6, 0.14, -1.7],
    [0.1, 0.16, -2.5],
  ].forEach(([mx, my, mz], idx) => {
    const m = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 2.4)), mistMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(mx, my, mz);
    horrorGroup.add(m);
    mistPatches.push({ mesh: m, baseX: mx, phase: idx * 1.6 });
  });

  // Twisted night silhouette tree behind the left alley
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

  horrorGroup.visible = false;

  let active = false;
  let muted = false;
  let lastElapsed = 0;
  let lastInsectPlayTime = -10;

  const playNightAmbience = () => {
    if (!active || muted) return;
    if (lastElapsed - lastInsectPlayTime < 4.5) return;
    lastInsectPlayTime = lastElapsed;
    playNightInsectsAudio();
  };

  const setMuted = (nextMuted: boolean) => {
    muted = nextMuted;
    if (muted && nightAudioCtx && nightAudioCtx.state === "running") {
      void nightAudioCtx.suspend().catch(() => undefined);
    }
  };

  const setTheme = (theme: RoomTheme) => {
    active = theme === "night";
    horrorGroup.visible = active;
    if (!active && nightAudioCtx && nightAudioCtx.state === "running") {
      void nightAudioCtx.suspend().catch(() => undefined);
    }
  };

  const update = (elapsed: number) => {
    lastElapsed = elapsed;
    if (!active) return;

    // Gentle midnight mist drift
    for (const m of mistPatches) {
      m.mesh.position.x = m.baseX + Math.sin(elapsed * 0.26 + m.phase) * 0.45;
    }

    // Periodic calm night crickets & breeze once Web Audio is unlocked by user click
    if (!muted && elapsed > 1.5 && elapsed - lastInsectPlayTime >= 7.2) {
      if (nightAudioCtx && nightAudioCtx.state === "running") {
        lastInsectPlayTime = elapsed;
        playNightInsectsAudio();
      }
    }
  };

  const dispose = () => {
    if (nightAudioCtx && nightAudioCtx.state === "running") {
      void nightAudioCtx.suspend().catch(() => undefined);
    }
  };

  return { setTheme, setMuted, playNightAmbience, update, dispose };
}

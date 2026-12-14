import * as THREE from "three";
import type { InteractiveHotspot, RoomTheme } from "./buildRamenScene";

export interface BirdTrackers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

export interface WinterBirdHandle {
  setTheme: (theme: RoomTheme) => void;
  sing: () => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

export function playWinterBirdSong(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.03;

  // Warm open-air acoustic echo bus for natural outdoor morning depth
  const master = ctx.createGain();
  master.gain.value = 0.72;
  master.connect(ctx.destination);

  const delay = ctx.createDelay(0.4);
  delay.delayTime.value = 0.14;
  const echoFilter = ctx.createBiquadFilter();
  echoFilter.type = "lowpass";
  echoFilter.frequency.value = 2600;
  const echoGain = ctx.createGain();
  echoGain.gain.value = 0.28;
  delay.connect(echoFilter);
  echoFilter.connect(echoGain);
  echoGain.connect(delay);
  echoGain.connect(master);

  const scheduleSyllable = (
    startOffset: number,
    dur: number,
    fStart: number,
    fMid: number,
    fEnd: number,
    peakGain: number,
    trillHz = 0,
    trillDepth = 0,
  ) => {
    const t0 = now + startOffset;
    const tMid = t0 + dur * 0.45;
    const t1 = t0 + dur;

    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    osc.type = "sine";
    harm.type = "triangle";

    osc.frequency.setValueAtTime(fStart, t0);
    osc.frequency.exponentialRampToValueAtTime(fMid, tMid);
    osc.frequency.exponentialRampToValueAtTime(fEnd, t1);

    harm.frequency.setValueAtTime(fStart * 2, t0);
    harm.frequency.exponentialRampToValueAtTime(fMid * 2, tMid);
    harm.frequency.exponentialRampToValueAtTime(fEnd * 2, t1);

    if (trillHz > 0 && trillDepth > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = trillHz;
      lfoGain.gain.value = trillDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t1 + 0.02);
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peakGain, t0 + Math.min(0.028, dur * 0.22));
    env.gain.setValueAtTime(peakGain * 0.85, t1 - Math.min(0.035, dur * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, t1);

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.16;

    osc.connect(env);
    harm.connect(harmGain);
    harmGain.connect(env);

    env.connect(master);
    env.connect(delay);

    osc.start(t0);
    harm.start(t0);
    osc.stop(t1 + 0.02);
    harm.stop(t1 + 0.02);
  };

  // Three-phrase lyrical morning birdsong: soft greeting whistle -> warble trill -> bright soaring trill
  scheduleSyllable(0.0, 0.18, 2150, 2950, 3300, 0.065, 14, 45);
  scheduleSyllable(0.22, 0.14, 3150, 2750, 2450, 0.055);
  scheduleSyllable(0.42, 0.22, 2400, 3450, 3720, 0.072, 26, 130);

  scheduleSyllable(0.76, 0.34, 2950, 3650, 3200, 0.07, 34, 210);
  scheduleSyllable(1.16, 0.12, 3400, 3900, 3500, 0.055);

  scheduleSyllable(1.42, 0.2, 2650, 3300, 2850, 0.062, 18, 80);
  scheduleSyllable(1.66, 0.36, 2550, 3680, 4120, 0.076, 28, 150);
}

export function buildWinterBird(
  scene: THREE.Scene,
  hotspots: InteractiveHotspot[],
  trackers: BirdTrackers,
): WinterBirdHandle {
  const { trackGeo, trackMat } = trackers;

  const birdGroup = new THREE.Group();
  birdGroup.visible = false;
  scene.add(birdGroup);

  const slateMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 }));
  const breastMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.62 }));
  const bellyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68 }));
  const beakMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
  const eyeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x090b12, roughness: 0.15 }));

  const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 16, 14)), slateMat);
  body.scale.set(0.88, 0.88, 1.32);
  body.castShadow = true;
  birdGroup.add(body);

  const breast = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.072, 14, 12)), breastMat);
  breast.scale.set(0.92, 0.92, 1.05);
  breast.position.set(0, -0.012, 0.042);
  birdGroup.add(breast);

  const belly = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), bellyMat);
  belly.position.set(0, -0.028, 0.005);
  birdGroup.add(belly);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.072, 0.082);
  birdGroup.add(headGroup);

  const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 14, 12)), slateMat);
  headGroup.add(head);

  const upperBeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.015, 0.042, 8)), beakMat);
  upperBeak.rotation.x = Math.PI / 2;
  upperBeak.position.set(0, 0, 0.066);
  headGroup.add(upperBeak);

  const lowerBeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.011, 0.034, 8)), beakMat);
  lowerBeak.rotation.x = Math.PI / 2;
  lowerBeak.position.set(0, -0.008, 0.062);
  headGroup.add(lowerBeak);

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.011, 8, 8)), eyeMat);
    eye.position.set(side * 0.036, 0.012, 0.042);
    headGroup.add(eye);
  });

  const tail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.012, 0.14)), slateMat);
  tail.position.set(0, 0.015, -0.14);
  tail.rotation.x = 0.25;
  birdGroup.add(tail);

  const leftWing = new THREE.Group();
  leftWing.position.set(-0.068, 0.02, 0.01);
  const leftWingMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.014, 0.095)), slateMat);
  leftWingMesh.position.x = -0.085;
  leftWing.add(leftWingMesh);
  birdGroup.add(leftWing);

  const rightWing = new THREE.Group();
  rightWing.position.set(0.068, 0.02, 0.01);
  const rightWingMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.014, 0.095)), slateMat);
  rightWingMesh.position.x = 0.085;
  rightWing.add(rightWingMesh);
  birdGroup.add(rightWing);

  [-0.024, 0.024].forEach((fx) => {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.005, 0.004, 0.05, 6)), beakMat);
    leg.position.set(fx, -0.085, 0.01);
    birdGroup.add(leg);
  });

  birdGroup.scale.setScalar(1.42);

  // Perch coordinate directly on top edge of IFAJ'S RAMEN sign (-0.32, 3.81, -0.25)
  const perchPos = new THREE.Vector3(-0.18, 3.94, -0.25);
  let active = false;
  let singUntil = 0;
  let lastElapsed = 0;
  let lastAutoCycle = -1;

  [body, head, breast].forEach((m) => {
    hotspots.push({
      mesh: m,
      station: "overview",
      action: "bird",
      title: "Winter Robin · Click to Hear Sing",
    });
  });

  const sing = () => {
    if (!active) return;
    singUntil = lastElapsed + 2.2;
    playWinterBirdSong();
  };

  const setTheme = (theme: RoomTheme) => {
    active = theme === "day";
    birdGroup.visible = active;
    if (!active) {
      singUntil = 0;
    }
  };

  const update = (elapsed: number) => {
    lastElapsed = elapsed;
    if (!active) return;

    const cycleIndex = Math.floor(elapsed / 14);
    const cycle = elapsed % 14;

    if (cycle < 5.5) {
      const t = cycle / 5.5;
      const angle = t * Math.PI * 1.75;
      const fx = perchPos.x + Math.sin(angle) * 2.35;
      const fy = perchPos.y + 0.8 + Math.sin(t * Math.PI) * 0.95;
      const fz = perchPos.z + Math.cos(angle) * 1.75;
      birdGroup.position.set(fx, fy, fz);

      const dx = Math.cos(angle) * 2.35;
      const dz = -Math.sin(angle) * 1.75;
      birdGroup.rotation.set(0.12, Math.atan2(dx, dz), Math.sin(angle) * 0.25);

      const flap = Math.sin(elapsed * 22) * 0.85;
      leftWing.rotation.set(0, 0, flap);
      rightWing.rotation.set(0, 0, -flap);
      headGroup.rotation.y = 0;
    } else if (cycle < 7.0) {
      const t = (cycle - 5.5) / 1.5;
      const ease = 1 - Math.pow(1 - t, 3);
      const startFlight = new THREE.Vector3(
        perchPos.x + Math.sin(Math.PI * 1.75) * 2.35,
        perchPos.y + 0.8,
        perchPos.z + Math.cos(Math.PI * 1.75) * 1.75,
      );
      birdGroup.position.lerpVectors(startFlight, perchPos, ease);
      birdGroup.rotation.set(0.12 * (1 - ease), THREE.MathUtils.lerp(Math.PI * 0.25, 0.35, ease), 0);
      const flap = Math.sin(elapsed * 24) * (1 - ease) * 0.65;
      leftWing.rotation.set(0, ease * 0.22, flap + ease * 1.36);
      rightWing.rotation.set(0, -ease * 0.22, -flap - ease * 1.36);
    } else if (cycle < 12.6) {
      // Auto-sing softly when landing if audio context was unlocked by user
      if (cycle >= 7.2 && lastAutoCycle !== cycleIndex) {
        lastAutoCycle = cycleIndex;
        if (sharedAudioCtx && sharedAudioCtx.state === "running") {
          sing();
        }
      }
      const localT = cycle - 7.0;
      birdGroup.position.copy(perchPos);
      birdGroup.position.y += Math.abs(Math.sin(localT * 2.4)) * 0.01;
      birdGroup.rotation.set(0, 0.35, 0);
      leftWing.rotation.set(0, 0.22, 1.36);
      rightWing.rotation.set(0, -0.22, -1.36);
      headGroup.rotation.y = Math.sin(localT * 2.2) * 0.45;
      tail.rotation.x = 0.25 + Math.sin(localT * 4.5) * 0.12;
    } else {
      const t = (cycle - 12.6) / 1.4;
      const endTarget = new THREE.Vector3(perchPos.x, perchPos.y + 0.8, perchPos.z + 1.75);
      birdGroup.position.lerpVectors(perchPos, endTarget, t * t);
      birdGroup.rotation.set(-0.18, 0.1, 0);
      const flap = Math.sin(elapsed * 24) * 0.9;
      leftWing.rotation.set(0, 0, flap);
      rightWing.rotation.set(0, 0, -flap);
    }

    // Animate singing beak & chest bob when singing
    if (elapsed < singUntil) {
      const jaw = Math.abs(Math.sin(elapsed * 24)) * 0.35;
      lowerBeak.rotation.x = Math.PI / 2 + jaw;
      headGroup.rotation.x = -0.18;
    } else {
      lowerBeak.rotation.x = Math.PI / 2;
      headGroup.rotation.x = 0;
    }
  };

  const dispose = () => {
    if (sharedAudioCtx && sharedAudioCtx.state === "running") {
      void sharedAudioCtx.suspend().catch(() => undefined);
    }
  };

  return { setTheme, sing, update, dispose };
}

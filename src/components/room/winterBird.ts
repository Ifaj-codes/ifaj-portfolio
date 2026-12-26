import * as THREE from "three";
import type { InteractiveHotspot, RoomTheme } from "./buildRamenScene";

export interface BirdTrackers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

export interface WinterBirdHandle {
  setTheme: (theme: RoomTheme) => void;
  setMuted: (muted: boolean) => void;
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

  const now = ctx.currentTime + 0.02;
  // Melodic 5-note winter robin chirp phrase using gentle FM pitch glides
  const notes = [
    { start: 0.0, dur: 0.11, f1: 2450, f2: 3350, gain: 0.065 },
    { start: 0.14, dur: 0.09, f1: 2950, f2: 2600, gain: 0.055 },
    { start: 0.27, dur: 0.13, f1: 2600, f2: 3750, gain: 0.07 },
    { start: 0.45, dur: 0.1, f1: 3400, f2: 2850, gain: 0.05 },
    { start: 0.59, dur: 0.18, f1: 2700, f2: 3900, gain: 0.065 },
  ];

  for (const n of notes) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(n.f1, now + n.start);
    osc.frequency.exponentialRampToValueAtTime(n.f2, now + n.start + n.dur);

    amp.gain.setValueAtTime(0.0001, now + n.start);
    amp.gain.linearRampToValueAtTime(n.gain, now + n.start + 0.022);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now + n.start);
    osc.stop(now + n.start + n.dur + 0.02);
  }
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

  // Perch coordinate atop the right half of IFAJ'S RAMEN sign top rim, clear of lettering
  const perchPos = new THREE.Vector3(0.42, 3.89, -0.25);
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

  let muted = false;

  const sing = () => {
    if (!active || muted) return;
    singUntil = lastElapsed + 1.1;
    playWinterBirdSong();
  };

  const setMuted = (nextMuted: boolean) => {
    muted = nextMuted;
    if (muted && sharedAudioCtx && sharedAudioCtx.state === "running") {
      void sharedAudioCtx.suspend().catch(() => undefined);
    }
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

  return { setTheme, setMuted, sing, update, dispose };
}

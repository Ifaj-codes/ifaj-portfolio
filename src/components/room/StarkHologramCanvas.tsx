"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

export type StarkPersona = "jarvis" | "friday";
export type StarkState = "idle" | "listening" | "thinking" | "speaking" | "error";

interface StarkHologramCanvasProps {
  persona: StarkPersona;
  state: StarkState;
  analyserRef: MutableRefObject<AnalyserNode | null>;
  speechPulseRef: MutableRefObject<number>;
}

const PORTRAIT_LANDMARKS: Record<
  StarkPersona,
  {
    src: string;
    leftEye: [number, number];
    rightEye: [number, number];
    mouth: [number, number];
    primaryHex: string;
    accentHex: string;
    bgHex: string;
  }
> = {
  jarvis: {
    src: "/ai/jarvis-hologram.jpg",
    leftEye: [0.427, 1 - 0.346],
    rightEye: [0.58, 1 - 0.347],
    mouth: [0.503, 1 - 0.505],
    primaryHex: "#38bdf8",
    accentHex: "#0ea5e9",
    bgHex: "#030917",
  },
  friday: {
    src: "/ai/friday-hologram.jpg",
    leftEye: [0.426, 1 - 0.365],
    rightEye: [0.579, 1 - 0.363],
    mouth: [0.502, 1 - 0.534],
    primaryHex: "#c084fc",
    accentHex: "#ec4899",
    bgHex: "#090416",
  },
};

const VERTEX_SHADER = `
  varying vec2 vUv;
  varying float vRim;
  uniform float uTime;
  uniform float uMouthOpen;
  uniform vec2 uPointer;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle anatomical cylindrical curvature so bust reads volumetrically
    float curve = (uv.x - 0.5);
    pos.z += (1.0 - curve * curve * 4.0) * 0.14;

    // Subtle chest-rise breathing & slight speaker emphasis nod
    float breath = sin(uTime * 1.45) * 0.012;
    pos.y += breath * smoothstep(0.0, 0.7, 1.0 - uv.y);
    pos.z += sin(uTime * 2.2) * 0.015 * uMouthOpen * smoothstep(0.35, 0.75, uv.y);

    // Subtle responsive gaze parallax tilt
    pos.x += uPointer.x * 0.025 * (uv.y - 0.3);
    pos.y += uPointer.y * 0.018 * (uv.y - 0.3);

    vRim = abs(curve) * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  varying float vRim;

  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uBlink;
  uniform float uMouthOpen;
  uniform float uStateCode; // 0 idle, 1 listen, 2 think, 3 speak, 4 error
  uniform float uTransition;
  uniform vec2 uLeftEye;
  uniform vec2 uRightEye;
  uniform vec2 uMouth;
  uniform vec2 uPointer;
  uniform vec3 uPrimary;
  uniform vec3 uAccent;

  float eyeLidSample(vec2 uv, vec2 eyeCenter, float blink) {
    vec2 d = (uv - eyeCenter) / vec2(0.044, 0.024);
    float dist = dot(d, d);
    return smoothstep(1.15, 0.25, dist) * blink;
  }

  void main() {
    vec2 uv = vUv;

    // Micro eye-blink eyelid compression around exact eye coordinates
    float lMask = eyeLidSample(uv, uLeftEye, uBlink);
    float rMask = eyeLidSample(uv, uRightEye, uBlink);
    float eyeBlinkWeight = max(lMask, rMask);
    if (eyeBlinkWeight > 0.001) {
      float targetY = uv.y > uLeftEye.y ? uLeftEye.y + 0.012 : uLeftEye.y - 0.012;
      uv.y = mix(uv.y, targetY, eyeBlinkWeight * 0.78);
    }

    // Real-time audio-driven jaw drop & lip articulation
    vec2 md = (uv - uMouth) / vec2(0.068, 0.048);
    float mDist = length(md);
    float lowerJawWeight = smoothstep(1.35, 0.25, mDist) * smoothstep(uMouth.y + 0.018, uMouth.y - 0.045, uv.y);
    uv.y += lowerJawWeight * uMouthOpen * 0.016;

    // Subtle iris gaze micro-motion inside eye sockets
    vec2 gazeZoneL = smoothstep(0.032, 0.008, length(uv - uLeftEye)) * uPointer * 0.0025;
    vec2 gazeZoneR = smoothstep(0.032, 0.008, length(uv - uRightEye)) * uPointer * 0.0025;
    vec2 finalUv = clamp(uv - gazeZoneL - gazeZoneR, 0.002, 0.998);

    vec4 tex = texture2D(uMap, finalUv);
    // Gentle midtone/shadow lift so eye sockets, dark hair & tailored collar keep lifelike depth
    vec3 col = pow(tex.rgb, vec3(0.88)) * 1.06;

    // Bright natural corneal catchlights inside irises (hidden when eyes blink shut)
    float glintL = smoothstep(0.0055, 0.0, length(vUv - (uLeftEye + vec2(-0.005, 0.004))));
    float glintR = smoothstep(0.0055, 0.0, length(vUv - (uRightEye + vec2(-0.005, 0.004))));
    col += vec3(0.85, 0.94, 1.0) * max(glintL, glintR) * (1.0 - eyeBlinkWeight) * 0.35;

    // Eyelid shadow crease during blink
    col = mix(col, col * vec3(0.75, 0.71, 0.72), eyeBlinkWeight * 0.75);

    // Parted oral cavity shadow when speaking (authentic photographic mouth depth)
    vec2 openDelta = (vUv - vec2(uMouth.x, uMouth.y - uMouthOpen * 0.005)) / vec2(0.036 + uMouthOpen * 0.01, 0.004 + uMouthOpen * 0.018);
    float aperture = smoothstep(1.0, 0.28, dot(openDelta, openDelta)) * smoothstep(0.08, 0.35, uMouthOpen);
    col = mix(col, vec3(0.035, 0.025, 0.04), aperture * 0.92);

    // Preserve full tailored coat & shoulders (key only pitch-black backdrop above shoulder line)
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    float shoulderHalfW = mix(0.46, 0.16, smoothstep(0.02, 0.46, vUv.y));
    float insideTorso = smoothstep(0.46, 0.3, vUv.y) * smoothstep(shoulderHalfW + 0.06, shoulderHalfW - 0.04, abs(vUv.x - 0.5));
    float keyAlpha = max(smoothstep(0.015, 0.044, luma), insideTorso);
    float sideFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    float bottomFade = smoothstep(0.0, 0.07, vUv.y);
    float topFade = smoothstep(1.0, 0.94, vUv.y);

    // Clean studio skin fidelity with subtle outer-edge optical sheen
    float scan = 0.986 + 0.014 * sin(vUv.y * 320.0 + uTime * 3.2);
    vec3 holoTint = mix(uPrimary, uAccent, smoothstep(0.2, 0.85, vUv.y));
    float edgeHighlight = pow(clamp(vRim, 0.0, 1.0), 3.0) * (0.14 + 0.12 * uMouthOpen);

    // State-reactive projection beam
    float beam = 0.0;
    if (abs(uStateCode - 2.0) < 0.2) {
      float sweepY = fract(uTime * 0.65);
      beam = smoothstep(0.06, 0.0, abs(vUv.y - sweepY)) * 0.28;
    } else if (abs(uStateCode - 1.0) < 0.2) {
      beam = (0.08 + 0.08 * sin(uTime * 5.0)) * edgeHighlight;
    } else if (abs(uStateCode - 4.0) < 0.2) {
      holoTint = vec3(0.95, 0.25, 0.35);
      edgeHighlight *= 1.8;
    }

    vec3 finalRgb = col * scan + holoTint * (edgeHighlight + beam);
    float alpha = clamp(keyAlpha * sideFade * bottomFade * topFade * uTransition, 0.0, 1.0);

    gl_FragColor = vec4(finalRgb, alpha);
  }
`;

export function StarkHologramCanvas({
  persona,
  state,
  analyserRef,
  speechPulseRef,
}: StarkHologramCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<StarkState>(state);
  const personaRef = useRef<StarkPersona>(persona);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const texturesRef = useRef<Partial<Record<StarkPersona, THREE.Texture>>>({});
  const transitionStartRef = useRef<number>(0);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (personaRef.current !== persona) {
      personaRef.current = persona;
      transitionStartRef.current = performance.now();
    }
  }, [persona]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 260);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.02, 4.45);

    // Load both photorealistic bust textures cleanly up front for zero-lag switching
    const loadedTextures = texturesRef.current;
    const loader = new THREE.TextureLoader();
    (["jarvis", "friday"] as const).forEach((p) => {
      const tex = loader.load(PORTRAIT_LANDMARKS[p].src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      loadedTextures[p] = tex;
    });

    // Stark Industries dual-personality 3D AI Core strictly behind human bust
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.06, -1.35);
    scene.add(coreGroup);

    const ringGeoA = new THREE.TorusGeometry(1.36, 0.009, 10, 96);
    const ringMatA = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 });
    const ringA = new THREE.Mesh(ringGeoA, ringMatA);
    coreGroup.add(ringA);

    const ringGeoB = new THREE.TorusGeometry(1.62, 0.007, 8, 112);
    const ringMatB = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.18 });
    const ringB = new THREE.Mesh(ringGeoB, ringMatB);
    ringB.rotation.x = 0.45;
    coreGroup.add(ringB);

    // Circular 48-bar real-time frequency waveform around hologram core
    const barCount = 48;
    const barGeo = new THREE.BoxGeometry(0.022, 0.08, 0.022);
    const barMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.68 });
    const spectrumGroup = new THREE.Group();
    const bars: THREE.Mesh[] = [];
    for (let i = 0; i < barCount; i++) {
      const bar = new THREE.Mesh(barGeo, barMat);
      const ang = (i / barCount) * Math.PI * 2;
      bar.position.set(Math.cos(ang) * 1.56, Math.sin(ang) * 1.56, 0);
      bar.rotation.z = ang - Math.PI / 2;
      spectrumGroup.add(bar);
      bars.push(bar);
    }
    coreGroup.add(spectrumGroup);

    // Subtle rising holographic laboratory particles
    const pCount = 110;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 4.6;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 3.4;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.2 - 0.4;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.024, transparent: true, opacity: 0.55 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Holographic emitter base ring beneath chest bust
    const plinthRingGeo = new THREE.RingGeometry(0.62, 0.72, 48);
    const plinthRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.52,
    });
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.rotation.x = -Math.PI / 2;
    plinthRing.position.set(0, -1.24, 0.12);
    scene.add(plinthRing);

    // Live Animated Photorealistic Hologram Bust Mesh
    const initCfg = PORTRAIT_LANDMARKS[personaRef.current];
    const holoMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMap: { value: texturesRef.current[personaRef.current] ?? null },
        uTime: { value: 0 },
        uBlink: { value: 0 },
        uMouthOpen: { value: 0 },
        uStateCode: { value: 0 },
        uTransition: { value: 1 },
        uLeftEye: { value: new THREE.Vector2(...initCfg.leftEye) },
        uRightEye: { value: new THREE.Vector2(...initCfg.rightEye) },
        uMouth: { value: new THREE.Vector2(...initCfg.mouth) },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPrimary: { value: new THREE.Color(initCfg.primaryHex) },
        uAccent: { value: new THREE.Color(initCfg.accentHex) },
      },
    });
    materialRef.current = holoMat;

    const bustGeo = new THREE.PlaneGeometry(2.58, 2.58, 32, 32);
    const bustMesh = new THREE.Mesh(bustGeo, holoMat);
    bustMesh.position.set(0, -0.06, 0.26);
    scene.add(bustMesh);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      pointerRef.current = { x: Math.max(-1, Math.min(1, nx)), y: Math.max(-1, Math.min(1, ny)) };
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const freqData = new Uint8Array(64);
    let smoothMouth = 0;
    let smoothBlink = 0;
    let blinkStartAt = 1.8;
    let rafId = 0;
    const startMs = performance.now();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const t = (nowMs - startMs) * 0.001;

      const curPersona = personaRef.current;
      const curState = stateRef.current;
      const cfg = PORTRAIT_LANDMARKS[curPersona];

      // Read live audio energy (AnalyserNode FFT when MP3 plays, or modulated envelope fallback)
      let audioLevel = 0;
      const analyser = analyserRef.current;
      if (analyser && curState === "speaking") {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 2; i < 24; i++) sum += freqData[i];
        audioLevel = Math.min(1, (sum / (22 * 255)) * 2.4);
      } else if (curState === "speaking") {
        audioLevel = speechPulseRef.current;
      }

      smoothMouth = smoothMouth * 0.62 + audioLevel * 0.38;

      // Natural randomized eye blinking (smooth 150ms blink curve)
      if (t > blinkStartAt + 0.16) {
        blinkStartAt = t + 2.6 + Math.random() * 2.4;
      }
      const blinkElapsed = t - blinkStartAt;
      const blinkTarget =
        blinkElapsed >= 0 && blinkElapsed <= 0.16 ? Math.sin((blinkElapsed / 0.16) * Math.PI) : 0;
      smoothBlink = smoothBlink * 0.42 + blinkTarget * 0.58;

      // Smooth optical switch fade when swapping J.A.R.V.I.S. <-> F.R.I.D.A.Y.
      const switchElapsed = (nowMs - transitionStartRef.current) * 0.001;
      const transitionAlpha = transitionStartRef.current ? Math.min(1, switchElapsed / 0.42) : 1;

      const stateCode =
        curState === "listening"
          ? 1
          : curState === "thinking"
            ? 2
            : curState === "speaking"
              ? 3
              : curState === "error"
                ? 4
                : 0;

      // Sync uniforms & dual personality palettes cleanly
      const activeTex = texturesRef.current[curPersona];
      if (activeTex && holoMat.uniforms.uMap.value !== activeTex) {
        holoMat.uniforms.uMap.value = activeTex;
      }
      holoMat.uniforms.uTime.value = t;
      holoMat.uniforms.uBlink.value = smoothBlink;
      holoMat.uniforms.uMouthOpen.value = smoothMouth;
      holoMat.uniforms.uStateCode.value = stateCode;
      holoMat.uniforms.uTransition.value = transitionAlpha;
      holoMat.uniforms.uLeftEye.value.set(cfg.leftEye[0], cfg.leftEye[1]);
      holoMat.uniforms.uRightEye.value.set(cfg.rightEye[0], cfg.rightEye[1]);
      holoMat.uniforms.uMouth.value.set(cfg.mouth[0], cfg.mouth[1]);
      holoMat.uniforms.uPointer.value.lerp(new THREE.Vector2(pointerRef.current.x, pointerRef.current.y), 0.08);
      holoMat.uniforms.uPrimary.value.set(cfg.primaryHex);
      holoMat.uniforms.uAccent.value.set(cfg.accentHex);

      // Update core colors & kinematics per persona + AI state
      const speedMult = curState === "thinking" ? 3.2 : curState === "speaking" ? 1.8 : curState === "listening" ? 1.4 : 0.7;
      ringMatA.color.set(curState === "error" ? "#f43f5e" : cfg.primaryHex);
      ringMatB.color.set(curState === "error" ? "#fb7185" : cfg.accentHex);
      barMat.color.set(curState === "listening" ? cfg.accentHex : cfg.primaryHex);
      pMat.color.set(cfg.primaryHex);
      plinthRingMat.color.set(curState === "error" ? "#f43f5e" : cfg.primaryHex);

      ringA.rotation.z = t * 0.28 * speedMult;
      ringA.rotation.x = curPersona === "jarvis" ? Math.sin(t * 0.4) * 0.22 : 0.48 + Math.sin(t * 0.5) * 0.25;
      ringB.rotation.y = -t * 0.34 * speedMult;
      ringB.rotation.z = curPersona === "friday" ? t * 0.22 : Math.cos(t * 0.3) * 0.3;

      // Subtle living head motion & torso posture response
      bustMesh.rotation.y = pointerRef.current.x * 0.065 + Math.sin(t * 0.65) * 0.028;
      bustMesh.rotation.x = -pointerRef.current.y * 0.045 + (curState === "listening" ? 0.035 : 0);
      bustMesh.position.y = -0.06 + Math.sin(t * 1.45) * 0.015;

      // Animate 48 circular spectrum bars from real mic/speech FFT or idle harmonic wave
      spectrumGroup.rotation.z = curPersona === "jarvis" ? t * 0.06 : -t * 0.12;
      for (let i = 0; i < barCount; i++) {
        const fftVal =
          analyser && curState === "speaking"
            ? (freqData[i % 32] / 255) * 2.2
            : curState === "speaking"
              ? smoothMouth * (0.65 + 0.5 * Math.abs(Math.sin(t * 9 + i * 0.45)))
              : curState === "listening"
                ? 0.28 + 0.45 * Math.abs(Math.sin(t * 6.5 + i * 0.35))
                : curState === "thinking"
                  ? 0.25 + 0.55 * Math.pow(Math.max(0, Math.sin(t * 5 - i * 0.25)), 2)
                  : 0.12 + 0.1 * Math.sin(t * 2 + i * 0.4);
        bars[i].scale.y = Math.max(0.25, 0.35 + fftVal * 2.8);
      }

      // Gentle upward holographic particle drift
      const posAttr = pGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pCount; i++) {
        let py = posAttr.getY(i) + 0.004 * speedMult;
        if (py > 1.7) py = -1.7;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

      plinthRing.scale.setScalar(1 + smoothMouth * 0.06 + Math.sin(t * 2.2) * 0.015);
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      ringGeoA.dispose();
      ringMatA.dispose();
      ringGeoB.dispose();
      ringMatB.dispose();
      barGeo.dispose();
      barMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      plinthRingGeo.dispose();
      plinthRingMat.dispose();
      bustGeo.dispose();
      holoMat.dispose();
      Object.values(loadedTextures).forEach((tx) => tx?.dispose());
      renderer.dispose();
    };
  }, [analyserRef, speechPulseRef]);

  return (
    <div
      ref={mountRef}
      className="relative h-full w-full select-none"
      aria-label={persona === "jarvis" ? "JARVIS holographic projection" : "FRIDAY holographic projection"}
    />
  );
}

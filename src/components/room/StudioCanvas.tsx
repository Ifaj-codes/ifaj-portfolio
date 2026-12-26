"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  LayoutList,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  buildRamenScene,
  STATION_PRESETS,
  type AnimeCharacter,
  type RamenSceneHandle,
  type RoomTheme,
  type StationId,
} from "./buildRamenScene";
import { DrinkFridgeModal } from "./DrinkFridgeModal";
import { IfajOsOverlay, type OsTab } from "./IfajOsOverlay";
import { StarkLabOverlay } from "./StarkLabOverlay";
import { TOUR_CHAPTERS } from "./tourWaypoints";
import { PROFILE } from "@/data/portfolio";

interface StudioCanvasProps {
  onSwitch2D: (target?: { section?: "work" | "stack"; projectSlug?: string; startTour2D?: boolean }) => void;
}

export function StudioCanvas({ onSwitch2D }: StudioCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<RamenSceneHandle | null>(null);
  const bloomRef = useRef<UnrealBloomPass | null>(null);
  const tweenRef = useRef<{
    active: boolean;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endTarget: THREE.Vector3;
    progress: number;
  } | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const tourRef = useRef<{
    active: boolean;
    paused: boolean;
    chapterIdx: number;
    elapsed: number;
    entryPos: THREE.Vector3;
    entryLook: THREE.Vector3;
  }>({
    active: false,
    paused: false,
    chapterIdx: 0,
    elapsed: 0,
    entryPos: new THREE.Vector3(),
    entryLook: new THREE.Vector3(),
  });

  const [roomTheme, setRoomTheme] = useState<RoomTheme>("night");
  const [activeStation, setActiveStation] = useState<StationId>("overview");
  const [osOpen, setOsOpen] = useState(false);
  const [osTab, setOsTab] = useState<OsTab>("projects");
  const [fridgeOpen, setFridgeOpen] = useState(false);
  const [fridgeFilter, setFridgeFilter] = useState<"All" | "Projects" | "Frontend" | "Backend">("All");
  const [chatOpen, setChatOpen] = useState(false);
  const [speaker, setSpeaker] = useState<AnimeCharacter>("jarvis");
  const [hoverLabel, setHoverLabel] = useState<{ text: string; x: number; y: number } | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [ambientMuted, setAmbientMuted] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourChapterIdx, setTourChapterIdx] = useState(0);
  const [tourPaused, setTourPaused] = useState(false);
  const [studioToast, setStudioToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showEasterEggToast = useCallback((kind: "ramen" | "bird") => {
    const messages =
      kind === "ramen"
        ? [
            "Broth report: Zero bugs in the bowl, 100% typed TypeScript.",
            "Chef's note: Fresh Next.js 16 & PostgreSQL broth simmering gently.",
            "Fortune cookie: Your next pull request merges cleanly on first CI run.",
          ]
        : [
            "Winter Robin chirps: Index your foreign keys and keep functions small!",
            "Morning sky note: Clean commits beat flashy boilerplate every time.",
          ];
    const pick = messages[Math.floor(Math.random() * messages.length)];
    setStudioToast(pick);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setStudioToast(null), 3800);
  }, []);

  const onSwitch2DRef = useRef(onSwitch2D);
  const roomThemeRef = useRef<RoomTheme>(roomTheme);
  const ambientMutedRef = useRef(ambientMuted);

  useEffect(() => {
    onSwitch2DRef.current = onSwitch2D;
    roomThemeRef.current = roomTheme;
    ambientMutedRef.current = ambientMuted;
  }, [onSwitch2D, roomTheme, ambientMuted]);

  const stopTour = useCallback(() => {
    tourRef.current.active = false;
    tourRef.current.paused = false;
    setTourActive(false);
    setTourPaused(false);
  }, []);

  const beginTourChapter = (index: number) => {
    const safeIdx = ((index % TOUR_CHAPTERS.length) + TOUR_CHAPTERS.length) % TOUR_CHAPTERS.length;
    const chapter = TOUR_CHAPTERS[safeIdx];
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (tweenRef.current) tweenRef.current.active = false;
    if (cam && ctrl) {
      tourRef.current.entryPos.copy(cam.position);
      tourRef.current.entryLook.copy(ctrl.target);
    }
    tourRef.current.chapterIdx = safeIdx;
    tourRef.current.elapsed = 0;
    tourRef.current.paused = false;
    tourRef.current.active = true;
    setTourChapterIdx(safeIdx);
    setActiveStation(chapter.station);
    if (chapter.theme !== roomThemeRef.current) {
      roomThemeRef.current = chapter.theme;
      setRoomTheme(chapter.theme);
      if (!ambientMutedRef.current) {
        setTimeout(() => {
          if (chapter.theme === "day") handleRef.current?.singBird();
          else handleRef.current?.playNightAmbience();
        }, 120);
      }
    }
    setTourPaused(false);
    setTourActive(true);
  };

  const toggleTourPause = () => {
    if (!tourRef.current.active) return;
    const nextPaused = !tourRef.current.paused;
    tourRef.current.paused = nextPaused;
    setTourPaused(nextPaused);
  };

  const focusStation = useCallback(
    (
      station: StationId,
      mode?: {
        osTab?: OsTab;
        chatSpeaker?: AnimeCharacter;
        fridgeFilter?: "All" | "Projects" | "Frontend" | "Backend";
      },
    ) => {
      stopTour();
      setActiveStation(station);
      const cam = cameraRef.current;
      const ctrl = controlsRef.current;
      const preset = STATION_PRESETS[station];
      if (cam && ctrl && preset) {
        tweenRef.current = {
          active: true,
          startPos: cam.position.clone(),
          endPos: new THREE.Vector3(...preset.cameraPos),
          startTarget: ctrl.target.clone(),
          endTarget: new THREE.Vector3(...preset.lookAt),
          progress: 0,
        };
      }

      if (mode?.chatSpeaker) {
        setTourActive(false);
        setOsOpen(false);
        setFridgeOpen(false);
        setSpeaker(mode.chatSpeaker);
        setTimeout(() => setChatOpen(true), 320);
      } else if (mode?.fridgeFilter) {
        setTourActive(false);
        setChatOpen(false);
        setOsOpen(false);
        handleRef.current?.setTalkingSpeaker(null);
        setFridgeFilter(mode.fridgeFilter);
        setTimeout(() => setFridgeOpen(true), 320);
      } else if (mode?.osTab) {
        setTourActive(false);
        setChatOpen(false);
        setFridgeOpen(false);
        handleRef.current?.setTalkingSpeaker(null);
        setOsTab(mode.osTab);
        setTimeout(() => setOsOpen(true), 360);
      }
    },
    [stopTour],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      queueMicrotask(() => setWebglUnsupported(true));
      return;
    }

    const width = container.clientWidth;
    const height = Math.max(container.clientHeight, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(...STATION_PRESETS.overview.cameraPos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.target.set(...STATION_PRESETS.overview.lookAt);
    controls.minDistance = 1.6;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controlsRef.current = controls;

    const ramenShop = buildRamenScene();
    handleRef.current = ramenShop;

    // Post-processing pipeline for realistic neon bloom + filmic output
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(ramenShop.scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.42, 0.52, 0.8);
    bloomRef.current = bloomPass;
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const isObjectVisible = (obj: THREE.Object3D): boolean => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    };

    const getHit = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = ramenShop.hotspots.map((h) => h.mesh).filter(isObjectVisible);
      const hits = raycaster.intersectObjects(targets, true);
      for (const hit of hits) {
        if (!isObjectVisible(hit.object)) continue;
        let cur: THREE.Object3D | null = hit.object;
        while (cur) {
          const matched = ramenShop.hotspots.find((h) => h.mesh === cur);
          if (matched) return matched;
          cur = cur.parent;
        }
      }
      return null;
    };

    let nightAudioUnlocked = false;
    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
      if (tourRef.current.active) {
        tourRef.current.active = false;
        tourRef.current.paused = false;
        setTourActive(false);
        setTourPaused(false);
      }
      if (!nightAudioUnlocked) {
        nightAudioUnlocked = true;
        ramenShop.playNightAmbience();
      }
    };

    const onWheel = () => {
      if (tourRef.current.active) {
        tourRef.current.active = false;
        tourRef.current.paused = false;
        setTourActive(false);
        setTourPaused(false);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = getHit(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? "pointer" : "grab";
      if (hit) {
        setHoverLabel({ text: hit.title, x: e.clientX, y: e.clientY });
      } else {
        setHoverLabel(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (moved > 6) return;
      const hit = getHit(e.clientX, e.clientY);
      if (!hit) return;
      if (hit.action === "chat") {
        focusStation(hit.station, { chatSpeaker: hit.speaker ?? "jarvis" });
      } else if (hit.action === "bird") {
        ramenShop.singBird();
        showEasterEggToast("bird");
      } else if (hit.action === "ramen") {
        showEasterEggToast("ramen");
      } else if (hit.action === "fridge") {
        focusStation(hit.station, { fridgeFilter: hit.fridgeFilter ?? "All" });
      } else {
        focusStation(hit.station, { osTab: hit.osTab ?? "projects" });
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;

    const scratchStartPos = new THREE.Vector3();
    const scratchEndPos = new THREE.Vector3();
    const scratchStartLook = new THREE.Vector3();
    const scratchEndLook = new THREE.Vector3();

    let firstFrameDone = false;
    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      const tour = tourRef.current;
      if (tour.active && !tour.paused) {
        const ch = TOUR_CHAPTERS[tour.chapterIdx];
        if (!ch) {
          tour.active = false;
          queueMicrotask(() => {
            setTourActive(false);
            setTourPaused(false);
          });
        } else {
          tour.elapsed += Math.min(delta, 0.05);
          const blendSec = Math.min(1.05, ch.durationSec * 0.24);
          const smooth = (t: number) => t * t * (3 - 2 * t);

          scratchStartPos.set(...ch.startPos);
          scratchStartLook.set(...ch.startLook);

          if (tour.elapsed < blendSec) {
            const k = smooth(Math.min(1, tour.elapsed / blendSec));
            camera.position.lerpVectors(tour.entryPos, scratchStartPos, k);
            controls.target.lerpVectors(tour.entryLook, scratchStartLook, k);
          } else {
            const span = Math.max(0.1, ch.durationSec - blendSec);
            const u = Math.min(1, (tour.elapsed - blendSec) / span);
            if (ch.orbit360) {
              const offsetX = ch.startPos[0] - ch.startLook[0];
              const offsetZ = ch.startPos[2] - ch.startLook[2];
              const baseR = Math.hypot(offsetX, offsetZ);
              const baseAngle = Math.atan2(offsetX, offsetZ);
              const angle = baseAngle - u * Math.PI * 2;
              const radius = baseR + Math.sin(u * Math.PI) * 0.45;
              const y = ch.startPos[1] + Math.sin(u * Math.PI) * 0.52;
              camera.position.set(
                ch.startLook[0] + Math.sin(angle) * radius,
                y,
                ch.startLook[2] + Math.cos(angle) * radius,
              );
              controls.target.copy(scratchStartLook);
            } else {
              const k = smooth(u);
              scratchEndPos.set(...ch.endPos);
              scratchEndLook.set(...ch.endLook);
              camera.position.lerpVectors(scratchStartPos, scratchEndPos, k);
              controls.target.lerpVectors(scratchStartLook, scratchEndLook, k);
            }
          }

          if (tour.elapsed >= ch.durationSec) {
            const nextIdx = tour.chapterIdx + 1;
            if (nextIdx >= TOUR_CHAPTERS.length) {
              tour.active = false;
              queueMicrotask(() => {
                setTourActive(false);
                setTourPaused(false);
                setActiveStation("overview");
                onSwitch2DRef.current({ startTour2D: true });
              });
            } else {
              tour.chapterIdx = nextIdx;
              tour.elapsed = 0;
              tour.entryPos.copy(camera.position);
              tour.entryLook.copy(controls.target);
              const nextChapter = TOUR_CHAPTERS[nextIdx];
              const themeChanged = nextChapter.theme !== roomThemeRef.current;
              if (themeChanged) {
                roomThemeRef.current = nextChapter.theme;
              }
              queueMicrotask(() => {
                setTourChapterIdx(nextIdx);
                setActiveStation(nextChapter.station);
                if (themeChanged) {
                  setRoomTheme(nextChapter.theme);
                  if (!ambientMutedRef.current) {
                    if (nextChapter.theme === "day") ramenShop.singBird();
                    else ramenShop.playNightAmbience();
                  }
                }
              });
            }
          }
        }
      } else if (tweenRef.current && tweenRef.current.active) {
        const tw = tweenRef.current;
        tw.progress = Math.min(1, tw.progress + delta * 1.45);
        const ease = 1 - Math.pow(1 - tw.progress, 3);
        camera.position.lerpVectors(tw.startPos, tw.endPos, ease);
        controls.target.lerpVectors(tw.startTarget, tw.endTarget, ease);
        if (tw.progress >= 1) tw.active = false;
      }

      controls.update();
      ramenShop.update(elapsed, delta);
      composer.render();
      if (!firstFrameDone) {
        firstFrameDone = true;
        queueMicrotask(() => setSceneReady(true));
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("wheel", onWheel);
      controls.dispose();
      ramenShop.dispose();
      bloomPass.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [focusStation, showEasterEggToast]);

  useEffect(() => {
    handleRef.current?.setTheme(roomTheme);
    if (bloomRef.current) {
      bloomRef.current.strength = roomTheme === "night" ? 0.42 : 0.08;
    }
  }, [roomTheme]);

  useEffect(() => {
    handleRef.current?.setAmbientMuted(ambientMuted);
  }, [ambientMuted]);

  if (webglUnsupported) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <p className="text-base font-semibold">3D WebGL unavailable on this browser context.</p>
        <button
          type="button"
          onClick={() => onSwitch2D()}
          className="mt-4 rounded-lg px-4 py-2 text-sm font-medium"
          style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
        >
          Open Classic 2D Portfolio
        </button>
      </div>
    );
  }

  const isNight = roomTheme === "night";
  const glassStyle = isNight
    ? {
        backgroundColor: "rgba(20, 17, 22, 0.78)",
        borderColor: "rgba(255, 240, 224, 0.12)",
        color: "#faf5ee",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
      }
    : {
        backgroundColor: "rgba(253, 250, 244, 0.93)",
        borderColor: "rgba(87, 69, 52, 0.14)",
        color: "#1c1917",
        boxShadow: "0 10px 26px rgba(45, 33, 22, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
      };
  const subTextColor = isNight ? "rgba(231, 222, 211, 0.68)" : "rgba(68, 60, 52, 0.72)";
  const hairlineDivider = isNight ? "rgba(255, 240, 224, 0.14)" : "rgba(68, 60, 52, 0.14)";
  const warmAccentBg = isNight ? "rgba(251, 191, 36, 0.14)" : "rgba(234, 88, 12, 0.1)";
  const warmAccentText = isNight ? "#fcd34d" : "#c2410c";
  const blurClass = isNight ? "backdrop-blur-xl" : "backdrop-blur-md";

  return (
    <div className="relative h-screen w-screen overflow-hidden select-none">
      {/* Fullscreen WebGL 3D Canvas */}
      <div ref={containerRef} className="h-full w-full" />

      {/* Smooth 3D Initialization Overlay */}
      {!sceneReady && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3.5 transition-opacity duration-300"
          style={{ backgroundColor: isNight ? "#110f14" : "#f5efe6", color: isNight ? "#faf5ee" : "#1c1917" }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl text-xs font-semibold shadow-sm"
              style={{ backgroundColor: warmAccentBg, color: warmAccentText }}
            >
              NI
            </span>
            <div>
              <p className="text-sm font-semibold tracking-tight">Ifaj&apos;s Ramen</p>
              <p className="text-[11px]" style={{ color: subTextColor }}>
                Opening studio...
              </p>
            </div>
          </div>
          <div
            className="h-1 w-40 overflow-hidden rounded-full"
            style={{ backgroundColor: isNight ? "rgba(255,255,255,0.1)" : "rgba(28,25,23,0.1)" }}
          >
            <div
              className="h-full w-2/3 animate-pulse rounded-full"
              style={{ backgroundColor: isNight ? "#fbbf24" : "#ea580c" }}
            />
          </div>
        </div>
      )}

      {/* Top HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 p-3 sm:p-5">
        <div
          className={`pointer-events-auto flex items-center gap-2.5 rounded-2xl border py-1.5 pr-3.5 pl-1.5 ${blurClass}`}
          style={glassStyle}
        >
          <span
            className="grid h-8 w-8 place-items-center rounded-xl text-xs font-bold tracking-tight"
            style={{
              backgroundColor: warmAccentBg,
              color: warmAccentText,
            }}
          >
            NI
          </span>
          <div className="leading-tight">
            <p className="text-xs font-semibold tracking-tight">{PROFILE.name}</p>
            <p className="hidden text-[10.5px] sm:block" style={{ color: subTextColor }}>
              Ifaj&apos;s Ramen · Portfolio Studio
            </p>
          </div>
        </div>

        <div
          className={`pointer-events-auto flex flex-wrap items-center gap-1 rounded-2xl border p-1 ${blurClass}`}
          style={glassStyle}
        >
          <button
            type="button"
            onClick={() => focusStation("ramenChat", { chatSpeaker: speaker })}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all hover:opacity-90"
            style={{
              backgroundColor: warmAccentBg,
              color: warmAccentText,
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Stark AI</span>
          </button>

          <span className="h-4 w-px" style={{ backgroundColor: hairlineDivider }} aria-hidden="true" />

          <button
            type="button"
            onClick={() => onSwitch2D()}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-opacity hover:opacity-75"
          >
            <LayoutList className="h-3.5 w-3.5" />
            <span>2D</span>
          </button>

          <Link
            href="/cv"
            className="inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-opacity hover:opacity-75"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>CV</span>
          </Link>

          <span className="h-4 w-px" style={{ backgroundColor: hairlineDivider }} aria-hidden="true" />

          <button
            type="button"
            onClick={() => {
              const nextMuted = !ambientMuted;
              setAmbientMuted(nextMuted);
              handleRef.current?.setAmbientMuted(nextMuted);
              if (!nextMuted) {
                if (roomTheme === "day") handleRef.current?.singBird();
                else handleRef.current?.playNightAmbience();
              }
            }}
            aria-label={ambientMuted ? "Unmute ambient audio" : "Mute ambient audio"}
            title={ambientMuted ? "Unmute bird & crickets" : "Mute ambient sound"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl transition-opacity hover:opacity-75"
          >
            {ambientMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              const nextTheme = roomTheme === "night" ? "day" : "night";
              setHoverLabel(null);
              setRoomTheme(nextTheme);
              if (nextTheme === "day") {
                setTimeout(() => handleRef.current?.singBird(), 60);
              } else {
                setTimeout(() => handleRef.current?.playNightAmbience(), 60);
              }
            }}
            aria-label="Toggle 3D lighting mode"
            title={isNight ? "Switch to Day View" : "Switch to Night View"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl transition-opacity hover:opacity-75"
          >
            {isNight ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </header>

      {/* Cute Ramen Bowl / Morning Bird Fortune Toast */}
      {studioToast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center px-4 sm:top-20"
        >
          <div
            className={`inline-flex max-w-md items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-medium shadow-xl ${blurClass}`}
            style={glassStyle}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: warmAccentText }} />
            <span>{studioToast}</span>
          </div>
        </div>
      )}

      {/* Bottom Stack: Guided 360° Tour HUD + Preset Navigation Dock */}
      {!chatOpen && !osOpen && !fridgeOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2 px-3">
          {tourActive && TOUR_CHAPTERS[tourChapterIdx] && (
            <aside aria-label="Guided 3D tour controls" className="flex w-full justify-center">
              <div
                className={`pointer-events-auto w-full max-w-md rounded-3xl border p-4 shadow-2xl ${blurClass}`}
                style={glassStyle}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        style={{ backgroundColor: warmAccentBg, color: warmAccentText }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: warmAccentText }}
                        />
                        Step {tourChapterIdx + 1} of {TOUR_CHAPTERS.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const nextTheme = isNight ? "day" : "night";
                          setRoomTheme(nextTheme);
                          if (!ambientMuted) {
                            if (nextTheme === "day") handleRef.current?.singBird();
                            else handleRef.current?.playNightAmbience();
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-85"
                        style={{
                          backgroundColor: isNight ? "rgba(255, 255, 255, 0.08)" : "rgba(28, 25, 23, 0.06)",
                          color: subTextColor,
                        }}
                        title="Toggle Day / Night lighting"
                      >
                        {isNight ? <Moon className="h-2.5 w-2.5" /> : <Sun className="h-2.5 w-2.5" />}
                        {isNight ? "Night" : "Day View"}
                      </button>
                    </div>
                    <h2 className="mt-1.5 truncate text-sm font-semibold tracking-tight">
                      {TOUR_CHAPTERS[tourChapterIdx].title}
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed" style={{ color: subTextColor }}>
                      {TOUR_CHAPTERS[tourChapterIdx].subtitle}
                    </p>
                  </div>
                  {TOUR_CHAPTERS[tourChapterIdx].actionLabel && TOUR_CHAPTERS[tourChapterIdx].actionMode && (
                    <button
                      type="button"
                      onClick={() => {
                        const mode = TOUR_CHAPTERS[tourChapterIdx].actionMode;
                        if (mode?.switchTo2DTour) {
                          stopTour();
                          onSwitch2D({ startTour2D: true });
                          return;
                        }
                        focusStation(TOUR_CHAPTERS[tourChapterIdx].station, mode);
                      }}
                      className="shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: isNight ? "#faf3e8" : "#1c1917",
                        color: isNight ? "#1c1917" : "#faf7f2",
                      }}
                    >
                      {TOUR_CHAPTERS[tourChapterIdx].actionLabel}
                    </button>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-center gap-1.5" role="tablist" aria-label="Tour stops">
                  {TOUR_CHAPTERS.map((chapter, idx) => {
                    const activeDot = idx === tourChapterIdx;
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        onClick={() => beginTourChapter(idx)}
                        aria-label={`Jump to tour stop ${idx + 1}: ${chapter.title}`}
                        className="h-1.5 rounded-full transition-all duration-300"
                        style={{
                          width: activeDot ? "1.75rem" : "0.5rem",
                          backgroundColor: activeDot
                            ? warmAccentText
                            : idx < tourChapterIdx
                              ? isNight
                                ? "rgba(252, 211, 77, 0.42)"
                                : "rgba(194, 65, 12, 0.35)"
                              : isNight
                                ? "rgba(255, 255, 255, 0.16)"
                                : "rgba(28, 25, 23, 0.15)",
                        }}
                      />
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => beginTourChapter(tourChapterIdx - 1)}
                      aria-label="Previous tour stop"
                      className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl border px-2 text-xs font-medium transition-opacity hover:opacity-80 sm:px-2.5"
                      style={{ borderColor: hairlineDivider }}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={toggleTourPause}
                      aria-label={tourPaused ? "Resume guided tour" : "Pause guided tour"}
                      className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl border px-2 text-xs font-medium transition-opacity hover:opacity-80 sm:px-2.5"
                      style={{ borderColor: hairlineDivider }}
                    >
                      {tourPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                      {tourPaused ? "Resume" : "Pause"}
                    </button>
                    <button
                      type="button"
                      onClick={() => beginTourChapter(tourChapterIdx + 1)}
                      aria-label="Next tour stop"
                      className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl border px-2 text-xs font-medium transition-opacity hover:opacity-80 sm:px-2.5"
                      style={{ borderColor: hairlineDivider }}
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        stopTour();
                        onSwitch2D({ startTour2D: true });
                      }}
                      className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 text-xs font-medium transition-opacity hover:opacity-80"
                      style={{ borderColor: hairlineDivider }}
                    >
                      <LayoutList className="h-3 w-3" />
                      Tour 2D
                    </button>
                    <button
                      type="button"
                      onClick={stopTour}
                      className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-xs font-medium transition-opacity hover:opacity-75"
                      style={{ color: subTextColor }}
                    >
                      <Square className="h-2.5 w-2.5" />
                      End Tour
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* Bottom Camera Preset Navigation Dock */}
          <nav aria-label="3D ramen shop navigation" className="flex w-full justify-center">
            <div
              className={`pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border p-1.5 ${blurClass}`}
              style={glassStyle}
            >
              <button
                type="button"
                onClick={() => {
                  if (tourActive) {
                    stopTour();
                    return;
                  }
                  beginTourChapter(0);
                }}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: tourActive ? (isNight ? "#f59e0b" : "#c2410c") : warmAccentBg,
                  color: tourActive ? (isNight ? "#1c1917" : "#ffffff") : warmAccentText,
                }}
              >
                {tourActive ? <Square className="h-2.5 w-2.5" /> : <Compass className="h-3.5 w-3.5" />}
                {tourActive ? "Stop" : "Tour"}
              </button>

              <span
                className="mx-0.5 hidden h-4 w-px sm:inline-block"
                style={{ backgroundColor: hairlineDivider }}
                aria-hidden="true"
              />

              {(
                [
                  { id: "overview", label: "Overview" },
                  { id: "projects", label: "Projects", fridgeFilter: "All" as const },
                  { id: "about", label: "About", osTab: "about" as OsTab },
                  { id: "credentials", label: "Certificates", osTab: "credentials" as OsTab },
                  { id: "contact", label: "Contact", osTab: "contact" as OsTab },
                ] as const
              ).map((btn) => {
                const active = activeStation === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() =>
                      focusStation(
                        btn.id,
                        "fridgeFilter" in btn
                          ? { fridgeFilter: btn.fridgeFilter }
                          : "osTab" in btn
                            ? { osTab: btn.osTab }
                            : undefined,
                      )
                    }
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-all hover:opacity-90"
                    style={{
                      backgroundColor: active ? (isNight ? "#faf3e8" : "#1c1917") : "transparent",
                      color: active
                        ? isNight
                          ? "#1c1917"
                          : "#faf7f2"
                        : isNight
                          ? "rgba(250, 245, 238, 0.86)"
                          : "rgba(28, 25, 23, 0.84)",
                      boxShadow: active ? "0 2px 8px rgba(0,0,0,0.18)" : "none",
                    }}
                  >
                    {btn.id === "overview" && <RotateCcw className="h-3 w-3" />}
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* Hover Tooltip */}
      {hoverLabel && !osOpen && !chatOpen && !fridgeOpen && (
        <div
          className="pointer-events-none fixed z-40 rounded-xl border px-3 py-1.5 text-[11.5px] font-medium shadow-lg backdrop-blur-md"
          style={{
            left: hoverLabel.x + 14,
            top: hoverLabel.y - 30,
            backgroundColor: isNight ? "rgba(22, 19, 24, 0.9)" : "rgba(253, 250, 244, 0.96)",
            color: isNight ? "#faf5ee" : "#1c1917",
            borderColor: hairlineDivider,
          }}
        >
          {hoverLabel.text}
        </div>
      )}

      {/* Chilled Drink Fridge Modal (Opens 2D Page per Drink) */}
      <DrinkFridgeModal
        key={fridgeOpen ? fridgeFilter : "closed"}
        open={fridgeOpen}
        initialFilter={fridgeFilter}
        onClose={() => {
          setFridgeOpen(false);
          focusStation("overview");
        }}
        onOpenDrink2D={(drink) => {
          setFridgeOpen(false);
          onSwitch2D({ section: drink.targetSection, projectSlug: drink.projectSlug });
        }}
      />

      {/* Stark Industries AI Laboratory */}
      <StarkLabOverlay
        open={chatOpen}
        speaker={speaker}
        onSpeakerChange={setSpeaker}
        onTalkingChange={(who) => handleRef.current?.setTalkingSpeaker(who)}
        onClose={() => {
          setChatOpen(false);
          handleRef.current?.setTalkingSpeaker(null);
          focusStation("overview");
        }}
      />

      {/* Interactive Portfolio Window */}
      <IfajOsOverlay
        open={osOpen}
        activeTab={osTab}
        onTabChange={setOsTab}
        onClose={() => {
          setOsOpen(false);
          focusStation("overview");
        }}
        onSwitch2D={() => {
          setOsOpen(false);
          onSwitch2D();
        }}
      />
    </div>
  );
}

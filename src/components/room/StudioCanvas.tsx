"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FileText, LayoutList, Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import {
  buildStudioScene,
  STATION_PRESETS,
  type RoomTheme,
  type StationId,
  type StudioSceneHandle,
} from "./buildStudioScene";
import { IfajOsOverlay, type OsTab } from "./IfajOsOverlay";
import { PROFILE } from "@/data/portfolio";

interface StudioCanvasProps {
  onSwitch2D: () => void;
}

export function StudioCanvas({ onSwitch2D }: StudioCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<StudioSceneHandle | null>(null);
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

  const [roomTheme, setRoomTheme] = useState<RoomTheme>("studio");
  const [activeStation, setActiveStation] = useState<StationId>("overview");
  const [osOpen, setOsOpen] = useState(false);
  const [osTab, setOsTab] = useState<OsTab>("projects");
  const [hoverLabel, setHoverLabel] = useState<{ text: string; x: number; y: number } | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const focusStation = (station: StationId, openOsAfter?: OsTab) => {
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
    if (openOsAfter) {
      setOsTab(openOsAfter);
      setTimeout(() => setOsOpen(true), 420);
    }
  };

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50,
    );
    camera.position.set(...STATION_PRESETS.overview.cameraPos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(...STATION_PRESETS.overview.lookAt);
    controls.minDistance = 1.4;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controlsRef.current = controls;

    const studio = buildStudioScene();
    handleRef.current = studio;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const getHit = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = studio.hotspots.map((h) => h.mesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (!hits.length) return null;
      return studio.hotspots.find((h) => h.mesh === hits[0].object) ?? null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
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
      focusStation(hit.station, hit.osTab);
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;

    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (tweenRef.current && tweenRef.current.active) {
        const tw = tweenRef.current;
        tw.progress = Math.min(1, tw.progress + delta * 1.45);
        const ease = 1 - Math.pow(1 - tw.progress, 3);
        camera.position.lerpVectors(tw.startPos, tw.endPos, ease);
        controls.target.lerpVectors(tw.startTarget, tw.endTarget, ease);
        if (tw.progress >= 1) tw.active = false;
      }

      controls.update();
      studio.update(elapsed, delta);
      renderer.render(studio.scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      studio.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    handleRef.current?.setTheme(roomTheme);
  }, [roomTheme]);

  if (webglUnsupported) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <p className="text-base font-semibold">3D WebGL unavailable on this browser context.</p>
        <button
          type="button"
          onClick={onSwitch2D}
          className="mt-4 rounded-lg px-4 py-2 text-sm font-medium"
          style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
        >
          Open Classic 2D Portfolio
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden select-none">
      <div ref={containerRef} className="h-full w-full" />

      {/* Top HUD Header */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-3 p-3 sm:p-5">
        <div
          className="pointer-events-auto flex items-center gap-3 rounded-xl border px-3.5 py-2 shadow-sm backdrop-blur-md"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          <span
            className="grid h-8 w-8 place-items-center rounded-md border font-mono text-xs font-semibold"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border-strong)" }}
          >
            NI
          </span>
          <div>
            <p className="text-xs font-semibold leading-tight sm:text-sm">{PROFILE.name}</p>
            <p className="font-mono text-[10.5px]" style={{ color: "var(--muted)" }}>
              3D Interactive Studio · BAIUST CSE 3-2
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => focusStation("monitor", "projects")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium shadow-sm hover:opacity-90"
            style={{ backgroundColor: "var(--accent)", color: "#ffffff" }}
          >
            <Monitor className="h-3.5 w-3.5" /> Open IfajOS
          </button>

          <button
            type="button"
            onClick={onSwitch2D}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium shadow-sm hover:opacity-85"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <LayoutList className="h-3.5 w-3.5" /> Classic 2D
          </button>

          <Link
            href="/cv"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium shadow-sm hover:opacity-85"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <FileText className="h-3.5 w-3.5" /> CV
          </Link>

          <button
            type="button"
            onClick={() => setRoomTheme((t) => (t === "studio" ? "night" : "studio"))}
            aria-label="Toggle 3D lighting mode"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border shadow-sm hover:opacity-85"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            {roomTheme === "studio" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Bottom Camera Preset Navigation Dock */}
      <nav
        aria-label="3D room camera presets"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3"
      >
        <div
          className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border p-1.5 shadow-lg backdrop-blur-md"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "monitor", label: "OS Screen", tab: "projects" as OsTab },
              { id: "projects", label: "Projects", tab: "projects" as OsTab },
              { id: "about", label: "About", tab: "about" as OsTab },
              { id: "certificates", label: "Certificates", tab: "credentials" as OsTab },
              { id: "contact", label: "Contact", tab: "contact" as OsTab },
            ] as const
          ).map((btn) => {
            const active = activeStation === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => focusStation(btn.id, "tab" in btn ? btn.tab : undefined)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 font-mono text-[11.5px] font-medium transition-colors"
                style={{
                  backgroundColor: active ? "var(--ink)" : "transparent",
                  color: active ? "var(--bg)" : "var(--muted)",
                }}
              >
                {btn.id === "overview" && <RotateCcw className="h-3 w-3" />}
                {btn.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Hint Toast & Raycast Hover Pill */}
      <div className="pointer-events-none fixed bottom-20 left-4 z-20 hidden sm:block">
        <p
          className="rounded-lg border px-2.5 py-1 font-mono text-[11px]"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--muted)" }}
        >
          Drag to orbit · Scroll to zoom · Click monitor or signpost
        </p>
      </div>

      {hoverLabel && !osOpen && (
        <div
          className="pointer-events-none fixed z-40 rounded-lg border px-2.5 py-1 font-mono text-xs font-medium shadow-md"
          style={{
            left: hoverLabel.x + 14,
            top: hoverLabel.y - 28,
            backgroundColor: "var(--ink)",
            color: "var(--bg)",
            borderColor: "var(--border)",
          }}
        >
          {hoverLabel.text}
        </div>
      )}

      {/* Embedded OS Showcase Window */}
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

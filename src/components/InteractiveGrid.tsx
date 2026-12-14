"use client";

import { useEffect, useRef } from "react";

// Bruno Simon style physics-inspired tactile dot field reacting smoothly to cursor movement
export function InteractiveGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    const pointer = { x: -999, y: -999 };
    const dots: { ox: number; oy: number; x: number; y: number; vx: number; vy: number }[] = [];

    const buildDots = () => {
      dots.length = 0;
      const gap = 28;
      for (let x = 14; x < width; x += gap) {
        for (let y = 14; y < height; y += gap) {
          dots.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 });
        }
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildDots();
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };

    const onLeave = () => {
      pointer.x = -999;
      pointer.y = -999;
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      const baseColor = dark ? "rgba(241, 239, 233, 0.14)" : "rgba(20, 21, 23, 0.14)";
      const activeColor = dark ? "rgba(217, 114, 72, 0.65)" : "rgba(184, 74, 39, 0.65)";

      for (const d of dots) {
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (!reduceMotion && dist < 90 && dist > 0.1) {
          const force = (90 - dist) / 90;
          d.vx += (dx / dist) * force * 2.1;
          d.vy += (dy / dist) * force * 2.1;
        }
        d.vx += (d.ox - d.x) * 0.09;
        d.vy += (d.oy - d.y) * 0.09;
        d.vx *= 0.82;
        d.vy *= 0.82;
        d.x += d.vx;
        d.y += d.vy;

        const displaced = Math.hypot(d.x - d.ox, d.y - d.oy) > 1.8;
        ctx.fillStyle = displaced ? activeColor : baseColor;
        ctx.beginPath();
        ctx.arc(d.x, d.y, displaced ? 1.8 : 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener("resize", resize);
    const parent = canvas.parentElement;
    parent?.addEventListener("mousemove", onMove, { passive: true });
    parent?.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      parent?.removeEventListener("mousemove", onMove);
      parent?.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}

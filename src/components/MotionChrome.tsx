"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function MotionChrome() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [ring, setRing] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;

    const tick = () => {
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      setRing({ x: ringX, y: ringY });
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setPos({ x: targetX, y: targetY });
      setVisible(true);
      const interactive = (e.target as HTMLElement | null)?.closest("a, button, [role='tab']");
      setHovering(Boolean(interactive));
    };

    const onScroll = () => {
      setShowTop(window.scrollY > 420);
    };

    if (finePointer && !reduceMotion) {
      window.addEventListener("mousemove", onMove, { passive: true });
      raf = requestAnimationFrame(tick);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      {visible && (
        <div className="pointer-events-none fixed inset-0 z-[70] hidden lg:block" aria-hidden="true">
          <div
            className="fixed -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,border-color] duration-150"
            style={{
              left: ring.x,
              top: ring.y,
              width: hovering ? 38 : 26,
              height: hovering ? 38 : 26,
              borderColor: hovering ? "var(--accent)" : "var(--border-strong)",
            }}
          />
          <div
            className="fixed h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: pos.x, top: pos.y, backgroundColor: "var(--accent)" }}
          />
        </div>
      )}

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll back to top"
          className="fixed right-4 bottom-20 z-40 inline-flex h-10 w-10 items-center justify-center rounded-xl border shadow-lg backdrop-blur-md transition-transform hover:-translate-y-0.5 sm:right-6"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border-strong)",
            color: "var(--ink)",
          }}
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </>
  );
}

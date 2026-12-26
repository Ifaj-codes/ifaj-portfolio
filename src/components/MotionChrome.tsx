"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function MotionChrome() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 420);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!showTop) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll back to top"
      className="fixed right-4 bottom-20 z-40 inline-flex h-10 w-10 items-center justify-center rounded-lg border shadow-md transition-transform hover:-translate-y-0.5 sm:right-6"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border-strong)",
        color: "var(--ink)",
      }}
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}

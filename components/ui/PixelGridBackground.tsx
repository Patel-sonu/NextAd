"use client";

import { useRef, useEffect } from "react";

interface PixelGridBackgroundProps {
  className?: string;
  tileSize?: number;
  bgColor?: string;
  tileColor?: string;
  borderColor?: string;
}

export default function PixelGridBackground({
  className = "",
  tileSize = 36,
  bgColor = "#050505",
  tileColor = "#0d0d0d",
  borderColor = "#151515",
}: PixelGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let isTabVisible = !document.hidden;
    let isInView = true;

    const draw = () => {
      rafRef.current = 0;
      if (!isTabVisible || !isInView) return;

      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (!w || !h) return;

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const influence = 200;

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);

      const cols = Math.ceil(w / tileSize) + 1;
      const rows = Math.ceil(h / tileSize) + 1;

      ctx.fillStyle = tileColor;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;

      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          const x = col * tileSize;
          const y = row * tileSize;
          const dx = x + tileSize / 2 - mx;
          const dy = y + tileSize / 2 - my;
          const distSq = dx * dx + dy * dy;

          if (distSq < influence * influence) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / influence) * 0.18;
            ctx.fillStyle = `rgba(243,41,44,${alpha})`;
            ctx.fillRect(x + 1, y + 1, tileSize - 2, tileSize - 2);
            ctx.fillStyle = tileColor;
          } else {
            ctx.fillRect(x + 1, y + 1, tileSize - 2, tileSize - 2);
          }

          ctx.strokeRect(x + 0.5, y + 0.5, tileSize - 1, tileSize - 1);
        }
      }
    };

    const scheduleDraw = () => {
      if (rafRef.current === 0 && isTabVisible && isInView) {
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scheduleDraw();
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isInView) scheduleDraw();
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isInView = entry.isIntersecting;
              if (isTabVisible && isInView) scheduleDraw();
            },
            { threshold: 0.01 },
          )
        : null;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      scheduleDraw();
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
      scheduleDraw();
    };

    observer?.observe(canvas);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    canvas.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("resize", resize);

    resize();

    return () => {
      if (rafRef.current !== 0) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", resize);
    };
  }, [bgColor, tileColor, borderColor, tileSize]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full ${className}`}
      style={{ zIndex: 0 }}
    />
  );
}

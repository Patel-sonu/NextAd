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

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.scale(dpr, dpr);
    };

    resize();

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const influence = 200;

      ctx.clearRect(0, 0, w, h);

      // Fill background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);

      const cols = Math.ceil(w / tileSize) + 1;
      const rows = Math.ceil(h / tileSize) + 1;

      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          const x = col * tileSize;
          const y = row * tileSize;
          const cx = x + tileSize / 2;
          const cy = y + tileSize / 2;
          const dx = cx - mx;
          const dy = cy - my;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Mouse glow effect
          let brightness = 0;
          if (dist < influence) {
            brightness = (1 - dist / influence);
          }

          // Tile fill
          if (brightness > 0) {
            // Glowing tile near mouse — subtle red highlight
            const alpha = brightness * 0.18;
            ctx.fillStyle = `rgba(243,41,44,${alpha})`;
          } else {
            ctx.fillStyle = tileColor;
          }
          ctx.fillRect(x + 1, y + 1, tileSize - 2, tileSize - 2);

          // Tile border (grid lines)
          ctx.strokeStyle = borderColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, tileSize - 1, tileSize - 1);
        }
      }

      rafRef.current = 0;
      if (!isTabVisible || !isInView) return;
      rafRef.current = requestAnimationFrame(draw);
    };

    let isTabVisible = !document.hidden;
    let isInView = true;

    const startLoop = () => {
      if (isTabVisible && isInView && rafRef.current === 0) {
        draw();
      }
    };

    const stopLoop = () => {
      if (rafRef.current !== 0) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isInView) startLoop();
      else stopLoop();
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isInView = entry.isIntersecting;
              if (isTabVisible && isInView) startLoop();
              else stopLoop();
            },
            { threshold: 0.01 },
          )
        : null;

    observer?.observe(canvas);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };

    // Listen on the whole window for mouse (so parallax works across page)
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    canvas.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("resize", resize);

    startLoop();

    return () => {
      stopLoop();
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

"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

export type BackgroundVariant =
  | "aurora"
  | "constellation"
  | "waves"
  | "beams"
  | "spotlight";

/* ---------------- aurora: slow drifting colour clouds ---------------- */
function Aurora({ reduce }: { reduce: boolean }) {
  const drift = (x: number[], y: number[]) =>
    reduce
      ? undefined
      : { x, y, scale: [1, 1.15, 1] };
  return (
    <>
      <motion.div
        animate={drift([0, 120, -40, 0], [0, 60, 100, 0])}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-40 -top-24 h-[560px] w-[560px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(243,41,44,0.22) 0%, transparent 70%)",
        }}
      />
      <motion.div
        animate={drift([0, -140, 40, 0], [0, 80, -60, 0])}
        transition={{ duration: 32, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-32 top-1/3 h-[520px] w-[520px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,155,0,0.18) 0%, transparent 70%)",
        }}
      />
      <motion.div
        animate={drift([0, 90, -90, 0], [0, -70, 40, 0])}
        transition={{ duration: 38, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-180px] left-1/3 h-[480px] w-[480px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(123,44,255,0.14) 0%, transparent 70%)",
        }}
      />
    </>
  );
}

/* ---------------- constellation: connected drifting points ---------------- */
function Constellation({ reduce }: { reduce: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const mouse = { x: -9999, y: -9999 };
    type P = { x: number; y: number; vx: number; vy: number; r: number };
    let pts: P[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(24, Math.min(70, Math.floor((w * h) / 22000)));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.6,
      }));
    };

    const LINK = 130;
    const draw = (step: boolean) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (step) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14000) {
            p.x += (dx / Math.sqrt(d2 + 1)) * 0.9;
            p.y += (dy / Math.sqrt(d2 + 1)) * 0.9;
          }
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(255,155,0,${(1 - d / LINK) * 0.55})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
    };

    const loop = () => {
      if (visible) draw(true);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(host);

    const section = host.parentElement ?? host;
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);

    if (reduce) draw(false);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce]);

  return <canvas ref={canvasRef} className="absolute inset-0" />;
}

/* ---------------- waves: flowing gradient lines ---------------- */
const WAVES = [
  {
    d: [
      "M0 220 C 240 120, 480 320, 720 220 S 1200 120, 1440 220",
      "M0 240 C 240 340, 480 120, 720 240 S 1200 340, 1440 200",
      "M0 220 C 240 120, 480 320, 720 220 S 1200 120, 1440 220",
    ],
    dur: 16,
    op: 0.5,
  },
  {
    d: [
      "M0 300 C 300 200, 560 400, 820 300 S 1250 220, 1440 320",
      "M0 320 C 300 420, 560 220, 820 330 S 1250 400, 1440 280",
      "M0 300 C 300 200, 560 400, 820 300 S 1250 220, 1440 320",
    ],
    dur: 20,
    op: 0.35,
  },
  {
    d: [
      "M0 380 C 260 300, 520 460, 760 380 S 1180 300, 1440 400",
      "M0 400 C 260 480, 520 300, 760 400 S 1180 470, 1440 360",
      "M0 380 C 260 300, 520 460, 760 380 S 1180 300, 1440 400",
    ],
    dur: 24,
    op: 0.25,
  },
];

function Waves({ reduce }: { reduce: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 600"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="wave-grad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#F3292C" stopOpacity="0" />
          <stop offset="35%" stopColor="#F3292C" />
          <stop offset="70%" stopColor="#FF9B00" />
          <stop offset="100%" stopColor="#FF9B00" stopOpacity="0" />
        </linearGradient>
      </defs>
      {WAVES.map((w, i) => (
        <g key={i}>
          <motion.path
            d={w.d[0]}
            fill="none"
            stroke="url(#wave-grad)"
            strokeWidth={6}
            opacity={w.op * 0.35}
            vectorEffect="non-scaling-stroke"
            style={{ filter: "blur(5px)" }}
            animate={reduce ? undefined : { d: w.d }}
            transition={{ duration: w.dur, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.path
            d={w.d[0]}
            fill="none"
            stroke="url(#wave-grad)"
            strokeWidth={2}
            opacity={Math.min(1, w.op + 0.25)}
            vectorEffect="non-scaling-stroke"
            animate={reduce ? undefined : { d: w.d }}
            transition={{ duration: w.dur, repeat: Infinity, ease: "easeInOut" }}
          />
        </g>
      ))}
    </svg>
  );
}

/* ---------------- beams: slanted light streaks ---------------- */
const BEAMS = [
  { left: "8%", dur: 9, delay: 0 },
  { left: "22%", dur: 12, delay: 3 },
  { left: "38%", dur: 10, delay: 6 },
  { left: "55%", dur: 13, delay: 1 },
  { left: "71%", dur: 9, delay: 4 },
  { left: "88%", dur: 11, delay: 7 },
];

function Beams({ reduce, light }: { reduce: boolean; light: boolean }) {
  return (
    <div className="absolute -inset-x-1/4 inset-y-0 origin-center rotate-[14deg]">
      {BEAMS.map((b) => (
        <span
          key={b.left}
          className={`absolute top-0 h-full w-px ${
            light ? "bg-[#071B3A]/[0.08]" : "bg-white/[0.08]"
          }`}
          style={{ left: b.left }}
        >
          {!reduce && (
            <motion.span
              className="absolute -left-[1px] h-64 w-[3px] rounded-full bg-gradient-to-b from-transparent via-[#FF9B00] to-[#F3292C] shadow-[0_0_18px_rgba(255,155,0,0.75)]"
              initial={{ top: "-20%" }}
              animate={{ top: "110%" }}
              transition={{
                duration: b.dur,
                delay: b.delay,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          )}
        </span>
      ))}
    </div>
  );
}

/* ---------------- spotlight: soft light that follows the cursor ---------------- */
function Spotlight({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 80, damping: 20 });
  const sy = useSpring(y, { stiffness: 80, damping: 20 });

  useEffect(() => {
    const host = ref.current?.parentElement?.parentElement;
    if (!host) return;
    const r = host.getBoundingClientRect();
    x.set(r.width * 0.6);
    y.set(r.height * 0.4);
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      x.set(e.clientX - b.left);
      y.set(e.clientY - b.top);
    };
    host.addEventListener("pointermove", onMove);
    return () => host.removeEventListener("pointermove", onMove);
  }, [reduce, x, y]);

  return (
    <div ref={ref} className="absolute inset-0">
      <motion.div
        style={{ x: sx, y: sy }}
        className="absolute -left-[280px] -top-[280px] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(243,41,44,0.36),rgba(255,155,0,0.16)_45%,transparent_72%)]"
      />
      <div
        className="absolute inset-0 opacity-[0.65]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1.2px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 50%, #000 20%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 50%, #000 20%, transparent 75%)",
        }}
      />
    </div>
  );
}

/* ---------------- public component ---------------- */
export default function SectionBackground({
  variant,
  vignette = true,
  tone = "dark",
}: {
  variant: BackgroundVariant;
  vignette?: boolean;
  tone?: "dark" | "light";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: "some" });
  const reduce = !!useReducedMotion() || !inView;
  const isLight = tone === "light";
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-0 overflow-hidden"
    >
      {variant === "aurora" && <Aurora reduce={reduce} />}
      {variant === "constellation" && (
        <>
          <Aurora reduce={reduce} />
          <Constellation reduce={reduce} />
        </>
      )}
      {variant === "waves" && <Waves reduce={reduce} />}
      {variant === "beams" && <Beams reduce={reduce} light={isLight} />}
      {variant === "spotlight" && <Spotlight reduce={reduce} />}
      {vignette && !isLight && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,#030814_100%)]" />
      )}
    </div>
  );
}

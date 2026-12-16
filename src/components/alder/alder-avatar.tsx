"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "../../lib/utils";
import { ALDER_H, ALDER_TOP, ALDER_W, renderAlder } from "./fur";

export type AlderMood =
  | "idle"
  | "listening"
  | "thinking"
  | "talking"
  | "happy"
  | "sleepy";

// Where Alder looks in each mood. null means "follow the cursor".
const LOOK: Record<AlderMood, { x: number; y: number } | null> = {
  idle: null,
  talking: null,
  happy: null,
  listening: { x: 0.3, y: 0.8 },
  thinking: { x: -0.75, y: -0.85 },
  sleepy: { x: 0, y: 0.25 },
};

const TILT: Record<AlderMood, number> = {
  idle: 0,
  talking: 0,
  happy: 0,
  listening: 3,
  thinking: -4,
  sleepy: 5,
};

const SMILE = {
  idle: "M 112 136 Q 120 143 128 136",
  talking: "M 112 136 Q 120 143 128 136",
  listening: "M 113 136 Q 120 141 127 136",
  happy: "M 108 133 Q 120 150 132 133",
  thinking: "M 115 138 Q 120 139 125 138",
  sleepy: "M 114 137 Q 120 140 126 137",
} as const;

const EYE_Y = 122;
const EYE_L = 97;
const EYE_R = 143;

export function AlderAvatar({
  mood,
  className,
}: {
  mood: AlderMood;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moodRef = useRef(mood);
  moodRef.current = mood;
  const pointerVec = useRef({ x: 0, y: 0 });

  const lookX = useMotionValue(0);
  const lookY = useMotionValue(0);
  const sx = useSpring(lookX, { stiffness: 120, damping: 16, mass: 0.6 });
  const sy = useSpring(lookY, { stiffness: 120, damping: 16, mass: 0.6 });
  const tilt = useMotionValue(0);
  const stilt = useSpring(tilt, { stiffness: 90, damping: 14 });
  const blink = useMotionValue(1);
  const eyeOpen = useMotionValue(1);
  const mouth = useMotionValue(0);

  // Draw the fur, and redraw if the avatar is resized so it stays sharp.
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    let lastWidth = 0;
    const draw = () => {
      const width = root.clientWidth;
      if (!width || Math.abs(width - lastWidth) < 4) return;
      lastWidth = width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      renderAlder(canvas, Math.max(1, (width * dpr) / ALDER_W));
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  // Eyes follow the cursor.
  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      const el = rootRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / 260;
      const dy = (e.clientY - (r.top + r.height * 0.42)) / 260;
      const len = Math.hypot(dx, dy);
      const k = len > 1 ? 1 / len : 1;
      pointerVec.current = { x: dx * k, y: dy * k };
      if (!LOOK[moodRef.current]) {
        lookX.set(dx * k);
        lookY.set(dy * k);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, lookX, lookY]);

  // Mood changes where Alder looks, how her head tilts, and how wide her eyes are.
  useEffect(() => {
    const target = LOOK[mood] ?? pointerVec.current;
    lookX.set(reduce ? 0 : target.x);
    lookY.set(reduce ? 0 : target.y);
    tilt.set(reduce ? 0 : TILT[mood]);
    animate(eyeOpen, mood === "listening" ? 1.14 : 1, { duration: 0.25 });
  }, [mood, reduce, lookX, lookY, tilt, eyeOpen]);

  // Random blinking, sometimes twice in a row.
  useEffect(() => {
    if (reduce) return;
    let cancelled = false;
    let timer = 0;
    const loop = () => {
      timer = window.setTimeout(async () => {
        if (cancelled) return;
        if (moodRef.current !== "sleepy" && moodRef.current !== "happy") {
          await animate(blink, [1, 0.08, 1], { duration: 0.17, ease: "easeInOut" });
          if (!cancelled && Math.random() < 0.2) {
            await animate(blink, [1, 0.08, 1], { duration: 0.17, ease: "easeInOut" });
          }
        }
        if (!cancelled) loop();
      }, 2200 + Math.random() * 3400);
    };
    loop();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [reduce, blink]);

  // The mouth flaps while Alder is talking.
  useEffect(() => {
    if (mood !== "talking") {
      animate(mouth, 0, { duration: 0.14 });
      return;
    }
    let cancelled = false;
    let timer = 0;
    const tick = () => {
      if (cancelled) return;
      animate(mouth, reduce ? 0.5 : 0.25 + Math.random() * 0.75, { duration: 0.09 });
      timer = window.setTimeout(tick, 95 + Math.random() * 90);
    };
    tick();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [mood, reduce, mouth]);

  const headX = useTransform(sx, (v) => v * 3);
  const headRot = useTransform([sx, stilt], ([x, t]: number[]) => x * 2.2 + t);
  const featX = useTransform(sx, (v) => v * 5);
  const featY = useTransform(sy, (v) => v * 3.5);
  const eyeX = useTransform(sx, (v) => v * 2.6);
  const eyeY = useTransform(sy, (v) => v * 2.4);
  const eyeScaleY = useTransform([blink, eyeOpen], ([b, o]: number[]) => b * o);
  const smileOpacity = useTransform(mouth, [0, 0.1], [1, 0]);
  const openOpacity = useTransform(mouth, [0, 0.1], [0, 1]);
  const mouthRy = useTransform(mouth, (v) => 1.2 + v * 6.5);
  const tongueY = useTransform(mouth, (v) => 139 + (1.2 + v * 6.5) * 0.5);
  const tongueRy = useTransform(mouth, (v) => (1.2 + v * 6.5) * 0.45);

  const eyesClosed = mood === "happy" || mood === "sleepy";
  const breath = mood === "sleepy" ? 6.4 : 4.2;

  const eye = (cx: number) => (
    <g transform={`translate(${cx} ${EYE_Y})`}>
      <motion.g
        style={{
          scaleY: eyeScaleY,
          scaleX: eyeOpen,
          transformBox: "fill-box",
          transformOrigin: "center",
        }}
      >
        <ellipse rx="6.1" ry="7.4" fill="#231918" />
        <circle cx="-1.9" cy="-2.7" r="2.3" fill="#fff" opacity="0.95" />
        <circle cx="2" cy="2.5" r="1" fill="#fff" opacity="0.5" />
      </motion.g>
    </g>
  );

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label="Alder, an animated fluffy assistant"
      className={cn("relative aspect-[240/296]", className)}
    >
      <div className="pointer-events-none absolute bottom-[1.5%] left-1/2 h-[7%] w-[66%] -translate-x-1/2 rounded-full bg-black/40 blur-md" />

      <motion.div
        className="absolute inset-0"
        style={{ x: headX, rotate: headRot, transformOrigin: "50% 94%" }}
      >
        <motion.div
          className="absolute inset-0"
          style={{ transformOrigin: "50% 94%" }}
          animate={reduce ? undefined : { scaleY: [1, 1.018, 1], scaleX: [1, 0.992, 1] }}
          transition={{ duration: breath, repeat: Infinity, ease: "easeInOut" }}
        >
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

          <svg
            viewBox={`0 ${-ALDER_TOP} ${ALDER_W} ${ALDER_H}`}
            className="absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="alder-cheek">
                <stop offset="0" stopColor="#f59aa0" stopOpacity="0.85" />
                <stop offset="1" stopColor="#f59aa0" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="alder-leaf" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#5f9b57" />
                <stop offset="1" stopColor="#a3cf7e" />
              </linearGradient>
            </defs>

            {/* Alder's little leaf sprout */}
            <motion.g
              style={{ transformOrigin: "120px 16px" }}
              animate={reduce ? undefined : { rotate: [-3, 3, -3] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <path d="M120 16 C 119 8, 120 2, 121 -4" stroke="#6b9d5a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M121 -2 C 128 -12, 144 -13, 150 -6 C 143 3, 129 4, 121 -2 Z" fill="url(#alder-leaf)" />
              <path d="M120 2 C 113 -7, 99 -8, 94 -2 C 100 6, 113 8, 120 2 Z" fill="url(#alder-leaf)" opacity="0.92" />
              <path d="M123 -2 C 131 -6, 139 -7, 146 -6" stroke="#4f8a4c" strokeWidth="0.8" fill="none" opacity="0.6" />
            </motion.g>

            <motion.g style={{ x: featX, y: featY }}>
              <motion.g
                animate={{ opacity: mood === "happy" ? 1 : 0.8 }}
                transition={{ duration: 0.3 }}
              >
                <ellipse cx="79" cy="141" rx="15" ry="10" fill="url(#alder-cheek)" />
                <ellipse cx="161" cy="141" rx="15" ry="10" fill="url(#alder-cheek)" />
              </motion.g>

              <motion.g style={{ x: eyeX, y: eyeY }}>
                <motion.g
                  animate={{ opacity: eyesClosed ? 0 : 1 }}
                  transition={{ duration: 0.12 }}
                >
                  {eye(EYE_L)}
                  {eye(EYE_R)}
                </motion.g>

                <motion.g
                  animate={{ opacity: mood === "happy" ? 1 : 0 }}
                  transition={{ duration: 0.15 }}
                  stroke="#231918"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                >
                  <path d={`M ${EYE_L - 7} ${EYE_Y + 3} Q ${EYE_L} ${EYE_Y - 8} ${EYE_L + 7} ${EYE_Y + 3}`} />
                  <path d={`M ${EYE_R - 7} ${EYE_Y + 3} Q ${EYE_R} ${EYE_Y - 8} ${EYE_R + 7} ${EYE_Y + 3}`} />
                </motion.g>

                <motion.g
                  animate={{ opacity: mood === "sleepy" ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                  stroke="#231918"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  fill="none"
                >
                  <path d={`M ${EYE_L - 6.5} ${EYE_Y} Q ${EYE_L} ${EYE_Y + 6} ${EYE_L + 6.5} ${EYE_Y}`} />
                  <path d={`M ${EYE_R - 6.5} ${EYE_Y} Q ${EYE_R} ${EYE_Y + 6} ${EYE_R + 6.5} ${EYE_Y}`} />
                </motion.g>
              </motion.g>

              <motion.path
                initial={false}
                animate={{ d: SMILE[mood] }}
                transition={{ duration: 0.25 }}
                style={{ opacity: smileOpacity }}
                stroke="#3a2a27"
                strokeWidth="2.3"
                strokeLinecap="round"
                fill="none"
              />
              <motion.ellipse cx="120" cy="139" rx="5.4" ry={mouthRy} fill="#5a2d30" style={{ opacity: openOpacity }} />
              <motion.ellipse cx="120" cy={tongueY} rx="3.2" ry={tongueRy} fill="#ec8f97" style={{ opacity: openOpacity }} />
            </motion.g>

            {mood === "thinking" &&
              [0, 1, 2].map((i) => (
                <motion.circle
                  key={i}
                  cx={192 + i * 14}
                  cy={30 - i * 9}
                  r={2.6 + i * 1.5}
                  fill="#f4e6cc"
                  stroke="#c9ae88"
                  strokeWidth="0.8"
                  animate={{ y: [0, -3, 0], opacity: [0.45, 1, 0.45] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.22 }}
                />
              ))}

            {mood === "sleepy" &&
              [0, 1, 2].map((i) => (
                <motion.text
                  key={i}
                  x={176 + i * 14}
                  y={34 - i * 8}
                  fontSize={13 + i * 3}
                  fontWeight={700}
                  fill="#cdb895"
                  animate={{ y: [34 - i * 8, 20 - i * 8], opacity: [0, 1, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
                >
                  z
                </motion.text>
              ))}
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}

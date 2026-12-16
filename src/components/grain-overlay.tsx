"use client";

import { useEffect, useState } from "react";

const TILE = 512;
const WHITE_STRENGTH = 0.085;
const BLACK_STRENGTH = 0.085;
const SPECK_CHANCE = 0.004;

// One device pixel of noise per tile pixel, so the grain is crisp on any
// screen instead of being a stretched bitmap.
function makeGrainTile(): string {
  const canvas = document.createElement("canvas");
  canvas.width = TILE;
  canvas.height = TILE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const image = ctx.createImageData(TILE, TILE);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    // Sum of three uniforms is close to a bell curve with unit spread.
    const n = (Math.random() + Math.random() + Math.random() - 1.5) / 0.5;
    let value = n > 0 ? 255 : 0;
    let alpha = Math.min(1, Math.abs(n) * (n > 0 ? WHITE_STRENGTH : BLACK_STRENGTH));
    if (Math.random() < SPECK_CHANCE) {
      value = 255;
      alpha = 0.35 + Math.random() * 0.3;
    }
    data[i] = value;
    data[i + 1] = value;
    data[i + 2] = value;
    data[i + 3] = alpha * 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

export function GrainOverlay() {
  const [grain, setGrain] = useState<{ url: string; size: number } | null>(null);

  useEffect(() => {
    const dpr = window.devicePixelRatio || 1;
    setGrain({ url: makeGrainTile(), size: TILE / dpr });
  }, []);

  if (!grain?.url) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
      style={{
        backgroundImage: `url(${grain.url})`,
        backgroundSize: `${grain.size}px ${grain.size}px`,
      }}
    />
  );
}

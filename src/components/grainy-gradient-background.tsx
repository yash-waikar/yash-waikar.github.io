"use client";

// Smooth blue/orange gradient (a low-res, grain-free copy of the source art).
// The film grain is drawn separately by <GrainOverlay /> so it stays sharp.
export function GrainyGradientBackground() {
  return (
    <div
      className="h-full w-full bg-[#0a1230] bg-cover bg-no-repeat"
      style={{
        backgroundImage: "url(/assets/img/gradient-smooth.jpg)",
        backgroundPosition: "50% 60%",
      }}
    />
  );
}

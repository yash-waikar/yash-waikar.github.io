"use client";

export function GrainyGradientBackground() {
  return (
    <div
      className="h-full w-full bg-[#0a1230] bg-cover bg-no-repeat"
      style={{
        backgroundImage: "url(/assets/img/gradient-bg.jpg)",
        backgroundPosition: "50% 60%",
      }}
    />
  );
}

export default function HomeSectionBackdrop({
  glow = "red",
  position = "top-left",
}: {
  glow?: "red" | "orange";
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}) {
  const mask =
    "radial-gradient(ellipse 80% 70% at 50% 50%, #000 25%, transparent 78%)";
  const glowColor = glow === "red" ? "bg-[#F3292C]/10" : "bg-[#FF9B00]/10";
  const glowPos =
    position === "top-left"
      ? "-left-24 top-8"
      : position === "top-right"
        ? "-right-24 top-8"
        : position === "bottom-left"
          ? "-left-24 bottom-0"
          : "-right-24 bottom-0";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#030814]"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
      <div
        className={`absolute h-[360px] w-[360px] rounded-full blur-[140px] ${glowColor} ${glowPos}`}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,#030814_100%)]" />
    </div>
  );
}

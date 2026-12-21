import { CloverShape } from "@/components/clover";
import { brandColors, lockup } from "@/lib/brand";

type LogoProps = {
  className?: string;
  tone?: "dark" | "light" | "subtle";
  decorative?: boolean;
};

// dark: di latar terang. light: di latar hijau tua. subtle: hiasan besar di footer.
const tones = {
  dark: { four: brandColors.four, ease: brandColors.ease },
  light: { four: "#ffffff", ease: "#9fd862" },
  subtle: { four: "#2c5a1d", ease: "#2c5a1d" },
};

export function Logo({
  className,
  tone = "dark",
  decorative = false,
}: LogoProps) {
  const { four, ease } = tones[tone];
  const [x, y, size] = lockup.clover;
  const a11y = decorative
    ? { "aria-hidden": true }
    : { role: "img", "aria-label": "Fourease" };

  return (
    <svg viewBox={lockup.viewBox} className={className} {...a11y}>
      <path d={lockup.four} fill={four} />
      <svg x={x} y={y} width={size} height={size} viewBox="0 0 100 100">
        {tone === "subtle" ? (
          <CloverShape flat="#2c5a1d" nodeColor="#1c3d12" />
        ) : (
          <CloverShape outline={tone === "dark"} />
        )}
      </svg>
      <path d={lockup.ease} fill={ease} />
    </svg>
  );
}

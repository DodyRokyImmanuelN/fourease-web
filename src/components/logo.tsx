import { logoPaths } from "@/lib/brand";

type LogoProps = {
  className?: string;
  tone?: "dark" | "light" | "subtle";
  decorative?: boolean;
};

const colors = {
  dark: { ink: "#1a1f1c", accent: "#0e7a4e" },
  light: { ink: "#ffffff", accent: "#3fa672" },
  subtle: { ink: "#12503a", accent: "#2a8a5f" },
};

export function Logo({
  className,
  tone = "dark",
  decorative = false,
}: LogoProps) {
  const { ink, accent } = colors[tone];
  const a11y = decorative
    ? { "aria-hidden": true }
    : { role: "img", "aria-label": "Fourease" };

  return (
    <svg viewBox="12 6 266 66" className={className} {...a11y}>
      <path d={logoPaths.f} fill={ink} />
      <g transform="translate(5 0)">
        {logoPaths.o.map((d, index) => (
          <path key={d} d={d} fill={index === 0 ? accent : ink} />
        ))}
      </g>
      <path d={logoPaths.urease} fill={ink} />
    </svg>
  );
}

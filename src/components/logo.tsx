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

const textStyle = {
  fontFamily: "var(--font-bricolage)",
  fontWeight: 800,
  fontSize: 64,
  letterSpacing: -2,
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
      <text x="20" y="62" fill={ink} style={textStyle}>
        f
      </text>
      <g transform="translate(3 0)">
        <path
          d="M43.82 43.52 A16.6 16.6 0 0 1 60.42 26.92 L60.42 35.92 A7.6 7.6 0 0 0 52.82 43.52 Z"
          fill={accent}
        />
        <path
          d="M61.98 26.92 A16.6 16.6 0 0 1 78.58 43.52 L69.58 43.52 A7.6 7.6 0 0 0 61.98 35.92 Z"
          fill={ink}
        />
        <path
          d="M78.58 45.08 A16.6 16.6 0 0 1 61.98 61.68 L61.98 52.68 A7.6 7.6 0 0 0 69.58 45.08 Z"
          fill={ink}
        />
        <path
          d="M60.42 61.68 A16.6 16.6 0 0 1 43.82 45.08 L52.82 45.08 A7.6 7.6 0 0 0 60.42 52.68 Z"
          fill={ink}
        />
      </g>
      <text
        x="81.6"
        y="62"
        fill={ink}
        style={textStyle}
        textLength="188"
        lengthAdjust="spacingAndGlyphs"
      >
        urease
      </text>
    </svg>
  );
}

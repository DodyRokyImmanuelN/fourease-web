import { useId } from "react";
import {
  brandColors,
  cloverCenter,
  cloverNodes,
  cloverPath,
} from "@/lib/brand";

type CloverShapeProps = {
  /** Garis tepi gelap dan celah terang di sekeliling clover. Cocok di latar terang. */
  outline?: boolean;
  /** Satu warna tanpa gradasi. Kosong = gradasi hijau logo. */
  flat?: string;
  /** Warna titik dan garis jaringan. */
  nodeColor?: string;
};

function bend([x, y]: readonly [number, number]) {
  const [cx, cy] = cloverCenter;
  const mx = (x + cx) / 2;
  const my = (y + cy) / 2;
  const qx = mx + (y - cy) * 0.14;
  const qy = my - (x - cx) * 0.14;
  return `M${cx} ${cy}Q${qx.toFixed(2)} ${qy.toFixed(2)} ${x} ${y}`;
}

/** Isi clover di kotak 0 0 100 100, untuk dipakai di dalam <svg>. */
export function CloverShape({
  outline = false,
  flat,
  nodeColor = "#ffffff",
}: CloverShapeProps) {
  const id = useId();
  const gradientId = `clover-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const fill = flat ?? `url(#${gradientId})`;

  return (
    <>
      {!flat && (
        <defs>
          <radialGradient
            id={gradientId}
            cx={cloverCenter[0]}
            cy={cloverCenter[1]}
            r="53.2"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0.12" stopColor={brandColors.leafDark} />
            <stop offset="1" stopColor={brandColors.leafLight} />
          </radialGradient>
        </defs>
      )}
      {outline && (
        <>
          <path
            d={cloverPath}
            fill={brandColors.outline}
            stroke={brandColors.outline}
            strokeWidth="3.95"
            strokeLinejoin="round"
          />
          <path
            d={cloverPath}
            fill={brandColors.outlineGap}
            stroke={brandColors.outlineGap}
            strokeWidth="2.25"
            strokeLinejoin="round"
          />
        </>
      )}
      <path d={cloverPath} fill={fill} />
      {cloverNodes.map((node) => (
        <path
          key={node.join()}
          d={bend(node)}
          fill="none"
          stroke={nodeColor}
          strokeWidth="0.79"
          strokeLinecap="round"
        />
      ))}
      {cloverNodes.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={nodeColor} />
      ))}
      <circle
        cx={cloverCenter[0]}
        cy={cloverCenter[1]}
        r="4.07"
        fill={nodeColor}
      />
    </>
  );
}

type CloverMarkProps = CloverShapeProps & {
  className?: string;
  decorative?: boolean;
};

export function CloverMark({
  className,
  decorative = true,
  ...shape
}: CloverMarkProps) {
  const a11y = decorative
    ? { "aria-hidden": true }
    : { role: "img", "aria-label": "Fourease" };

  return (
    <svg viewBox="0 0 100 100" className={className} {...a11y}>
      <CloverShape {...shape} />
    </svg>
  );
}

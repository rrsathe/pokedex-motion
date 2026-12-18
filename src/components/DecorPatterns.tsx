interface DotGridPatternProps {
  className?: string;
  cols?: number;
  rows?: number;
}

export function DotGridPattern({
  className = "",
  cols = 5,
  rows = 3,
}: DotGridPatternProps) {
  const dots: { cx: number; cy: number }[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      dots.push({ cx: 4 + c * 14, cy: 4 + r * 14 });
    }
  }

  const width = cols * 14;
  const height = rows * 14;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dotFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {dots.map((d, idx) => (
        <circle key={idx} cx={d.cx} cy={d.cy} r="2.2" fill="url(#dotFade)" />
      ))}
    </svg>
  );
}

interface PokeballWatermarkProps {
  className?: string;
}

export function PokeballWatermark({ className = "" }: PokeballWatermarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M50 4a46 46 0 0 1 45.7 41H69.4a20 20 0 0 0-38.8 0H4.3A46 46 0 0 1 50 4zm0 92a46 46 0 0 1-45.7-41h26.3a20 20 0 0 0 38.8 0h26.3A46 46 0 0 1 50 96zm0-32a14 14 0 1 0 0-28 14 14 0 0 0 0 28z" />
    </svg>
  );
}

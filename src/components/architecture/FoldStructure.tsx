export default function FoldStructure() {
  const layers = Array.from({ length: 18 }, (_, index) => ({
    scale: Math.pow(0.88, index),
    rotation: index * 12 - 24,
  })).reverse();

  return (
    <svg
      viewBox="0 0 600 600"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient
          id="fold-titanium"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#F5F7FA" />
          <stop offset="30%" stopColor="#747A82" />
          <stop offset="52%" stopColor="#25282D" />
          <stop offset="78%" stopColor="#C4CAD1" />
          <stop offset="100%" stopColor="#25282D" />
        </linearGradient>

        <radialGradient id="fold-glow">
          <stop offset="0%" stopColor="#747A82" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#08090B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle
        cx="300"
        cy="300"
        r="290"
        fill="url(#fold-glow)"
      />

      {layers.map(({ scale, rotation }, index) => (
        <g
          key={index}
          transform={
            `translate(300 300) rotate(${rotation}) scale(${scale})`
          }
        >
          <path
            d="
              M -180 -180 H 180 V 180 H -180 Z
              M -150 -150 V 150 H 150 V -150 Z
            "
            fillRule="evenodd"
            fill="url(#fold-titanium)"
            stroke="#747A82"
            strokeWidth="0.8"
          />
        </g>
      ))}
    </svg>
  );
}

/** Stars, a city and a lit bridge over water, drawn in SVG so there is no image to download. */

const STARS = Array.from({ length: 70 }, (_, i) => ({
  left: (i * 61.8) % 100,
  top: (i * 37.3) % 68,
  size: i % 9 === 0 ? 3 : i % 3 === 0 ? 2 : 1,
  delay: (i % 11) * 0.4,
}));

const BUILDING_HEIGHTS = [46, 70, 38, 92, 56, 30, 64, 44, 110, 52, 36, 78, 48, 96, 40, 60, 34, 82, 50, 68];
const GROUND = 190;
const CABLE = "M0 150 Q60 150 110 72 Q200 190 290 72 Q340 150 400 150";
const HANGERS = [
  { x: 40, y: 141 }, { x: 70, y: 121 }, { x: 140, y: 108 }, { x: 170, y: 125 }, { x: 200, y: 131 },
  { x: 230, y: 125 }, { x: 260, y: 108 }, { x: 330, y: 121 }, { x: 360, y: 141 },
];

export function Stars() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {STARS.map((star, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white motion-safe:animate-pulse"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            animationDelay: `${star.delay}s`,
            opacity: 0.7,
          }}
        />
      ))}
    </div>
  );
}

export function Skyline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[32dvh] min-h-48 w-full"
    >
      <defs>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a0710" />
          <stop offset="1" stopColor="#000000" />
        </linearGradient>
      </defs>

      {BUILDING_HEIGHTS.map((height, i) => (
        <g key={i}>
          <rect x={i * 20} y={GROUND - height} width="18" height={height} fill="#14070c" />
          {Array.from({ length: Math.floor(height / 12) }, (_, floor) =>
            [4, 11].map((column) =>
              (i + floor * 3 + column) % 4 === 0 ? null : (
                <rect
                  key={`${floor}-${column}`}
                  x={i * 20 + column}
                  y={GROUND - height + 5 + floor * 12}
                  width="3"
                  height="4"
                  fill="#ffd27a"
                  opacity={(i + floor) % 3 === 0 ? 0.9 : 0.4}
                />
              ),
            ),
          )}
        </g>
      ))}

      <rect x="0" y={GROUND} width="400" height="50" fill="url(#water)" />

      <g fill="none" stroke="#ff3b30">
        <path d={CABLE} strokeWidth="2.5" />
        {HANGERS.map((hanger) => (
          <line key={hanger.x} x1={hanger.x} y1={hanger.y} x2={hanger.x} y2="166" strokeWidth="0.8" opacity="0.7" />
        ))}
        <path d="M110 72V196M290 72V196" strokeWidth="6" />
        <path d="M0 168H400" strokeWidth="5" />
      </g>

      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={5 + i * 10} cy="163" r="1.4" fill="#ffe8a3" />
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <rect
          key={i}
          x={(i * 47) % 390}
          y={198 + ((i * 13) % 36)}
          width={8 + (i % 4) * 5}
          height="1.2"
          fill={i % 3 === 0 ? "#ff3b30" : "#ffd27a"}
          opacity="0.45"
          className="motion-safe:animate-pulse"
        />
      ))}
    </svg>
  );
}

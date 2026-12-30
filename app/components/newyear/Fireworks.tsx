"use client";

const BURSTS = [
  { left: "18%", top: "24%", color: "#ff3b3b", delay: "0s" },
  { left: "74%", top: "18%", color: "#ffd166", delay: "1.2s" },
  { left: "50%", top: "10%", color: "#f8fafc", delay: "2.4s" },
  { left: "82%", top: "44%", color: "#ff7a7a", delay: "3.4s" },
  { left: "14%", top: "52%", color: "#fde68a", delay: "4.4s" },
  { left: "60%", top: "34%", color: "#ff3b3b", delay: "5.4s" },
];

const SPARKS = 16;

/** Decorative bursts drawn with CSS only. Hidden from screen readers and motion-reduced for users who ask. */
export function Fireworks() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {BURSTS.map((burst, burstIndex) => (
        <div
          key={burstIndex}
          className="firework absolute size-0"
          style={{ left: burst.left, top: burst.top, animationDelay: burst.delay }}
        >
          {Array.from({ length: SPARKS }, (_, i) => (
            <span
              key={i}
              className="spark absolute left-0 top-0 block h-10 w-[2px] origin-top rounded-full"
              style={{
                transform: `rotate(${(360 / SPARKS) * i}deg)`,
                background: `linear-gradient(${burst.color}, transparent)`,
                boxShadow: `0 0 8px ${burst.color}`,
              }}
            />
          ))}
        </div>
      ))}

      <style>{`
        .firework { animation: burst 6s ease-out infinite; }
        .spark { animation: spark 6s ease-out infinite; animation-delay: inherit; }
        @keyframes burst {
          0%, 100% { opacity: 0; }
          4% { opacity: 1; }
          30%, 100% { opacity: 0; }
        }
        @keyframes spark {
          0% { transform-origin: top; scale: 0; opacity: 0; }
          4% { scale: 0.2; opacity: 1; }
          24% { scale: 1; opacity: 0; }
          100% { scale: 1; opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .firework, .spark { animation: none; opacity: 0.35; }
        }
      `}</style>
    </div>
  );
}

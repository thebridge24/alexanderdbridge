"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#ff3b30", "#ffb020", "#ffe8a3", "#ff6b9a", "#7dd3fc", "#ffffff"];

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  fade: number;
  color: string;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  burstAt: number;
  color: string;
}

const random = (min: number, max: number) => min + Math.random() * (max - min);
const pickColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

/** Rockets that rise and burst over the sky. Tapping anywhere sets one off there. */
export function Fireworks({ intense = false }: { intense?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];

    const burst = (x: number, y: number, color: string) => {
      const count = 90;
      const power = random(2.6, 4.2);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        // An outer ring plus a looser inner cloud
        const speed = i % 3 === 0 ? power * random(0.3, 0.7) : power * random(0.9, 1.05);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          fade: random(0.01, 0.018),
          color: i % 7 === 0 ? "#ffffff" : color,
        });
      }
    };

    const launch = () => {
      rockets.push({
        x: random(width * 0.1, width * 0.9),
        y: height,
        vy: -random(9, 12),
        burstAt: random(height * 0.08, height * 0.42),
        color: pickColor(),
      });
    };

    const dot = (x: number, y: number, radius: number, color: string, alpha: number) => {
      context.globalAlpha = alpha;
      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    };

    let frame = 0;
    let request = 0;
    const draw = () => {
      // Fade what is already there, which leaves a trail behind each spark
      context.globalCompositeOperation = "destination-out";
      context.globalAlpha = 1;
      context.fillStyle = "rgba(0, 0, 0, 0.22)";
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";

      if (frame % (intense ? 18 : 48) === 0) launch();
      frame += 1;

      for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i];
        rocket.y += rocket.vy;
        rocket.vy += 0.08;
        dot(rocket.x, rocket.y, 1.8, "#ffe8a3", 1);
        if (rocket.y <= rocket.burstAt || rocket.vy >= -1) {
          burst(rocket.x, rocket.y, rocket.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vx *= 0.975;
        spark.vy = spark.vy * 0.975 + 0.035;
        spark.life -= spark.fade;
        if (spark.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        dot(spark.x, spark.y, 1.7, spark.color, spark.life);
      }

      request = requestAnimationFrame(draw);
    };

    const handleTap = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      burst(event.clientX - bounds.left, event.clientY - bounds.top, pickColor());
    };

    const prefersStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersStill) {
      // Open with a few bursts so the sky is never empty
      burst(width * 0.2, height * 0.2, COLORS[0]);
      burst(width * 0.8, height * 0.14, COLORS[1]);
      draw();
      window.addEventListener("pointerdown", handleTap);
    }

    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handleTap);
    };
  }, [intense]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

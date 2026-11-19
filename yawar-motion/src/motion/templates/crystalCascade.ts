import { easingPreset } from "@yawarmotion/shared";
import { draft, kf, type TemplateDef } from "./helper.js";

/**
 * Crystal Cascade — an entrance where a row of crystal prisms tumbles
 * down in a staggered cascade, each one rotating out of 3D depth and
 * settling into a stepped formation, followed by a soft refracted glow.
 */
const PRISMS = [
  { name: "Prism 1", left: 40, top: 150, height: 90, tint: "rgba(190,215,255,0.85)" },
  { name: "Prism 2", left: 98, top: 120, height: 120, tint: "rgba(210,225,255,0.85)" },
  { name: "Prism 3", left: 156, top: 90, height: 150, tint: "rgba(235,240,255,0.9)" },
  { name: "Prism 4", left: 214, top: 120, height: 120, tint: "rgba(210,225,255,0.85)" },
  { name: "Prism 5", left: 272, top: 150, height: 90, tint: "rgba(190,215,255,0.85)" },
];

export const crystalCascadeTemplate: TemplateDef = {
  id: "tpl-crystal-cascade",
  name: "Crystal Cascade",
  category: "entrance",
  description:
    "Staggered crystalline entrance where a row of prisms tumbles down out of 3D depth one after another and settles into a stepped formation, finished by a refracted glow sweep.",
  tags: ["crystal", "cascade", "stagger", "prism", "3d", "geometric", "entrance"],
  build: () => [
    draft("Cascade Stage", {
      durationMs: 1800,
      easing: easingPreset("ease-in-out"),
      keyframes: [
        kf(0, { opacity: 0 }),
        kf(0.1, { opacity: 1 }),
        kf(1, { opacity: 1 }),
      ],
      style: {
        _content: "",
        _tag: "div",
        width: "360px",
        height: "320px",
        backgroundColor: "#0a0a12",
        borderRadius: "12px",
        perspective: "900px",
        transformStyle: "preserve-3d",
        position: "relative",
        overflow: "hidden",
      },
    }),
    ...PRISMS.map((p, i) =>
      draft(p.name, {
        durationMs: 1000,
        delayMs: 120 + i * 140,
        easing: easingPreset("ease-out"),
        keyframes: [
          kf(0, { translateY: -260, rotateX: -90, rotateZ: i % 2 === 0 ? -25 : 25, opacity: 0 }),
          kf(0.6, { translateY: 12, rotateX: 10, rotateZ: 0, opacity: 1 }),
          kf(0.8, { translateY: -4, rotateX: -3, rotateZ: 0, opacity: 1 }),
          kf(1, { translateY: 0, rotateX: 0, rotateZ: 0, opacity: 1 }),
        ],
        style: {
          _content: "",
          _tag: "div",
          width: "48px",
          height: `${p.height}px`,
          background: `linear-gradient(160deg, ${p.tint} 0%, rgba(120,150,230,0.35) 100%)`,
          clipPath: "polygon(50% 0%, 100% 18%, 100% 100%, 0% 100%, 0% 18%)",
          position: "absolute",
          top: `${p.top}px`,
          left: `${p.left}px`,
          transformOrigin: "center bottom",
          filter: "drop-shadow(0 0 6px rgba(160,190,255,0.45))",
        },
      }),
    ),
    draft("Refraction Sweep", {
      durationMs: 700,
      delayMs: 1100,
      easing: easingPreset("ease-in-out"),
      keyframes: [
        kf(0, { translateX: -360, opacity: 0 }),
        kf(0.3, { opacity: 0.8 }),
        kf(1, { translateX: 360, opacity: 0 }),
      ],
      style: {
        _content: "",
        _tag: "div",
        width: "120px",
        height: "320px",
        background:
          "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0) 100%)",
        position: "absolute",
        top: "0",
        left: "120px",
        transform: "skewX(-15deg)",
        pointerEvents: "none",
      },
    }),
  ],
};

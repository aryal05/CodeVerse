"use client";

import { useEffect, useState } from "react";
import { Shader, LinearGradient, Heatmap } from "shaders/react";

const heatStops = [
  { color: "#020b24", position: 0 },
  { color: "#0d2d78", position: 0.2 },
  { color: "#2563eb", position: 0.45 },
  { color: "#60a5fa", position: 0.7 },
  { color: "#bfdbfe", position: 0.9 },
  { color: "#ffffff", position: 1 },
];

export default function PricingShader() {
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <Shader
      className="pricing-shader-canvas"
      style={{ width: "100%", height: "100%", display: "block" }}
      disableTelemetry
    >
      <LinearGradient
        colorSpace="oklab"
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 0 }}
        stops={[
          { color: "#0b2a74", position: 0 },
          { color: "#050b1f", position: 1 },
        ]}
      />
      <Heatmap
        center={{ x: 0.67, y: 0.87 }}
        scale={1.0879}
        speed={reducedMotion ? 0 : 1}
        shape={'{"type":"gem3D","radius":0.3,"height":0.32,"facets":8,"rotX":15,"rotY":0,"rotZ":0}'}
        shapeType="gem3D"
        stops={heatStops}
      />
    </Shader>
  );
}


"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function GoldParticles() {
  const particlesRef = useRef<THREE.Points>(null);

  // Generate particle positions
  const positions = useMemo(() => {
    const count = 120;
    const array = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      array[i * 3] = (Math.random() - 0.5) * 7;
      array[i * 3 + 1] = (Math.random() - 0.5) * 4;
      array[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }

    return array;
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();

    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );

    return geo;
  }, [positions]);

  // Animate particles
  useFrame(({ clock, pointer }) => {
    if (!particlesRef.current) return;

    const time = clock.elapsedTime;

    particlesRef.current.rotation.y =
      Math.sin(time * 0.2) * 0.12 + pointer.x * 0.12;

    particlesRef.current.rotation.x =
      pointer.y * 0.08;

    particlesRef.current.position.y =
      Math.sin(time * 0.4) * 0.08;
  });

  return (
    <points ref={particlesRef} geometry={geometry}>
      <pointsMaterial
        color="#D6AD62"
        size={0.035}
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function HeroEffects() {
  return (
    <div className="hero-3d-effects">
      <Canvas
        camera={{
          position: [0, 0, 6],
          fov: 50,
        }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
        }}
      >
        <ambientLight intensity={1} />

        <GoldParticles />
      </Canvas>
    </div>
  );
}

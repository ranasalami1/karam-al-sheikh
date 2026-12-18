
"use client";

import { useState } from "react";
import Image from "next/image";

export default function InteractiveBurger() {
  const [rotation, setRotation] = useState({
    x: 0,
    y: 0,
  });

  function handlePointerMove(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    const rect = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    setRotation({
      x: (0.5 - y) * 12,
      y: (x - 0.5) * 16,
    });
  }

  function handlePointerLeave() {
    setRotation({
      x: 0,
      y: 0,
    });
  }

  return (
    <div
      className="burger-scene"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        className="burger-tilt"
        style={{
          transform: `perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
        }}
      >
        <Image
          src="/images/signature-burger.png"
          alt="Karam El Sheikh Signature Beef Burger"
          width={900}
          height={1125}
          priority
          unoptimized
          className="signature-burger-image"
        />
      </div>
    </div>
  );
}

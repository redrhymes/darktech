"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  type BufferGeometry,
  type Points
} from "three";

type ParticleFieldProps = {
  count?: number;
  reducedMotion?: boolean;
};

function seededRandom(seed: number) {
  let value = seed % 2147483647;

  if (value <= 0) {
    value += 2147483646;
  }

  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export function ParticleField({
  count = 600,
  reducedMotion = false
}: ParticleFieldProps) {
  const pointsRef = useRef<Points<BufferGeometry>>(null);

  const positions = useMemo(() => {
    const positionArray = new Float32Array(count * 3);
    const random = seededRandom(1847);

    for (let index = 0; index < count; index += 1) {
      const radius = 3.4 + random() * 6.6;
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      positionArray[index * 3] = x;
      positionArray[index * 3 + 1] = y;
      positionArray[index * 3 + 2] = z;
    }

    return positionArray;
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current || reducedMotion) {
      return;
    }

    pointsRef.current.rotation.y += delta * 0.018;
    pointsRef.current.rotation.x =
      Math.sin(state.clock.elapsedTime * 0.08) * 0.035;
  });

  return (
    <points
      ref={pointsRef}
      rotation={[0.08, 0, -0.04]}
      frustumCulled={false}
    >
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        color="#000000"
        size={0.014}
        sizeAttenuation
        transparent
        opacity={0.3}
        depthWrite={false}
      />
    </points>
  );
}

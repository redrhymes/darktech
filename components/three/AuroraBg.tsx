"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, Color, type ShaderMaterial } from "three";

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec3 uSilver;
  uniform vec3 uLight;
  uniform vec3 uWhite;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 uv = vec2((vUv.x - 0.5) * aspect + 0.5, vUv.y);
    float time = uTime;

    float field = noise(vec2(uv.x * 2.15 + time * 0.035, uv.y * 1.8 - time * 0.018));
    float ribbonA = uv.y - (0.50 + sin(uv.x * 4.1 + time * 0.12) * 0.095 + (field - 0.5) * 0.19);
    float ribbonB = uv.y - (0.72 + sin(uv.x * 3.0 - time * 0.09 + 1.7) * 0.075 + (field - 0.5) * 0.16);
    float ribbonC = uv.y - (0.28 + sin(uv.x * 5.2 + time * 0.07 + 2.4) * 0.055 + (field - 0.5) * 0.13);

    float glowA = exp(-abs(ribbonA) * 15.0) * smoothstep(0.04, 0.30, field);
    float glowB = exp(-abs(ribbonB) * 19.0) * smoothstep(0.08, 0.42, field) * 0.72;
    float glowC = exp(-abs(ribbonC) * 22.0) * smoothstep(0.18, 0.58, field) * 0.44;
    float edgeFade = smoothstep(0.0, 0.18, uv.x) * (1.0 - smoothstep(0.82, 1.0, uv.x));
    edgeFade *= smoothstep(0.02, 0.24, uv.y) * (1.0 - smoothstep(0.80, 1.0, uv.y));

    vec3 color = uSilver * glowA + uLight * glowB + uWhite * glowC;
    float intensity = (glowA * 0.24 + glowB * 0.18 + glowC * 0.12) * edgeFade;
    color *= edgeFade;

    gl_FragColor = vec4(color, intensity);
  }
`;

function AuroraPlane({ reducedMotion }: { reducedMotion: boolean }) {
  const materialRef = useRef<ShaderMaterial>(null);
  const { size, viewport } = useThree();
  const initialSize = useRef({ width: size.width, height: size.height });
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: {
        value: {
          x: initialSize.current.width,
          y: initialSize.current.height
        }
      },
      uSilver: { value: new Color("#B3B3B3") },
      uLight: { value: new Color("#E5E5E5") },
      uWhite: { value: new Color("#FFFFFF") }
    }),
    // Resolution changes are handled in the resize effect below.
    []
  );

  useEffect(() => {
    const resolution = uniforms.uResolution.value;
    resolution.x = size.width;
    resolution.y = size.height;
  }, [size.height, size.width, uniforms]);

  useEffect(() => {
    if (reducedMotion && materialRef.current) {
      materialRef.current.uniforms.uTime.value = 0;
    }
  }, [reducedMotion]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = reducedMotion
        ? 0
        : state.clock.elapsedTime;
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[viewport.width, viewport.height]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

export default function AuroraBg({ paused = false }: { paused?: boolean }) {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div aria-hidden="true" className="pointer-events-none h-full w-full">
      <Canvas
        frameloop={
          paused ? "never" : reducedMotion ? "demand" : "always"
        }
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 1], fov: 50, near: 0.1, far: 10 }}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: "low-power"
        }}
      >
        <AuroraPlane reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}

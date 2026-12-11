"use client";

import {
  Environment,
  Lightformer,
  MeshTransmissionMaterial
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMotionValueEvent, useReducedMotion } from "framer-motion";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject
} from "react";
import {
  Color,
  IcosahedronGeometry,
  MathUtils,
  type Group,
  type ShaderMaterial,
  type WebGLRenderer
} from "three";

import { ParticleField } from "@/components/three/ParticleField";
import { pageScrollProgress } from "@/lib/scroll";

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uAbout;
  uniform float uReveal;
  uniform vec3 uBase;
  uniform vec3 uSurface;
  uniform vec3 uDeepGlow;
  uniform vec3 uHighlight;
  varying vec2 vUv;

  float random(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(random(i), random(i + vec2(1.0, 0.0)), f.x),
      mix(random(i + vec2(0.0, 1.0)), random(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 uv = vUv;
    float time = uTime;
    float flow = noise(uv * 2.0 + vec2(time * 0.008, -time * 0.006) + vec2(0.0, uScroll * 0.08));
    vec3 color = mix(uBase, uSurface, smoothstep(0.25, 0.9, flow) * 0.5);

    vec2 glowA = vec2(0.73 + sin(time * 0.045) * 0.045, 0.68);
    vec2 glowB = vec2(0.2 + cos(time * 0.04) * 0.045, 0.28);
    vec2 glowC = vec2(0.49 + sin(time * 0.035 + 1.2) * 0.07, 0.92);
    vec2 highlight = vec2(0.52 + cos(time * 0.03) * 0.06, 0.45);

    color = mix(color, uDeepGlow, exp(-distance(uv, glowA) * 3.2) * 0.14 * uReveal);
    color = mix(color, uDeepGlow, exp(-distance(uv, glowB) * 3.0) * 0.12 * uReveal);
    color = mix(color, uDeepGlow, exp(-distance(uv, glowC) * 3.0) * 0.10 * uReveal);
    color = mix(color, uHighlight, exp(-distance(uv, highlight) * 4.0) * 0.08 * uReveal);
    color = mix(color, vec3(0.92), uAbout * 0.08);
    color += vec3((random(gl_FragCoord.xy + time * 0.04) - 0.5) * 0.003);
    color = clamp(color, vec3(0.82), vec3(1.0));
    gl_FragColor = vec4(color, 1.0);
  }
`;

function publishWebGLStatus(available: boolean | null) {
  if (typeof window === "undefined") return;

  if (available === null) {
    delete document.documentElement.dataset.darktechWebgl;
  } else {
    document.documentElement.dataset.darktechWebgl = available
      ? "available"
      : "unavailable";
  }

  window.dispatchEvent(
    new CustomEvent("darktech:webgl", { detail: { available } })
  );
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");

    if (!context) return false;

    (context as WebGLRenderingContext)
      .getExtension("WEBGL_lose_context")
      ?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function SceneInvalidator() {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const handleAboutProgress = () => invalidate();
    window.addEventListener("darktech:about", handleAboutProgress);
    return () =>
      window.removeEventListener("darktech:about", handleAboutProgress);
  }, [invalidate]);

  return null;
}

function AboutGlassObject({
  progress,
  reducedMotion
}: {
  progress: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<Group>(null);
  const formRef = useRef<Group>(null);
  const geometry = useMemo(() => new IcosahedronGeometry(1, 4), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const form = formRef.current;
    if (!group || !form) return;

    const amount = progress.current;
    const entrance = reducedMotion ? 1 : MathUtils.smoothstep(amount, 0, 0.12);
    const dt = Math.min(delta, 0.05);
    const targetX = reducedMotion ? 1.65 : amount * 1.65;

    group.position.x = reducedMotion
      ? targetX
      : MathUtils.damp(group.position.x, targetX, 2.2, dt);
    group.scale.setScalar(entrance);

    if (!reducedMotion) {
      form.rotation.y += dt * 0.12;
      form.rotation.x += dt * 0.04;
      group.rotation.z = Math.sin(state.clock.elapsedTime * 0.16) * 0.025;
    }
  });

  return (
    <>
      <Environment resolution={64}>
        <Lightformer
          form="rect"
          color="#B3B3B3"
          intensity={1.8}
          position={[-4, 2, 1]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[5, 2.5, 1]}
        />
        <Lightformer
          form="rect"
          color="#FFFFFF"
          intensity={2.2}
          position={[3, 3, 2]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[4, 2, 1]}
        />
        <Lightformer
          form="ring"
          color="#737373"
          intensity={1.4}
          position={[0, -3, -1]}
          scale={3}
        />
      </Environment>
      <group ref={groupRef} position={[0, 0, 0]}>
        <ambientLight color="#FFFFFF" intensity={0.32} />
        <pointLight
          color="#B3B3B3"
          intensity={5}
          distance={8}
          position={[2.2, 1.8, 2.7]}
        />
        <pointLight
          color="#FFFFFF"
          intensity={2}
          distance={8}
          position={[-2.8, -1.6, 1.5]}
        />
        <group ref={formRef}>
          <mesh geometry={geometry} scale={1.2} rotation={[0.15, -0.35, 0.08]}>
            <MeshTransmissionMaterial
              color="#B3B3B3"
              transmission={1}
              thickness={1.5}
              ior={1.25}
              roughness={0.04}
              chromaticAberration={0.08}
              anisotropicBlur={0.3}
              distortion={0.4}
              distortionScale={0.3}
              temporalDistortion={reducedMotion ? 0 : 0.15}
              samples={2}
              resolution={256}
              transparent
              opacity={0.88}
            />
          </mesh>
        </group>
      </group>
    </>
  );
}

function ShaderBackdrop({
  reducedMotion,
  heroReady,
  scrollProgress,
  aboutProgress
}: {
  reducedMotion: boolean;
  heroReady: boolean;
  scrollProgress: MutableRefObject<number>;
  aboutProgress: MutableRefObject<number>;
}) {
  const materialRef = useRef<ShaderMaterial>(null);
  const revealStartedAt = useRef<number | null>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAbout: { value: 0 },
      uReveal: { value: 0 },
      uBase: { value: new Color("#FFFFFF") },
      uSurface: { value: new Color("#F5F5F5") },
      uDeepGlow: { value: new Color("#E5E5E5") },
      uHighlight: { value: new Color("#FFFFFF") }
    }),
    []
  );

  useFrame((state) => {
    const material = materialRef.current;
    if (!material) return;

    if (heroReady && revealStartedAt.current === null) {
      revealStartedAt.current = state.clock.elapsedTime;
    }

    const elapsed =
      revealStartedAt.current === null
        ? 0
        : state.clock.elapsedTime - revealStartedAt.current;
    const reveal = !heroReady
      ? 0
      : reducedMotion
        ? 1
        : MathUtils.smoothstep(elapsed, 1.8, 2.8);

    material.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
    material.uniforms.uScroll.value = reducedMotion ? 0 : scrollProgress.current;
    material.uniforms.uAbout.value = aboutProgress.current;
    material.uniforms.uReveal.value = reveal;
  });

  return (
    <mesh position={[0, 0, -8]} frustumCulled={false}>
      <planeGeometry args={[34, 24]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function GlobalScene() {
  const reducedMotion = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(true);
  const [canRender, setCanRender] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [aboutActive, setAboutActive] = useState(false);
  const scrollProgress = useRef(pageScrollProgress.get());
  const aboutProgress = useRef(0);
  const aboutActiveRef = useRef(false);
  const rendererRef = useRef<WebGLRenderer | null>(null);

  useMotionValueEvent(pageScrollProgress, "change", (progress) => {
    scrollProgress.current = MathUtils.clamp(progress, 0, 1);
  });

  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden);
    const updateAboutProgress = (event: Event) => {
      const progress = (event as CustomEvent<{ progress: number }>).detail
        ?.progress;
      if (typeof progress === "number") {
        aboutProgress.current = MathUtils.clamp(progress, 0, 1);
        const nextActive = progress > 0;
        if (aboutActiveRef.current !== nextActive) {
          aboutActiveRef.current = nextActive;
          setAboutActive(nextActive);
        }
      }
    };

    const hardwareLimited =
      navigator.hardwareConcurrency !== undefined &&
      navigator.hardwareConcurrency < 4;
    const supported = !hardwareLimited && supportsWebGL();
    setCanRender(supported);
    publishWebGLStatus(supported);

    const preloader = document.querySelector(
      '[role="status"][aria-label="Loading"]'
    );
    let observer: MutationObserver | undefined;
    let fallbackTimer: number | undefined;
    const revealAfterPreloader = () => {
      if (!document.querySelector('[role="status"][aria-label="Loading"]')) {
        setHeroReady(true);
        observer?.disconnect();
        if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      }
    };

    if (!preloader) {
      setHeroReady(true);
    } else {
      observer = new MutationObserver(revealAfterPreloader);
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });
      fallbackTimer = window.setTimeout(() => setHeroReady(true), 3200);
    }

    document.addEventListener("visibilitychange", updateVisibility);
    window.addEventListener("darktech:about", updateAboutProgress);

    return () => {
      observer?.disconnect();
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      document.removeEventListener("visibilitychange", updateVisibility);
      window.removeEventListener("darktech:about", updateAboutProgress);
      publishWebGLStatus(null);
    };
  }, []);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!canRender || !renderer) return;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      rendererRef.current = null;
      setCanRender(false);
      publishWebGLStatus(false);
    };

    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    return () => {
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );
    };
  }, [canRender]);

  if (!canRender) {
    return (
      <div aria-hidden="true" className="scene-fallback fixed inset-0 z-0" />
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={
          visible ? (reducedMotion ? "demand" : "always") : "never"
        }
        camera={{ position: [0, 0, 8], fov: 50, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance"
        }}
        onCreated={({ gl }) => {
          rendererRef.current = gl;
          publishWebGLStatus(true);
        }}
        fallback={<div className="scene-fallback fixed inset-0" />}
      >
        <SceneInvalidator />
        <ShaderBackdrop
          reducedMotion={reducedMotion}
          heroReady={heroReady}
          scrollProgress={scrollProgress}
          aboutProgress={aboutProgress}
        />
        {aboutActive ? (
          <AboutGlassObject
            progress={aboutProgress}
            reducedMotion={reducedMotion}
          />
        ) : null}
        <ParticleField count={110} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}

"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject
} from "react";
import {
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
  Text
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  DoubleSide,
  IcosahedronGeometry,
  MathUtils,
  Vector2,
  type Group,
  type Mesh,
  type WebGLRenderer
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

type HeroSceneProps = {
  inView: boolean;
  progress: number;
  ready: boolean;
  compact: boolean;
  reducedMotion: boolean;
  onWebGLFailure: (failed: boolean) => void;
  onFirstFrame: () => void;
};

type PointerState = { x: number; y: number };
type DragState = { x: number; y: number };

function SceneWordmark({
  progress,
  ready,
  reducedMotion,
  compact
}: Pick<HeroSceneProps, "progress" | "ready" | "reducedMotion" | "compact">) {
  const width = useThree((state) => state.viewport.width);
  const groupRef = useRef<Group>(null);
  const revealStartedAt = useRef<number | null>(null);
  const [opacity, setOpacity] = useState(0);
  const fontSize = width * (compact ? 0.24 : 0.145);

  useFrame((state) => {
    if (!ready) return;

    if (revealStartedAt.current === null) {
      revealStartedAt.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - revealStartedAt.current;
    const entrance = reducedMotion
      ? 1
      : MathUtils.clamp((elapsed - 0.2) / 0.8, 0, 1);
    const fade = 1 - MathUtils.smoothstep(progress, 0, 0.7);
    const targetOpacity = entrance * fade * 0.9;

    if (groupRef.current) {
      groupRef.current.position.y =
        0.15 +
        (reducedMotion ? 0 : (1 - entrance) * 0.22) +
        (reducedMotion ? 0 : progress * 1.4);
    }

    setOpacity((current) =>
      Math.abs(current - targetOpacity) > 0.025 ? targetOpacity : current
    );
  });

  return (
    <group ref={groupRef} position={[0, 0.15, -1]}>
      <Text
        anchorX="center"
        anchorY="middle"
        color="#FFFFFF"
        fillOpacity={opacity}
        fontSize={fontSize}
        fontWeight={500}
        letterSpacing={0.02}
        maxWidth={width * (compact ? 0.84 : 0.8)}
        textAlign="center"
        lineHeight={0.9}
      >
        {compact ? "DARK\nTECH" : "DARKTECH"}
      </Text>
    </group>
  );
}

function GlassForm({
  progress,
  ready,
  compact,
  reducedMotion,
  pointer,
  dragOffset
}: Pick<
  HeroSceneProps,
  "progress" | "ready" | "compact" | "reducedMotion"
> & {
  pointer: MutableRefObject<PointerState>;
  dragOffset: MutableRefObject<DragState>;
}) {
  const groupRef = useRef<Group>(null);
  const formRef = useRef<Mesh>(null);
  const revealStartedAt = useRef<number | null>(null);
  const geometry = useMemo(() => new IcosahedronGeometry(1, compact ? 4 : 5), [
    compact
  ]);
  const basePositions = useMemo(
    () => new Float32Array(geometry.attributes.position.array),
    [geometry]
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const form = formRef.current;
    if (!group || !form) return;

    if (!ready) {
      group.scale.setScalar(0);
      return;
    }

    if (revealStartedAt.current === null) {
      revealStartedAt.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - revealStartedAt.current;
    const entranceProgress = reducedMotion
      ? 1
      : MathUtils.clamp((elapsed - 0.1) / 0.8, 0, 1);
    const entrance = 1 - Math.pow(1 - entranceProgress, 3);
    const scrollFade = 1 - MathUtils.smoothstep(progress, 0, 0.7);
    const dt = Math.min(delta, 0.05);

    const pointerX = reducedMotion ? 0 : pointer.current.x;
    const pointerY = reducedMotion ? 0 : pointer.current.y;
    const targetX =
      pointerX * (compact ? 0.1 : 0.18) +
      (reducedMotion ? 0 : dragOffset.current.x) +
      (reducedMotion ? 0 : progress * (compact ? 0.55 : 1.2));
    const targetY =
      pointerY * (compact ? 0.08 : 0.14) +
      (reducedMotion ? 0 : dragOffset.current.y) +
      (reducedMotion ? 0 : progress * 1.45);
    group.position.x = MathUtils.damp(group.position.x, targetX, 2.2, dt);
    group.position.y = MathUtils.damp(group.position.y, targetY, 2.2, dt);
    group.scale.setScalar(entrance * scrollFade);

    if (!reducedMotion) {
      const positions = geometry.attributes.position;
      const time = state.clock.elapsedTime * 0.32;
      for (let index = 0; index < basePositions.length; index += 3) {
        const x = basePositions[index];
        const y = basePositions[index + 1];
        const z = basePositions[index + 2];
        const wave =
          Math.sin(x * 3.1 + time) *
          Math.cos(y * 2.7 - time * 0.8) *
          Math.sin(z * 3.4 + time * 0.6);
        const scale = 1 + wave * 0.045;
        positions.setXYZ(index / 3, x * scale, y * scale, z * scale);
      }
      positions.needsUpdate = true;
      geometry.computeVertexNormals();

      group.rotation.x = MathUtils.damp(
        group.rotation.x,
        pointerY * 0.16,
        2.2,
        dt
      );
      group.rotation.y = MathUtils.damp(
        group.rotation.y,
        pointerX * 0.2,
        2.2,
        dt
      );
      form.rotation.y += dt * 0.12;
      form.rotation.x += dt * 0.04;
      group.rotation.z = Math.sin(state.clock.elapsedTime * 0.16) * 0.025;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[0, 0, 0]}
      scale={0}
    >
      <ambientLight color="#FFFFFF" intensity={0.32} />
      <pointLight
        color="#B3B3B3"
        intensity={compact ? 4 : 6}
        distance={8}
        position={[2.2, 1.8, 2.7]}
      />
      <pointLight
        color="#FFFFFF"
        intensity={2}
        distance={8}
        position={[-2.8, -1.6, 1.5]}
      />
      <mesh
        ref={formRef}
        geometry={geometry}
        scale={compact ? 0.9 : 1.35}
        rotation={[0.15, -0.35, 0.08]}
      >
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
          temporalDistortion={0.15}
          samples={compact ? 2 : 6}
          resolution={512}
          transparent
          opacity={1 - MathUtils.smoothstep(progress, 0, 0.7)}
        />
      </mesh>
    </group>
  );
}

function SoftGlowAccents({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<Group>(null);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.08) * 0.035;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.06) * 0.025;
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0, -2.6]}>
        <ringGeometry args={[2.05, 2.075, 112]} />
        <meshBasicMaterial
          color="#737373"
          transparent
          opacity={0.28}
          side={DoubleSide}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh position={[0.08, 0, -2.55]}>
        <ringGeometry args={[2.32, 2.34, 112]} />
        <meshBasicMaterial
          color="#B3B3B3"
          transparent
          opacity={0.11}
          side={DoubleSide}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function HeroCamera({
  compact,
  progress,
  reducedMotion
}: Pick<HeroSceneProps, "compact" | "progress" | "reducedMotion">) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const target = (compact ? 8 : 7.5) + progress * 1.4;
    camera.position.z = MathUtils.damp(
      camera.position.z,
      target,
      1.4,
      Math.min(delta, 0.05)
    );
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function DesktopBloom() {
  const { camera, gl, scene, size } = useThree();
  const initialSize = useRef({ width: size.width, height: size.height });
  const { bloom, composer } = useMemo(() => {
    const composer = new EffectComposer(gl);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new Vector2(initialSize.current.width, initialSize.current.height),
      0.4,
      0.2,
      0.8
    );
    composer.addPass(bloom);

    return { bloom, composer };
  }, [camera, gl, scene]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
  }, [composer, size.height, size.width]);

  useEffect(
    () => () => {
      bloom.dispose();
      composer.dispose();
    },
    [bloom, composer]
  );

  useFrame((_, delta) => composer.render(delta), 1);
  return null;
}

function FrameLifecycle({
  active,
  onFirstFrame
}: {
  active: boolean;
  onFirstFrame: () => void;
}) {
  const { invalidate } = useThree();
  const rendered = useRef(false);

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);

  useFrame(() => {
    if (rendered.current) return;
    rendered.current = true;
    onFirstFrame();
  }, -100);

  return null;
}

function HeroSceneContent(
  props: HeroSceneProps & {
    pointer: MutableRefObject<PointerState>;
    dragOffset: MutableRefObject<DragState>;
    visible: boolean;
  }
) {
  return (
    <>
      <FrameLifecycle
        active={props.inView && props.visible}
        onFirstFrame={props.onFirstFrame}
      />
      <HeroCamera
        compact={props.compact}
        progress={props.progress}
        reducedMotion={props.reducedMotion}
      />
      <Suspense fallback={null}>
        <SceneWordmark
          progress={props.progress}
          ready={props.ready}
          reducedMotion={props.reducedMotion}
          compact={props.compact}
        />
        {props.inView ? (
          <>
            <Environment resolution={96}>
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
            <SoftGlowAccents reducedMotion={props.reducedMotion} />
            <GlassForm
              progress={props.progress}
              ready={props.ready}
              compact={props.compact}
              reducedMotion={props.reducedMotion}
              pointer={props.pointer}
              dragOffset={props.dragOffset}
            />
          </>
        ) : null}
      </Suspense>
      {props.inView && props.ready && !props.compact ? (
        <DesktopBloom />
      ) : null}
    </>
  );
}

function HeroCanvasFallback({
  onWebGLFailure
}: Pick<HeroSceneProps, "onWebGLFailure">) {
  useEffect(() => {
    onWebGLFailure(true);
  }, [onWebGLFailure]);

  return <div className="scene-fallback absolute inset-0" />;
}

export function HeroScene(props: HeroSceneProps) {
  const { inView, onFirstFrame, onWebGLFailure } = props;
  const [canRender, setCanRender] = useState(true);
  const [visible, setVisible] = useState(true);
  const [hasRenderedFrame, setHasRenderedFrame] = useState(false);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  const pointer = useRef<PointerState>({ x: 0, y: 0 });
  const dragOffset = useRef<DragState>({ x: 0, y: 0 });
  const previousDragPoint = useRef<PointerState>({ x: 0, y: 0 });
  const dragging = useRef(false);
  const contextLostHandler = useRef<((event: Event) => void) | null>(null);
  const markFirstFrame = useCallback(() => {
    setHasRenderedFrame(true);
    onFirstFrame();
  }, [onFirstFrame]);

  useEffect(() => {
    if (
      navigator.hardwareConcurrency !== undefined &&
      navigator.hardwareConcurrency < 4
    ) {
      setCanRender(false);
      onWebGLFailure(true);
    }
  }, [onWebGLFailure]);

  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!inView) return;

    const updatePointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = 1 - (event.clientY / window.innerHeight) * 2;

      if (dragging.current) {
        dragOffset.current.x = MathUtils.clamp(
          dragOffset.current.x +
            ((event.clientX - previousDragPoint.current.x) /
              window.innerWidth) *
              2.2,
          -0.9,
          0.9
        );
        dragOffset.current.y = MathUtils.clamp(
          dragOffset.current.y -
            ((event.clientY - previousDragPoint.current.y) /
              window.innerHeight) *
              2.2,
          -0.7,
          0.7
        );
        previousDragPoint.current = {
          x: event.clientX,
          y: event.clientY
        };
      }
    };

    const startDrag = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      if (!(event.target instanceof Element)) return;
      const hero = event.target.closest('[aria-labelledby="hero-heading"]');
      if (!hero || event.target.closest("a, button")) return;

      dragging.current = true;
      previousDragPoint.current = {
        x: event.clientX,
        y: event.clientY
      };
    };

    const stopDrag = () => {
      dragging.current = false;
    };

    window.addEventListener("pointermove", updatePointer, { passive: true });
    window.addEventListener("pointerdown", startDrag, { passive: true });
    window.addEventListener("pointerup", stopDrag, { passive: true });
    window.addEventListener("pointercancel", stopDrag, { passive: true });

    return () => {
      window.removeEventListener("pointermove", updatePointer);
      window.removeEventListener("pointerdown", startDrag);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
      dragging.current = false;
    };
  }, [inView]);

  useEffect(
    () => () => {
      const renderer = rendererRef.current;
      const listener = contextLostHandler.current;
      if (renderer && listener) {
        renderer.domElement.removeEventListener("webglcontextlost", listener);
      }
    },
    []
  );

  if (!canRender) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
    >
      <Canvas
        className="!h-full !w-full"
        dpr={[1, 1.5]}
        frameloop={
          !hasRenderedFrame || (props.inView && visible) ? "always" : "never"
        }
        resize={{ scroll: false, debounce: { scroll: 50, resize: 0 } }}
        camera={{
          position: [0, 0, props.compact ? 8 : 7.5],
          fov: props.compact ? 48 : 44,
          near: 0.1,
          far: 100
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        }}
        onCreated={({ gl }) => {
          rendererRef.current = gl;
          onWebGLFailure(false);
          const handleContextLost = (event: Event) => {
            event.preventDefault();
            gl.domElement.removeEventListener(
              "webglcontextlost",
              handleContextLost
            );
            rendererRef.current = null;
            contextLostHandler.current = null;
            setCanRender(false);
            onWebGLFailure(true);
          };
          contextLostHandler.current = handleContextLost;
          gl.domElement.addEventListener("webglcontextlost", handleContextLost);
        }}
        fallback={
          <HeroCanvasFallback onWebGLFailure={onWebGLFailure} />
        }
      >
        <HeroSceneContent
          {...props}
          onFirstFrame={markFirstFrame}
          pointer={pointer}
          dragOffset={dragOffset}
          visible={visible}
        />
      </Canvas>
    </div>
  );
}

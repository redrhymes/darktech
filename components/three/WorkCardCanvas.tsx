"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform
} from "framer-motion";
import Image from "next/image";
import {
  ClampToEdgeWrapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  PlaneGeometry,
  SRGBColorSpace,
  ShaderMaterial,
  Texture,
  Vector2,
  type Mesh
} from "three";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject
} from "react";

type PointerState = {
  x: number;
  y: number;
};

type WorkCardCanvasProps = {
  src: string;
  fallbackSrc: string;
  imageAvailable: boolean;
  alt: string;
  pointer: MutableRefObject<PointerState>;
  hover: MutableRefObject<number>;
};

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform vec2 uImageResolution;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uReducedMotion;
  varying vec2 vUv;

  void main() {
    float imageAspect = uImageResolution.x / uImageResolution.y;
    float viewAspect = uResolution.x / uResolution.y;
    vec2 coverScale = vec2(1.0);
    if (imageAspect > viewAspect) {
      coverScale.x = viewAspect / imageAspect;
    } else {
      coverScale.y = imageAspect / viewAspect;
    }

    float motion = 1.0 - uReducedMotion;
    vec2 uv = vUv;
    uv = (uv - 0.5) * coverScale + 0.5;

    float distanceToMouse = distance(uv, uMouse);
    float ripple = sin(distanceToMouse * 46.0)
      * exp(-distanceToMouse * 15.0) * uHover * 0.004 * motion;
    uv += normalize(uv - uMouse + vec2(0.0001)) * ripple;
    float split = uHover * 0.0015 * motion;
    vec3 color = vec3(
      texture2D(uTexture, uv + vec2(split, 0.0)).r,
      texture2D(uTexture, uv).g,
      texture2D(uTexture, uv - vec2(split, 0.0)).b
    );
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

function configureWorkTexture(texture: Texture, maxAnisotropy: number) {
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.needsUpdate = true;
}

function createFallbackTexture(maxAnisotropy: number): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 900;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Unable to create the Work card fallback texture.");
  }

  const base = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  base.addColorStop(0, "#E5E5E5");
  base.addColorStop(0.52, "#D2D2D2");
  base.addColorStop(1, "#BDBDBD");
  context.fillStyle = base;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const blobs: Array<[number, number, number, string]> = [
    [300, 240, 460, "#FFFFFF"],
    [1190, 250, 500, "#F5F5F5"],
    [900, 760, 420, "#BDBDBD"]
  ];
  blobs.forEach(([x, y, radius, color], index) => {
    const gradient = context.createRadialGradient(
      x,
      y,
      0,
      x,
      y,
      radius
    );
    gradient.addColorStop(0, `${color}`);
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.globalAlpha = index === 2 ? 0.55 : 0.75;
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
  });

  const curve = context.createLinearGradient(0, 300, 0, 760);
  curve.addColorStop(0, "rgba(255,255,255,0.06)");
  curve.addColorStop(0.48, "rgba(95,95,95,0.38)");
  curve.addColorStop(1, "rgba(255,255,255,0.22)");
  context.globalAlpha = 1;
  context.beginPath();
  context.moveTo(-80, 650);
  context.bezierCurveTo(270, 320, 520, 820, 850, 500);
  context.bezierCurveTo(1120, 250, 1340, 320, 1680, 530);
  context.lineTo(1680, 900);
  context.lineTo(-80, 900);
  context.closePath();
  context.fillStyle = curve;
  context.fill();

  const texture = new Texture(canvas);
  configureWorkTexture(texture, maxAnisotropy);
  return texture;
}

type WorkPlaneProps = Omit<
  WorkCardCanvasProps,
  "fallbackSrc" | "alt" | "src"
> & {
  image: HTMLImageElement | null;
  onFirstFrame: () => void;
  onFailure: () => void;
};

function WorkPlane({
  imageAvailable,
  image,
  pointer,
  hover,
  onFirstFrame,
  onFailure
}: WorkPlaneProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const { gl, size, viewport, invalidate } = useThree();
  const maxAnisotropy = gl.capabilities.getMaxAnisotropy();
  const meshRef = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null);
  const firstFrameRef = useRef(false);
  const mouse = useRef(new Vector2(0.5, 0.5));
  const [texture, setTexture] = useState<Texture | null>(null);

  useEffect(() => {
    if (!imageAvailable || !image) {
      const fallbackTexture = createFallbackTexture(maxAnisotropy);
      setTexture(fallbackTexture);
      invalidate();
      return () => fallbackTexture.dispose();
    }

    const loadedTexture = new Texture(image);
    configureWorkTexture(loadedTexture, maxAnisotropy);
    setTexture(loadedTexture);
    invalidate();

    return () => loadedTexture.dispose();
  }, [image, imageAvailable, invalidate, maxAnisotropy]);

  const material = useMemo(() => {
    if (!texture) return null;

    const textureImage = texture.image as HTMLImageElement;

    return new ShaderMaterial({
      uniforms: {
        uTexture: { value: texture },
        uResolution: {
          value: new Vector2(
            Math.round(size.width * gl.getPixelRatio()),
            Math.round(size.height * gl.getPixelRatio())
          )
        },
        uImageResolution: {
          value: new Vector2(
            textureImage.naturalWidth || textureImage.width || 1,
            textureImage.naturalHeight || textureImage.height || 1
          )
        },
        uMouse: { value: new Vector2(0.5, 0.5) },
        uHover: { value: 0 },
        uReducedMotion: { value: reducedMotion ? 1 : 0 }
      },
      vertexShader,
      fragmentShader,
      transparent: false,
      depthWrite: true,
      toneMapped: false,
      dithering: false
    });
  }, [gl, reducedMotion, size.height, size.width, texture]);

  useEffect(() => () => material?.dispose(), [material]);

  useFrame((_, delta) => {
    if (!material) return;

    const uniforms = material.uniforms;
    const pixelRatio = gl.getPixelRatio();
    uniforms.uResolution.value.set(
      Math.round(size.width * pixelRatio),
      Math.round(size.height * pixelRatio)
    );
    const targetHover = reducedMotion ? 0 : hover.current;
    const dampedHover = MathUtils.damp(
      uniforms.uHover.value,
      targetHover,
      8,
      delta
    );
    uniforms.uHover.value =
      targetHover === 0 && dampedHover < 0.001 ? 0 : dampedHover;
    mouse.current.set(pointer.current.x, pointer.current.y);
    uniforms.uMouse.value.lerp(mouse.current, 0.18);

    if (!firstFrameRef.current) {
      firstFrameRef.current = true;
      window.requestAnimationFrame(() => {
        const context = gl.getContext();
        if (context.isContextLost() || context.getError() !== context.NO_ERROR) {
          onFailure();
        } else {
          onFirstFrame();
        }
      });
    }
  });

  if (!material) return null;

  const pixelRatio = gl.getPixelRatio();
  const pixelWidth = Math.round(size.width * pixelRatio);
  const pixelHeight = Math.round(size.height * pixelRatio);

  return (
    <mesh ref={meshRef} renderOrder={1}>
      <planeGeometry
        args={[
          viewport.width * (pixelWidth / (size.width * pixelRatio)),
          viewport.height * (pixelHeight / (size.height * pixelRatio))
        ]}
      />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

export function WorkCardCanvas({
  src,
  fallbackSrc,
  imageAvailable,
  alt,
  pointer,
  hover
}: WorkCardCanvasProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [optimizedImage, setOptimizedImage] = useState<HTMLImageElement | null>(
    null
  );
  const { scrollYProgress: visibilityProgress } = useScroll({
    target: hostRef,
    offset: ["start end", "end start"],
    layoutEffect: false
  });
  const imageOpacity = useTransform(
    visibilityProgress,
    [0, 0.14, 0.84, 1],
    [0, 1, 1, 0]
  );
  const imageY = useTransform(
    visibilityProgress,
    [0, 0.14, 0.84, 1],
    [26, 0, 0, -20]
  );
  const markRendered = useCallback(() => setRendered(true), []);
  const markRenderFailure = useCallback(() => {
    setRendered(false);
    setWebglAvailable(false);
  }, []);

  useEffect(() => {
    setRendered(false);
    setImageFailed(false);
    setOptimizedImage(null);
  }, [fallbackSrc, imageAvailable, src]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const nextVisible = entry.intersectionRatio >= 0.05;
        setVisible(nextVisible);
        if (!nextVisible) setRendered(false);
      },
      { threshold: [0, 0.05] }
    );
    observer.observe(host);

    const updateDocumentVisibility = () => {
      const nextVisible = document.visibilityState === "visible";
      setDocumentVisible(nextVisible);
      if (!nextVisible) setRendered(false);
    };
    updateDocumentVisibility();
    document.addEventListener("visibilitychange", updateDocumentVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener(
        "visibilitychange",
        updateDocumentVisibility
      );
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)"
    );
    const testCanvas = document.createElement("canvas");
    const context =
      testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
    const supportsWebgl = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();

    const updateAvailability = () => {
      setWebglAvailable(media.matches && supportsWebgl);
      setRendered(false);
    };
    updateAvailability();
    media.addEventListener("change", updateAvailability);
    return () => media.removeEventListener("change", updateAvailability);
  }, []);

  const imageSrc = imageAvailable && !imageFailed ? src : fallbackSrc;

  return (
    <div
      ref={hostRef}
      className="work-card-canvas pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <motion.div
        className="absolute -inset-[3%]"
        style={{
          opacity: reducedMotion ? 1 : imageOpacity,
          y: reducedMotion ? 0 : imageY,
          scale: reducedMotion ? 1 : 1.04,
          willChange: reducedMotion ? "auto" : "transform, opacity"
        }}
      >
        <Image
          src={imageSrc}
          alt={alt}
          fill
          loading="lazy"
          onError={() => setImageFailed(true)}
          onLoad={(event) =>
            setOptimizedImage(event.currentTarget)
          }
          sizes="(min-width: 1024px) 64vw, 74vw"
          className="object-cover grayscale"
          style={{ opacity: rendered && webglAvailable ? 0 : 1 }}
        />
        {webglAvailable &&
        visible &&
        documentVisible &&
        (optimizedImage || !imageAvailable) &&
        !imageFailed ? (
          <Canvas
            dpr={[1, 1.5]}
            frameloop={reducedMotion ? "demand" : "always"}
            orthographic
            camera={{ position: [0, 0, 10], zoom: 100 }}
            gl={{
              alpha: false,
              antialias: true,
              powerPreference: "high-performance"
            }}
            fallback={null}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener(
                "webglcontextlost",
                (event) => {
                  event.preventDefault();
                  setRendered(false);
                  setWebglAvailable(false);
                },
                { once: true }
              );
            }}
          >
            <color attach="background" args={["#E6E6E6"]} />
            <WorkPlane
              imageAvailable={imageAvailable}
              image={optimizedImage}
              pointer={pointer}
              hover={hover}
              onFirstFrame={markRendered}
              onFailure={markRenderFailure}
            />
          </Canvas>
        ) : null}
      </motion.div>
    </div>
  );
}

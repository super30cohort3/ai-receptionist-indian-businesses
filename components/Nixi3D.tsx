"use client";

import { OrbitControls, useAnimations, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Component,
  type ErrorInfo,
  type ReactNode,
  type RefObject,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";

export const NIXI_MODEL_URL = "/models/nixi.glb";
export const NIXI_FALLBACK_IMAGE = "/nixi.jpg";

export type NixiState = "idle" | "incoming" | "greeting" | "thinking" | "speaking" | "booked";
export type NixiAction = "hi" | "turn" | "booked" | "care";
export type NixiActionRequest = { name: NixiAction; id: number };

/**
 * The GLB clip names are generic, so they are mapped by what their keyframes do:
 * - human_000052 (2.8s): right arm raises and waves, head nods, then returns -> greeting.
 * - human_000088 (1.4s): walk cycle with 1.3 m forward root motion on Hips -> walk.
 * - human_000093 (8.3s): slow breathing, small arm sway and head drift -> idle loop.
 */
const CLIP = { greet: "human_000052", walk: "human_000088", idle: "human_000093" } as const;

const ACTION_MS: Record<NixiAction, number> = { hi: 2800, turn: 1500, booked: 2400, care: 2600 };
const CELEBRATE_MS = 1900;
const BOOKED_HOLD_MS = 2800; // greet clip plays during "booked", then Nixi settles to idle
const FADE = 0.3;

// Framing box of the model in metres (height 1.84 m, feet at origin, A-pose width ~1.52 m).
const FRAME = { height: 1.92, width: 1.6, centerY: 0.93, margin: 1.06 };

let modelLoadedOnce = false;

/** The walk clip moves the Hips 1.3 m forward. Remove the root motion so Nixi walks in place. */
function prepareClips(source: THREE.AnimationClip[]) {
  return source.map(clip => {
    if (clip.name !== CLIP.walk) return clip;
    const copy = clip.clone();
    for (const track of copy.tracks) {
      if (track.name.endsWith("Hips.position") && track instanceof THREE.VectorKeyframeTrack) {
        const startZ = track.values[2];
        for (let i = 2; i < track.values.length; i += 3) track.values[i] = startZ;
      }
    }
    return copy;
  });
}

function FitCamera() {
  const camera = useThree(s => s.camera) as THREE.PerspectiveCamera;
  const width = useThree(s => s.size.width);
  const height = useThree(s => s.size.height);
  useLayoutEffect(() => {
    if (!width || !height) return;
    const halfFov = THREE.MathUtils.degToRad(camera.fov) / 2;
    const vertical = (FRAME.height * FRAME.margin) / (2 * Math.tan(halfFov));
    const horizontal = (FRAME.width * FRAME.margin) / (2 * Math.tan(halfFov) * (width / height));
    camera.position.set(0, FRAME.centerY, Math.max(vertical, horizontal));
    camera.lookAt(0, FRAME.centerY, 0);
    camera.updateProjectionMatrix();
  }, [camera, width, height]);
  return null;
}

/** Soft contact shadow drawn from a small radial-alpha canvas texture. */
function useShadowTexture() {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, "rgba(159, 89, 108, 0.32)");
    g.addColorStop(0.6, "rgba(159, 89, 108, 0.11)");
    g.addColorStop(1, "rgba(159, 89, 108, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(canvas);
    setTexture(t);
    return () => t.dispose();
  }, []);
  return texture;
}

type SceneProps = {
  state: NixiState;
  action: NixiActionRequest | null;
  talking: boolean;
  interactive: boolean;
  onReady: () => void;
};

function NixiScene({ state, action, talking, interactive, onReady }: SceneProps) {
  const gltf = useGLTF(NIXI_MODEL_URL, false);
  const model = useMemo(() => {
    const copy = cloneSkinned(gltf.scene) as THREE.Group;
    copy.traverse(o => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).frustumCulled = false;
    });
    return copy;
  }, [gltf.scene]);
  const clips = useMemo(() => prepareClips(gltf.animations), [gltf.animations]);
  const { actions } = useAnimations(clips, model);
  const shadow = useShadowTexture();

  const rig = useRef<THREE.Group>(null);
  const current = useRef<THREE.AnimationAction | null>(null);
  const activeAction = useRef<{ name: NixiAction; start: number } | null>(null);
  const stateStart = useRef(0);
  const celebrateStart = useRef<number | null>(null);

  // Refs keep the render loop free of re-subscriptions while props change.
  const talkingRef = useRef(talking);
  talkingRef.current = talking;
  const stateRef = useRef(state);
  stateRef.current = state;
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const notified = useRef(false);

  const head = useMemo(() => model.getObjectByName("Head") ?? null, [model]);
  const scratch = useMemo(() => ({ quat: new THREE.Quaternion(), euler: new THREE.Euler() }), []);

  const play = useCallback(
    (name: string, loop: boolean, timeScale: number) => {
      const next = actions[name];
      if (!next) return;
      if (current.current === next) {
        next.timeScale = timeScale;
        return;
      }
      const prev = current.current;
      next.reset();
      next.enabled = true;
      next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
      next.clampWhenFinished = !loop;
      next.setEffectiveWeight(1);
      next.setEffectiveTimeScale(timeScale);
      next.fadeIn(FADE).play();
      if (prev) prev.fadeOut(FADE);
      current.current = next;
    },
    [actions],
  );

  const applyBase = useCallback(() => {
    const act = activeAction.current;
    const now = performance.now();
    let clip: string = CLIP.idle;
    let loop = true;
    let timeScale = 1;

    if (act) {
      if (act.name === "care") timeScale = 0.9;
      else if (act.name === "booked") timeScale = 1.05;
      if (act.name !== "turn") {
        clip = CLIP.greet;
        loop = false;
      }
    } else if (state === "incoming") {
      clip = CLIP.walk;
      timeScale = 1.15;
    } else if (state === "greeting") {
      clip = CLIP.greet;
    } else if (state === "booked") {
      if (now - stateStart.current < BOOKED_HOLD_MS) {
        clip = CLIP.greet;
        timeScale = 1.05;
      }
    } else if (state === "thinking") {
      timeScale = 0.55;
    }
    play(clip, loop, timeScale);
  }, [play, state]);

  const applyBaseRef = useRef(applyBase);
  applyBaseRef.current = applyBase;

  // React to the demo state (idle, incoming, greeting, thinking, booked).
  useEffect(() => {
    stateStart.current = performance.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (state === "booked") {
      celebrateStart.current = performance.now() / 1000;
      timer = setTimeout(() => applyBaseRef.current(), BOOKED_HOLD_MS);
    }
    applyBaseRef.current();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [state]);

  // React to one-shot actions from the hero controls (Say Hi, Turn Around, Booking Done, Take Care).
  const actionId = action?.id ?? -1;
  const actionName = action?.name;
  useEffect(() => {
    if (!actionName || actionId < 0) return;
    activeAction.current = { name: actionName, start: performance.now() };
    if (actionName === "booked") celebrateStart.current = performance.now() / 1000;
    applyBaseRef.current();
    const timer = setTimeout(() => {
      activeAction.current = null;
      applyBaseRef.current();
    }, ACTION_MS[actionName]);
    return () => clearTimeout(timer);
  }, [actionId, actionName]);

  useFrame(({ clock }) => {
    const g = rig.current;
    if (!g) return;
    const t = clock.elapsedTime;
    const nowMs = performance.now();
    const s = stateRef.current;
    const isTalking = talkingRef.current;

    // Gentle floating and sway so Nixi feels alive without being distracting.
    let y = Math.sin(t * 1.25) * 0.028;
    let rx = Math.sin(t * 0.85) * 0.008;
    let ry = 0;
    let rz = Math.sin(t * 0.65) * 0.01;

    if (s === "incoming") {
      // Lean toward the caller and bob a little: attention-grabbing, but still friendly.
      rx += 0.055 + Math.sin(t * 6) * 0.018;
      y += Math.sin(t * 6) * 0.012;
    } else if (s === "thinking") {
      rz += 0.028;
      rx -= 0.02;
    }

    if (isTalking) {
      // No lip-sync in the GLB: a small rhythmic body movement accompanies the audio indicator.
      y += Math.abs(Math.sin(t * 7)) * 0.01;
      rx += Math.sin(t * 7) * 0.012;
    }

    if (celebrateStart.current !== null) {
      const elapsed = nowMs / 1000 - celebrateStart.current;
      if (elapsed >= CELEBRATE_MS / 1000) {
        celebrateStart.current = null;
      } else {
        const p = elapsed / (CELEBRATE_MS / 1000);
        y += Math.abs(Math.sin(Math.PI * p * 2)) * 0.1 * (1 - 0.4 * p);
        rz += Math.sin(Math.PI * p * 4) * 0.045 * Math.sin(Math.PI * p);
      }
    }

    const act = activeAction.current;
    if (act) {
      const elapsed = (nowMs - act.start) / 1000;
      if (act.name === "turn") {
        const p = Math.min(1, elapsed / (ACTION_MS.turn / 1000));
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        ry += eased * Math.PI * 2;
      } else if (act.name === "care") {
        const p = Math.min(1, elapsed / (ACTION_MS.care / 1000));
        rx += Math.sin(Math.PI * p) * 0.2;
      }
    }

    g.position.set(0, y, 0);
    g.rotation.set(rx, ry, rz);

    // Additive head movement, applied after the mixer has written the skeletal pose.
    if (head) {
      let pitch = 0;
      let yaw = 0;
      let roll = 0;
      if (s === "thinking") {
        pitch = -0.07;
        yaw = Math.sin(t * 0.5) * 0.08;
        roll = 0.11 + Math.sin(t * 0.9) * 0.025;
      } else if (s === "incoming") {
        roll = 0.05;
      }
      if (isTalking) {
        pitch += Math.sin(t * 8) * 0.025;
        roll += Math.sin(t * 4) * 0.018;
      }
      if (pitch || yaw || roll) {
        scratch.quat.setFromEuler(scratch.euler.set(pitch, yaw, roll, "YXZ"));
        head.quaternion.multiply(scratch.quat);
      }
    }

    // Tell the wrapper after the first frame is painted so it can fade out the static image.
    if (!notified.current) {
      notified.current = true;
      requestAnimationFrame(() => onReadyRef.current());
    }
  });

  return (
    <>
      <FitCamera />
      {/* The GLB material is emissive, so light only adds a little shape to the shading. */}
      <ambientLight intensity={1.2} />
      <directionalLight position={[2.5, 4, 3.5]} intensity={1.4} />
      <directionalLight position={[-2, 2.5, -1.5]} intensity={0.5} />
      <group ref={rig}>
        <primitive object={model} dispose={null} />
      </group>
      {shadow && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0]} scale={[1.5, 0.62, 1]}>
          <circleGeometry args={[0.5, 32]} />
          <meshBasicMaterial map={shadow} transparent depthWrite={false} />
        </mesh>
      )}
      {interactive && (
        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.7}
          target={[0, FRAME.centerY, 0]}
          minPolarAngle={Math.PI / 2 - 0.45}
          maxPolarAngle={Math.PI / 2 + 0.12}
        />
      )}
    </>
  );
}

class SceneErrorBoundary extends Component<{ children: ReactNode; onError: (error: unknown) => void }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    void info;
    this.props.onError(error);
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
}

/** Mount the Canvas only when the mascot is near the viewport to keep one active scene per section. */
function useNearViewport(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "320px 0px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return near;
}

export type Nixi3DProps = {
  state?: NixiState;
  action?: NixiActionRequest | null;
  talking?: boolean;
  interactive?: boolean;
  /** Show the audio-bar indicator while Nixi speaks. */
  indicator?: boolean;
  className?: string;
  fallbackSrc?: string;
  alt?: string;
};

export default function Nixi3D({
  state = "idle",
  action = null,
  talking = false,
  interactive = false,
  indicator = true,
  className = "",
  fallbackSrc = NIXI_FALLBACK_IMAGE,
  alt = "Nixi, the NIVARA AI receptionist",
}: Nixi3DProps) {
  const container = useRef<HTMLDivElement>(null);
  const near = useNearViewport(container);
  const reduced = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  const [supported, setSupported] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(modelLoadedOnce);

  useEffect(() => {
    setSupported(detectWebGL());
  }, []);

  // Show the static image again until the remounted scene has painted its first frame.
  useEffect(() => {
    if (!near) setReady(false);
  }, [near]);

  const handleReady = useCallback(() => {
    modelLoadedOnce = true;
    setReady(true);
  }, []);
  const handleError = useCallback((error: unknown) => {
    console.warn("[Nixi3D] 3D view failed. Showing the static image instead.", error);
    setFailed(true);
  }, []);

  // The static image is the fallback for loading, errors, reduced motion and unsupported devices.
  const show3D = supported === true && !failed && !reduced;
  const showCanvas = show3D && near;

  return (
    <div ref={container} className={`relative h-full w-full ${className}`}>
      {show3D && <span className="sr-only">{alt}</span>}
      <img
        src={fallbackSrc}
        alt={show3D ? "" : alt}
        aria-hidden={show3D || undefined}
        draggable={false}
        className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
          showCanvas && ready ? "opacity-0" : "opacity-100"
        }`}
      />
      {showCanvas && (
        <SceneErrorBoundary onError={handleError}>
          <Canvas
            frameloop="always"
            dpr={[1, 1.75]}
            camera={{ fov: 30, near: 0.1, far: 40, position: [0, FRAME.centerY, 4] }}
            gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          >
            <Suspense fallback={null}>
              <NixiScene
                state={state}
                action={action}
                talking={talking}
                interactive={interactive && finePointer}
                onReady={handleReady}
              />
            </Suspense>
          </Canvas>
        </SceneErrorBoundary>
      )}
      {showCanvas && !ready && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
          <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-deep shadow">
            Loading Nixi…
          </span>
        </div>
      )}
      {talking && indicator && (
        <div
          role="status"
          aria-label="Nixi is speaking"
          className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-end gap-1 rounded-full bg-white/90 px-3 py-2 shadow"
        >
          {[0, 1, 2, 3, 4].map(i => (
            <span key={i} className="nixi-bar w-1 rounded-full bg-rose" style={{ animationDelay: `${i * 110}ms` }} />
          ))}
        </div>
      )}
    </div>
  );
}

// One shared fetch/parse for every Canvas on the page. Client-only so SSR never calls the loader.
if (typeof window !== "undefined") useGLTF.preload(NIXI_MODEL_URL, false);

"use client";
import { useFrame, useLoader } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AnimationMixer, LoopOnce, MathUtils, Mesh } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// ARKit blendshape names
const both = (n: string, v: number) => ({ [n + "Left"]: v, [n + "Right"]: v });
export const emotions = {
  happy: both("mouthSmile", .7),
  excited: { ...both("mouthSmile", 1), ...both("eyeWide", .5), browInnerUp: .4 },
  curious: { browOuterUpLeft: .8, ...both("mouthSmile", .2) },
  confused: { browDownLeft: .7, browOuterUpRight: .7, ...both("mouthFrown", .3) },
  thinking: { ...both("eyeLookUp", .7), mouthPucker: .4 },
  surprised: { ...both("eyeWide", 1), browInnerUp: 1, jawOpen: .35 },
  listening: { browInnerUp: .3, ...both("mouthSmile", .3) },
  caring: { browInnerUp: .5, ...both("mouthSmile", .5), ...both("eyeSquint", .3) },
};
export type Emotion = keyof typeof emotions;

export default function NixiModel({ emotion, speaking, wave, onClick }: { emotion: Emotion; speaking: boolean; wave: number; onClick: () => void }) {
  const gltf = useLoader(GLTFLoader, "/nixi.glb");
  const mixer = useMemo(() => new AnimationMixer(gltf.scene), [gltf]);
  const head = useMemo(() => gltf.scene.getObjectByName("Head"), [gltf]);
  const base = useMemo(() => head?.rotation.clone(), [head]);
  const blink = useRef(2);

  useEffect(() => {
    const idle = gltf.animations.find(a => a.name === "Idle");
    if (idle) mixer.clipAction(idle).play();
    return () => { mixer.stopAllAction(); };
  }, [gltf, mixer]);

  useEffect(() => {
    const clip = gltf.animations.find(a => a.name === "Wave");
    if (!clip || !wave) return;
    const action = mixer.clipAction(clip).reset().setLoop(LoopOnce, 1).fadeIn(.3).play();
    const t = setTimeout(() => action.fadeOut(.4), clip.duration * 1000);
    return () => clearTimeout(t);
  }, [wave, gltf, mixer]);

  useFrame(({ clock, pointer }, dt) => {
    mixer.update(dt);
    const t = clock.elapsedTime;
    blink.current -= dt;
    if (blink.current < -.15) blink.current = 2 + Math.random() * 3;
    const want: Record<string, number> = { ...emotions[emotion] };
    if (blink.current < 0) Object.assign(want, both("eyeBlink", 1));
    if (speaking) want.jawOpen = Math.abs(Math.sin(t * 11) * Math.sin(t * 7)) * .6;
    want.eyeLookOutLeft = want.eyeLookInRight = Math.max(0, -pointer.x);
    want.eyeLookInLeft = want.eyeLookOutRight = Math.max(0, pointer.x);
    gltf.scene.traverse(o => {
      const m = o as Mesh;
      if (!m.morphTargetDictionary || !m.morphTargetInfluences) return;
      for (const [name, i] of Object.entries(m.morphTargetDictionary))
        m.morphTargetInfluences[i] = MathUtils.damp(m.morphTargetInfluences[i], want[name] ?? 0, name.startsWith("eyeBlink") || name === "jawOpen" ? 30 : 8, dt);
    });
    if (head && base) {
      head.rotation.y = MathUtils.damp(head.rotation.y, base.y + pointer.x * .35, 4, dt);
      head.rotation.x = MathUtils.damp(head.rotation.x, base.x - pointer.y * .2, 4, dt);
    }
    gltf.scene.position.y = -1.6 + Math.sin(t * 1.6) * .008; // breathing
  });
  return <primitive object={gltf.scene} onClick={onClick} />;
}

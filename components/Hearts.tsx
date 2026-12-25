"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Group, Shape } from "three";

const s = new Shape();
s.moveTo(0, -1); s.bezierCurveTo(-2, .3, -.8, 1.6, 0, .6); s.bezierCurveTo(.8, 1.6, 2, .3, 0, -1);

function Ring() {
  const g = useRef<Group>(null);
  useFrame(({ clock }) => g.current?.children.forEach((c, i) => {
    c.rotation.y = clock.elapsedTime * .6 + i;
    c.position.y = Math.sin(clock.elapsedTime + i) * .4 + (i % 3) * 1.8 - 1.8;
  }));
  return <group ref={g}>{[-3, 2.8, -2.4, 3.2, -3.2, 2.4].map((x, i) =>
    <mesh key={i} position={[x, 0, -1]} scale={.22}>
      <extrudeGeometry args={[s, { depth: .4, bevelSize: .15, bevelThickness: .15 }]} />
      <meshStandardMaterial color={i % 2 ? "#D9A0AA" : "#C98291"} />
    </mesh>)}</group>;
}
export default function Hearts() {
  return <Canvas className="!absolute inset-0" camera={{ position: [0, 0, 8] }} dpr={[1, 1.5]}>
    <ambientLight intensity={1.6} /><directionalLight position={[3, 4, 5]} intensity={1.5} /><Ring />
  </Canvas>;
}

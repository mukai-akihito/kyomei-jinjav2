"use client";

import { useMemo } from "react";
import * as THREE from "three";

const red = "#8e2630";
const darkRed = "#52151d";
const wood = "#24161a";

export default function ShrineGrounds() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, -20]}>
        <planeGeometry args={[90, 130]} />
        <meshStandardMaterial color="#060b0d" roughness={1} />
      </mesh>
      <StonePath />
      <Torii position={[0, 0, 7]} scale={1.2} />
      <Torii position={[0, 0, -17]} scale={0.78} />
      <LanternRows />
      <Shrine />
      <Trees />
    </group>
  );
}

function StonePath() {
  return (
    <group>
      {Array.from({ length: 30 }, (_, index) => {
        const z = 15 - index * 1.75;
        return (
          <mesh
            key={index}
            position={[(index % 3 - 1) * 0.08, 0.02, z]}
            rotation={[-Math.PI / 2, 0, (index % 2) * 0.025]}
          >
            <planeGeometry args={[5.8, 1.55]} />
            <meshStandardMaterial
              color={index % 2 ? "#252b2d" : "#303638"}
              roughness={0.95}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function Torii({
  position,
  scale,
}: {
  position: [number, number, number];
  scale: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[-4.2, 3.9, 0]}>
        <cylinderGeometry args={[0.37, 0.48, 8, 16]} />
        <meshStandardMaterial color={red} roughness={0.7} />
      </mesh>
      <mesh position={[4.2, 3.9, 0]}>
        <cylinderGeometry args={[0.37, 0.48, 8, 16]} />
        <meshStandardMaterial color={red} roughness={0.7} />
      </mesh>
      <mesh position={[0, 6.8, 0]}>
        <boxGeometry args={[9.2, 0.65, 0.62]} />
        <meshStandardMaterial color={darkRed} />
      </mesh>
      <mesh position={[0, 7.55, 0]}>
        <boxGeometry args={[11, 0.48, 0.82]} />
        <meshStandardMaterial color={red} />
      </mesh>
      <mesh position={[0, 6.05, 0]}>
        <boxGeometry args={[7.2, 0.32, 0.46]} />
        <meshStandardMaterial color="#b74443" />
      </mesh>
      <mesh position={[0, 5.32, 0.02]}>
        <boxGeometry args={[1.45, 0.92, 0.35]} />
        <meshStandardMaterial color="#151114" />
      </mesh>
    </group>
  );
}

function LanternRows() {
  return (
    <group>
      {Array.from({ length: 10 }, (_, index) => {
        const z = 6 - index * 4.2;
        return (
          <group key={index}>
            <Lantern position={[-4.4, 0, z]} />
            <Lantern position={[4.4, 0, z]} />
          </group>
        );
      })}
    </group>
  );
}

function Lantern({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[0.22, 2, 0.22]} />
        <meshStandardMaterial color="#252526" />
      </mesh>
      <mesh position={[0, 2.05, 0]}>
        <boxGeometry args={[0.8, 0.78, 0.8]} />
        <meshStandardMaterial
          color="#d9a464"
          emissive="#e6833c"
          emissiveIntensity={1.5}
        />
      </mesh>
      <mesh position={[0, 2.55, 0]}>
        <cylinderGeometry args={[0.7, 0.48, 0.25, 4]} />
        <meshStandardMaterial color="#242126" />
      </mesh>
      <pointLight
        position={[0, 2.1, 0]}
        intensity={5}
        distance={8}
        color="#f0a05f"
      />
    </group>
  );
}

function Shrine() {
  return (
    <group position={[0, 0, -39]}>
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[13, 2.4, 7]} />
        <meshStandardMaterial color={wood} />
      </mesh>
      <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[10, 4.2, 4]} />
        <meshStandardMaterial color="#15141b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.2, 3.55]}>
        <boxGeometry args={[4.6, 3.5, 0.3]} />
        <meshStandardMaterial color="#3b171b" />
      </mesh>
      {[-5, -2.5, 2.5, 5].map((x) => (
        <mesh key={x} position={[x, 1.8, 3.7]}>
          <cylinderGeometry args={[0.18, 0.22, 3.8, 12]} />
          <meshStandardMaterial color={red} />
        </mesh>
      ))}
      <mesh position={[0, 0.3, 4]}>
        <boxGeometry args={[15, 0.55, 3]} />
        <meshStandardMaterial color="#292727" />
      </mesh>
    </group>
  );
}

function Trees() {
  const trees = useMemo(
    () =>
      Array.from({ length: 34 }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        return {
          x: side * (9 + Math.random() * 18),
          z: 15 - Math.random() * 68,
          scale: 0.8 + Math.random() * 1.4,
          rotation: Math.random() * Math.PI,
        };
      }),
    [],
  );

  return (
    <group>
      {trees.map((tree, index) => (
        <group
          key={index}
          position={[tree.x, 0, tree.z]}
          scale={tree.scale}
          rotation={[0, tree.rotation, 0]}
        >
          <mesh position={[0, 2.4, 0]}>
            <cylinderGeometry args={[0.35, 0.5, 5, 9]} />
            <meshStandardMaterial color="#151215" roughness={1} />
          </mesh>
          {[3.8, 5.3, 6.7].map((y, level) => (
            <mesh key={y} position={[0, y, 0]}>
              <coneGeometry args={[2.7 - level * 0.35, 3.5, 7]} />
              <meshStandardMaterial color="#06120f" roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function Environment() {
  return (
    <>
      <StarField />
      <Moon />
      <Mist />
      <Mountains />
    </>
  );
}

function StarField() {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const array = new Float32Array(1800 * 3);
    for (let i = 0; i < 1800; i += 1) {
      const radius = 65 + Math.random() * 85;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.05 + Math.random() * 0.9);
      array[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      array[i * 3 + 1] = Math.abs(radius * Math.cos(phi)) + 3;
      array[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 35;
    }
    return array;
  }, []);

  useFrame(({ clock }) => {
    if (points.current) points.current.rotation.y = clock.elapsedTime * 0.002;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#dcecff"
        size={0.18}
        sizeAttenuation
        transparent
        opacity={0.82}
        depthWrite={false}
      />
    </points>
  );
}

function Moon() {
  return (
    <group position={[-31, 31, -72]}>
      <mesh>
        <sphereGeometry args={[5.4, 48, 48]} />
        <meshBasicMaterial color="#f3efd9" />
      </mesh>
      <mesh scale={1.12}>
        <sphereGeometry args={[5.4, 32, 32]} />
        <meshBasicMaterial
          color="#dce8ff"
          transparent
          opacity={0.09}
          depthWrite={false}
        />
      </mesh>
      <pointLight intensity={35} distance={90} color="#c8d7ff" />
    </group>
  );
}

function Mist() {
  const group = useRef<THREE.Group>(null);
  const clouds = useMemo(
    () =>
      Array.from({ length: 18 }, (_, index) => ({
        x: -28 + Math.random() * 56,
        y: 0.3 + Math.random() * 2.4,
        z: 10 - Math.random() * 78,
        scale: 5 + Math.random() * 11,
        phase: index * 0.8,
      })),
    [],
  );

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.position.x = Math.sin(clock.elapsedTime * 0.045) * 4;
    }
  });

  return (
    <group ref={group}>
      {clouds.map((cloud) => (
        <mesh
          key={cloud.phase}
          position={[cloud.x, cloud.y, cloud.z]}
          rotation={[-Math.PI / 2, 0, cloud.phase]}
          scale={[cloud.scale, cloud.scale * 0.34, 1]}
        >
          <circleGeometry args={[1, 32]} />
          <meshBasicMaterial
            color="#9aa8c1"
            transparent
            opacity={0.025}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

function Mountains() {
  return (
    <group position={[0, -2, -78]}>
      {[-45, -28, -10, 8, 28, 47].map((x, index) => (
        <mesh
          key={x}
          position={[x, 8 + (index % 2) * 2, index % 2 ? 5 : 0]}
          rotation={[0, 0, 0]}
        >
          <coneGeometry args={[18, 28 + (index % 3) * 5, 4]} />
          <meshStandardMaterial color="#080d18" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

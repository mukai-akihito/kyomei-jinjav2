"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export default function CameraController() {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const dragging = useRef(false);
  const previous = useRef({ x: 0, y: 0 });
  const yaw = useRef(0);
  const pitch = useRef(-0.06);

  useEffect(() => {
    const canvas = gl.domElement;
    const down = (event: PointerEvent) => {
      dragging.current = true;
      previous.current = { x: event.clientX, y: event.clientY };
      canvas.setPointerCapture?.(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!dragging.current) return;
      const dx = event.clientX - previous.current.x;
      const dy = event.clientY - previous.current.y;
      yaw.current -= dx * 0.0035;
      pitch.current = THREE.MathUtils.clamp(
        pitch.current - dy * 0.003,
        -0.45,
        1.05,
      );
      previous.current = { x: event.clientX, y: event.clientY };
    };
    const up = () => {
      dragging.current = false;
    };
    const keyDown = (event: KeyboardEvent) => {
      keys.current[event.key.toLowerCase()] = true;
    };
    const keyUp = (event: KeyboardEvent) => {
      keys.current[event.key.toLowerCase()] = false;
    };

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
    };
  }, [gl]);

  useFrame((_, delta) => {
    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;

    const forward = new THREE.Vector3(
      -Math.sin(yaw.current),
      0,
      -Math.cos(yaw.current),
    );
    const right = new THREE.Vector3(
      Math.cos(yaw.current),
      0,
      -Math.sin(yaw.current),
    );
    const movement = new THREE.Vector3();
    const pressed = keys.current;

    if (pressed.w || pressed.arrowup) movement.add(forward);
    if (pressed.s || pressed.arrowdown) movement.sub(forward);
    if (pressed.d || pressed.arrowright) movement.add(right);
    if (pressed.a || pressed.arrowleft) movement.sub(right);

    if (movement.lengthSq() > 0) {
      movement.normalize().multiplyScalar(delta * 5);
      camera.position.add(movement);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -13, 13);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -35, 18);
      camera.position.y = 3.3;
    }
  });

  return null;
}

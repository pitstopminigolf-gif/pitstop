"use client";

// Lo que se repite (árboles, conos, llantas, postes) se dibuja como una sola InstancedMesh:
// una llamada de dibujo por pieza en vez de una por objeto.

import { useEffect, useMemo } from "react";
import * as THREE from "three";

const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();

/** Matriz de posición, rotación (XYZ) y escala uniforme. */
export function mat4(x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) {
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.setScalar(s));
}

export function Instanced({
  geometry,
  material,
  matrices,
  castShadow = false,
  receiveShadow = false,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  matrices: THREE.Matrix4[];
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    return m;
  }, [geometry, material, matrices]);
  useEffect(() => () => mesh.dispose(), [mesh]);
  return <primitive object={mesh} castShadow={castShadow} receiveShadow={receiveShadow} />;
}

'use client';

import { useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { separateNodes, type CollisionNode } from '@/lib/constellation-collisions';

export type ConstellationBody = {
  object: THREE.Group; home: THREE.Vector3; target: THREE.Vector3; velocity: THREE.Vector3;
  radius: number; labelOffset: [number, number, number]; inverseMass: number; reserveLabel: boolean;
  scale: RefObject<number>; dragging: RefObject<boolean>; label: RefObject<HTMLDivElement | null>;
  measured?: { element: HTMLElement; text: string; width: number; height: number };
};
export type ConstellationBodies = RefObject<Map<string, ConstellationBody>>;
type Projected = CollisionNode & { body: ConstellationBody; z: number; pixel: number; startX: number; startY: number };

/** A small contact solver, shared by overview, selection and pointer dragging. */
export function ConstellationPhysics({ bodies, positions, visible, animate }: {
  bodies: ConstellationBodies; positions: RefObject<Map<string, THREE.Vector3>>; visible: boolean; animate: boolean;
}) {
  const { camera, size, invalidate } = useThree();
  const previous = useRef<ConstellationBody[]>([]);
  const wasAnimating = useRef(animate);
  const needsStaticSolve = useRef(true);
  const cameraMatrix = useRef<number[]>([]);
  const scratch = useMemo(() => ({ point: new THREE.Vector3(), label: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(), change: new THREE.Vector3() }), []);
  const bounds = { left: 12, right: size.width - 12, top: 34, bottom: size.height - (size.width < 720 ? 96 : 72) };

  const project = (body: ConstellationBody, home: boolean): Projected => {
    const position = home ? body.home : body.object.position;
    const p = scratch.point.copy(position).project(camera);
    const x = (p.x + 1) * size.width / 2, y = (1 - p.y) * size.height / 2, z = p.z;
    const cameraPoint = scratch.point.copy(position).applyMatrix4(camera.matrixWorldInverse);
    const depth = -cameraPoint.z;
    const pixel = 2 * Math.max(.1, depth) * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)) / size.height;
    const scaled = home ? 1.1 : Math.max(.05, body.scale.current);
    // At the edges of a wide perspective view a sphere's silhouette is wider
    // than radius / depth. Reserve that full silhouette, including its ring.
    const perspective = Math.sqrt(1 + (cameraPoint.x ** 2 + cameraPoint.y ** 2) / Math.max(.01, depth ** 2)) / Math.max(.2, 1 - body.radius * scaled / Math.max(.1, depth));
    const result: Projected = { body, x, y, z, pixel, startX: x, startY: y,
      radius: body.radius * scaled / pixel * perspective,
      inverseMass: body.dragging.current ? 0 : body.inverseMass,
      vx: body.velocity.dot(scratch.right) / pixel, vy: -body.velocity.dot(scratch.up) / pixel };
    if (body.measured && (home || body.scale.current > .5)) {
      const anchor = scratch.label.copy(position); anchor.x += body.labelOffset[0]; anchor.y += body.labelOffset[1]; anchor.z += body.labelOffset[2]; anchor.project(camera);
      result.label = { x: (anchor.x + 1) * size.width / 2 - x, y: (1 - anchor.y) * size.height / 2 - y, width: body.measured.width, height: body.measured.height };
    }
    return result;
  };

  // Solve the resting positions first. Springs then have reachable, separated
  // destinations instead of continually fighting an overlapping layout.
  useFrame(() => {
    if (!visible) return;
    camera.updateMatrixWorld();
    const entries = [...bodies.current.values()];
    let changed = entries.length !== previous.current.length || entries.some((body, index) => previous.current[index] !== body);
    for (const body of entries) {
      // Hover hints are overlays, not physical objects. Letting them change
      // the layout moves the hovered sphere out from under the pointer.
      const element = body.reserveLabel ? body.label.current : null;
      if (!element) { if (body.measured) changed = true; body.measured = undefined; }
      else if (body.measured?.element !== element || body.measured.text !== element.textContent) {
        body.measured = { element, text: element.textContent ?? '', width: element.offsetWidth, height: element.offsetHeight };
        changed = true;
      }
    }
    const matrix = [...camera.matrixWorld.elements, ...camera.projectionMatrix.elements, size.width, size.height];
    if (matrix.some((value, index) => Math.abs(value - (cameraMatrix.current[index] ?? Infinity)) > .00001)) changed = true;
    if (!changed) return;
    needsStaticSolve.current = true;
    previous.current = entries; cameraMatrix.current = matrix;
    scratch.right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    scratch.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const nodes = entries.map(body => project(body, true));
    separateNodes(nodes, bounds, 50, 12);
    for (const node of nodes) node.body.target.set(node.x / size.width * 2 - 1, 1 - node.y / size.height * 2, node.z).unproject(camera);
    invalidate();
  }, -3);

  // Pause freezes the resolved arrangement, including collision offsets.
  // Snapping back to the original spring targets can reintroduce contacts.
  useFrame(() => {
    if (!visible) return;
    if (wasAnimating.current && !animate) {
      needsStaticSolve.current = true;
      for (const body of bodies.current.values()) {
        body.target.copy(body.object.position);
        body.velocity.set(0, 0, 0);
      }
    }
    wasAnimating.current = animate;
  }, -2.5);

  // Resolve actual contacts after integration. The impulse changes velocity,
  // so nearby planets visibly bounce away when a branch expands or is dragged.
  useFrame(() => {
    if (!visible) return;
    const dragging = [...bodies.current.values()].some(body => body.dragging.current);
    // A paused scene resolves each new layout once, then rests. Tiny residual
    // contacts against a boundary must not keep scheduling frames indefinitely.
    if (!animate && !dragging && !needsStaticSolve.current) return;
    scratch.right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    scratch.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const nodes = [...bodies.current.values()].filter(body => body.scale.current > .08).map(body => project(body, false));
    separateNodes(nodes, bounds, animate || dragging ? 12 : 60, 5, animate);
    for (const node of nodes) {
      const body = node.body;
      if (Math.abs(node.x - node.startX) + Math.abs(node.y - node.startY) > .01) {
        body.object.position.set(node.x / size.width * 2 - 1, 1 - node.y / size.height * 2, node.z).unproject(camera);
        // A paused node must keep its resolved position. Otherwise the next
        // frame snaps it back into contact and needlessly redraws forever.
        if (!animate && !body.dragging.current) body.target.copy(body.object.position);
        const oldX = body.velocity.dot(scratch.right), oldY = body.velocity.dot(scratch.up);
        body.velocity.addScaledVector(scratch.right, node.vx * node.pixel - oldX).addScaledVector(scratch.up, -node.vy * node.pixel - oldY);
        invalidate();
      }
      body.object.updateMatrixWorld();
    }
    for (const [id, body] of bodies.current) {
      const cached = positions.current.get(id);
      if (cached) cached.copy(body.object.position); else positions.current.set(id, body.object.position.clone());
    }
    needsStaticSolve.current = animate || dragging;
  }, -.5);
  return null;
}

'use client';

import { projectPath } from '@/lib/project-address';
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls, useCursor } from '@react-three/drei';
import Link from 'next/link';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { projects } from '@/lib/projects';
import { ConstellationPhysics, type ConstellationBody, type ConstellationBodies } from '@/components/constellation-physics';
import { branchLayout, orbitCenter, orbitPoint, orbits, orbitTilt, ringTilt, sunTile } from '@/lib/orbit-layout';
import type { SceneFailure } from '@/lib/scene-status';
import type { CameraView } from '@/lib/home-view';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { graphTitles, projectFocusSide, type FocusSide, type GraphSelection } from '@/lib/graph';

type Point = [number, number, number];
type Item = { id: string; kind: 'root' | 'project' | 'technology'; label: string; position: Point; labelOffset?: Point; kickDirection?: Point; spawn?: Point; spawnFrom?: string; delay?: number; quiet?: boolean; muted?: boolean; radius: number; active: boolean; index: number; onSelect?: () => void };
type LabelPortal = React.RefObject<HTMLDivElement>;
type Props = { idleDrift?: boolean; onOpenProject?: (index: number) => void; initialView?: CameraView; onViewChange?: (view: CameraView) => void; projectDirections?: React.RefObject<Map<number, FocusSide>>; onUnavailable: (reason: SceneFailure) => void; onReady: () => void; interaction: { nodeId: string; revision: number }; selection: GraphSelection; onProject: (index: number) => void; onTechnology: (index: number) => void; onReset: () => void; animate: boolean; reducedMotion: boolean; visible: boolean; view: { reset: number; zoom: number } };
// A shared baked material replaces per-sphere physical lighting, fog and
// clearcoat passes. Sample in view space to keep the light fixed as we orbit.
const planetVertex = `
  varying vec2 surface;
  void main() {
    vec4 point = modelViewMatrix * vec4(position, 1.);
    vec3 n = normalize(normalMatrix * normal);
    vec3 eye = normalize(-point.xyz);
    vec3 right = normalize(vec3(eye.z, 0., -eye.x));
    surface = vec2(dot(right, n), dot(cross(eye, right), n));
    gl_Position = projectionMatrix * point;
  }`;
const planetFragment = `
  varying vec2 surface;
  uniform sampler2D atlas;
  uniform vec2 tile;
  uniform float light;
  uniform float alpha;
  void main() {
    vec2 uv = (tile + .5 + surface * .485) / vec2(6., 3.);
    vec3 pigment = texture2D(atlas, uv).rgb;
    gl_FragColor = vec4(pigment * light, alpha);
  }`;
const overview = projects.map((_, index) => orbitPoint(index));
const fov = 18;

const SphereNode = memo(function SphereNode({ atlas, item, bodies, onOpenProject, idleDrift, animate, reducedMotion, visible, restorePosition, dragPointerRef, onDrag, onPosition, labelPortal, positions, anchors, pixelScale, pulse, pulseStrength }: { atlas: THREE.Texture; idleDrift?: boolean; bodies: ConstellationBodies; onOpenProject?: (index: number) => void; anchors: Item[]; pixelScale: number; pulse: number; pulseStrength: number; positions: React.RefObject<Map<string, THREE.Vector3>>; labelPortal: LabelPortal; item: Item; animate: boolean; reducedMotion: boolean; visible: boolean; restorePosition: boolean; dragPointerRef: React.RefObject<number | null>; onDrag: (dragging: boolean, cancel?: () => void) => void; onPosition: (id: string, position: THREE.Vector3) => void }) {
  const { t } = usePortfolioLanguage();
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>>(null);
  const label = useRef<HTMLDivElement>(null);
  const ripple = useRef(0);
  const driftTime = useRef(0);
  const motionTime = useRef(0);
  const [hovered, setHovered] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hover = () => { clearTimeout(hoverTimer.current); setHovered(true); };
  const leave = () => { clearTimeout(hoverTimer.current); hoverTimer.current = setTimeout(() => setHovered(false), 160); };
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  useCursor(hovered, item.kind === 'root' ? 'pointer' : 'grab');
  const offset = useRef(new THREE.Vector3());
  const velocity = useRef(new THREE.Vector3());
  const entrance = useRef<{ from: THREE.Vector3; start: number } | null>(null);
  const [initialPosition] = useState<Point>(() => restorePosition ? item.position : item.spawn ?? item.position);
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0, time: 0 });
  const releaseVelocity = useRef(new THREE.Vector3());
  const moved = useRef(0);
  const pressed = useRef(false);
  const scaleValue = useRef(item.spawn && !restorePosition ? 0 : 1);
  const scaleVelocity = useRef(0);
  const lastPulse = useRef(0);
  const spawned = useRef(false);
  const pointerId = useRef<number | null>(null);
  const scratch = useMemo(() => ({ target: new THREE.Vector3(), tug: new THREE.Vector3(), delta: new THREE.Vector3(), anchor: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(), movement: new THREE.Vector3() }), []);
  const staticMotion = reducedMotion || !animate;
  const size = item.radius;
  const body = useRef<ConstellationBody | null>(null);
  useLayoutEffect(() => {
    if (!group.current) return;
    const entry: ConstellationBody = { object: group.current, home: new THREE.Vector3(...item.position), target: new THREE.Vector3(...item.position), velocity: velocity.current,
      radius: item.radius * (item.kind === 'root' || item.active ? 1.35 : 1), labelOffset: item.labelOffset ?? [0, -item.radius - pixelScale * (item.kind === 'project' ? 32 : 25), .05],
      inverseMass: item.kind === 'root' || item.kind === 'project' && item.active ? 0 : item.kind === 'technology' ? .25 : 1,
      reserveLabel: !item.quiet, scale: scaleValue, dragging, label };
    body.current = entry; bodies.current.set(item.id, entry);
    const registry = bodies.current;
    return () => { registry.delete(item.id); };
  }, [bodies, item, pixelScale]);
  const { camera, size: screen, invalidate } = useThree();
  const tile = item.kind === 'root' ? sunTile : item.kind === 'technology' ? 7 : item.index % sunTile;
  const tilt = item.kind === 'project' ? ringTilt(tile) : 0;
  const alpha = item.muted ? .21 : 1;
  const uniforms = useMemo(() => ({
    atlas: { value: atlas }, tile: { value: new THREE.Vector2(tile % 6, 2 - Math.floor(tile / 6)) },
    light: { value: hovered ? 1.24 : 1 }, alpha: { value: alpha },
  }), [atlas, tile, hovered, alpha]);
  useEffect(() => {
    if (pulse > 0 && pulse !== lastPulse.current && !staticMotion) {
      scaleValue.current = 1 - .035 * pulseStrength;
      scaleVelocity.current = .5 * pulseStrength;
      velocity.current.addScaledVector(scratch.delta.set(...(item.kickDirection ?? [0, 1, 0])), pixelScale * 28 * pulseStrength);
      velocity.current.z += pixelScale * 12 * pulseStrength;
      if (pulseStrength === 1) ripple.current = 1;
    }
    lastPulse.current = pulse;
    invalidate();
  }, [pulse, pulseStrength, staticMotion, pixelScale, item.kickDirection, invalidate, scratch]);
  useEffect(() => {
    if (spawned.current) return;
    spawned.current = true;
    const origin = item.spawnFrom ? positions.current.get(item.spawnFrom) : null;
    if (origin && group.current && !staticMotion && !restorePosition) {
      entrance.current = { from: origin.clone(), start: performance.now() + (item.delay ?? 0) * 1000 };
      group.current.position.copy(origin);
    }
    invalidate();
  }, [item.spawnFrom, item.delay, positions, staticMotion, restorePosition, invalidate]);
  useEffect(() => { offset.current.set(0, 0, 0); invalidate(); }, [item.position, invalidate]);
  const cancelDrag = useCallback(() => {
    if (!dragging.current) return;
    if (dragPointerRef.current === pointerId.current) dragPointerRef.current = null;
    pressed.current = false; dragging.current = false; pointerId.current = null;
    offset.current.set(0, 0, 0); releaseVelocity.current.set(0, 0, 0);
    onDrag(false); invalidate();
  }, [onDrag, invalidate, dragPointerRef]);
  useEffect(() => { if (!visible) cancelDrag(); }, [visible, cancelDrag]);
  useEffect(() => {
    const cache = positions.current;
    return () => { cache.delete(item.id); cancelDrag(); };
  }, [item.id, positions, cancelDrag]);
  useFrame((_, delta) => {
    if (!visible || !group.current) return;
    const step = Math.min(delta, 1 / 30);
    if (animate && !hovered) motionTime.current += step;
    // R3F resets its clock when switching frame modes. Keep a local phase so
    // leaving and re-entering the viewport resumes the same gentle drift.
    const time = motionTime.current;
    const target = scratch.target.copy(body.current?.target ?? scratch.anchor.set(...item.position)).add(offset.current);
    if (idleDrift && item.kind === 'project' && !dragging.current) {
      // Ease away from the last settled position and freeze under the pointer.
      if (!hovered) driftTime.current += Math.min(delta, .12);
      const phase = driftTime.current * (.91 + item.index % 4 * .08) + item.index * 1.37;
      const amplitude = pixelScale * THREE.MathUtils.smoothstep(driftTime.current, 0, 1.2);
      target.x += Math.cos(phase * .73) * amplitude * 1.3;
      target.y += Math.sin(phase) * amplitude * 3;
    } else driftTime.current = 0;
    if (animate && !dragging.current && item.kind !== 'root' && !item.muted) {
      const phase = item.index * 1.37 + (item.kind === 'technology' ? 2 : 0);
      const drift = item.kind === 'project' && !item.active ? 7 : 2;
      const sway = Math.sin(time * .24 + phase) * pixelScale * drift;
      target.x += sway;
      target.y += Math.sin(time * .31 + phase) * pixelScale * drift;
      target.z += Math.cos(time * .22 + phase) * pixelScale * drift * 2;
    }
    if (!staticMotion && !dragging.current && item.kind !== 'root') {
      // Small coupled springs let a pulled sphere gently tug its connections.
      const tug = scratch.tug.set(0, 0, 0);
      for (const anchor of anchors) {
        const current = positions.current.get(anchor.id);
        if (current) {
          const weight = anchor.id === (item.kind === 'project' ? 'root' : item.spawnFrom) ? .09 : .035;
          tug.addScaledVector(scratch.delta.copy(current).sub(scratch.anchor.set(...anchor.position)), weight);
        }
      }
      tug.clampLength(0, pixelScale * 9);
      target.add(tug);
    }
    // A delayed frame must not freeze a half-open branch. Advance the
    // entrance by wall time, then hand the final positions back to springs.
    if (staticMotion || dragging.current) entrance.current = null;
    const opening = entrance.current;
    const positionChanged = group.current.position.distanceToSquared(target) > .000001;
    if (staticMotion || dragging.current || item.kind === 'root') {
      group.current.position.copy(target);
      if (dragging.current && !staticMotion && performance.now() - last.current.time < 80) velocity.current.copy(releaseVelocity.current);
      else velocity.current.set(0, 0, 0);
    }
    else if (opening) {
      const progress = THREE.MathUtils.clamp((performance.now() - opening.start) / 480, 0, 1);
      group.current.position.lerpVectors(opening.from, target, 1 - (1 - progress) ** 3);
      velocity.current.set(0, 0, 0);
      scaleValue.current = THREE.MathUtils.smoothstep(progress, 0, .74);
      scaleVelocity.current = 0;
      if (progress === 1) entrance.current = null;
    }
    else {
      velocity.current.addScaledVector(scratch.delta.copy(target).sub(group.current.position), step * 64);
      velocity.current.multiplyScalar(Math.exp(-step * 8.5));
      group.current.position.addScaledVector(velocity.current, step);
    }
    const scaleTarget = pressed.current ? .94 : 1;
    if (staticMotion) { scaleValue.current = scaleTarget; scaleVelocity.current = 0; }
    else if (!opening) {
      scaleVelocity.current += (scaleTarget - scaleValue.current) * step * 75;
      scaleVelocity.current *= Math.exp(-step * 10);
      scaleValue.current += scaleVelocity.current * step;
    }
    const squash = 1 - scaleValue.current;
    shell.current?.scale.set(size * scaleValue.current * (1 + squash * .35), size * scaleValue.current * (1 - squash * .35), size * scaleValue.current);
    if (label.current) {
      const opacity = staticMotion ? '1' : String(THREE.MathUtils.clamp((scaleValue.current - .45) / .55, 0, 1));
      if (label.current.style.opacity !== opacity) label.current.style.opacity = opacity;
    }
    if (halo.current) {
      ripple.current = staticMotion ? 0 : Math.max(0, ripple.current - step * 1.8);
      halo.current.visible = ripple.current > 0;
      halo.current.quaternion.copy(camera.quaternion);
      halo.current.scale.setScalar(1 + (1 - ripple.current) * 1.2);
      halo.current.material.opacity = ripple.current * ripple.current * .32;
    }
    onPosition(item.id, group.current.position);
    // HTML labels need the next frame's updated world matrices after an immediate move.
    if (ripple.current > 0 || (staticMotion && positionChanged && !idleDrift) || group.current.position.distanceToSquared(target) > .000004 || velocity.current.lengthSq() > .0001 || entrance.current || Math.abs(scaleValue.current - scaleTarget) > .002 || Math.abs(scaleVelocity.current) > .01) invalidate();
  }, -2);
  function down(event: ThreeEvent<PointerEvent>) {
    if (event.button !== 0) return;
    if (dragPointerRef.current !== null) { event.stopPropagation(); return; }
    dragPointerRef.current = event.pointerId;
    event.stopPropagation(); pressed.current = true; dragging.current = true; pointerId.current = event.pointerId; moved.current = 0;
    if (group.current) offset.current.copy(group.current.position).sub(body.current?.target ?? scratch.anchor.set(...item.position));
    releaseVelocity.current.set(0, 0, 0); last.current.x = event.clientX; last.current.y = event.clientY; last.current.time = event.timeStamp; onDrag(true, cancelDrag);
    (event.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(event.pointerId);
    invalidate();
  }
  function move(event: ThreeEvent<PointerEvent>) {
    if (!dragging.current || pointerId.current !== event.pointerId) return;
    event.stopPropagation();
    const dx = event.clientX - last.current.x; const dy = event.clientY - last.current.y;
    moved.current += Math.abs(dx) + Math.abs(dy);
    // The central reference stays fixed even while the surrounding graph moves.
    if (item.kind === 'root') { last.current.x = event.clientX; last.current.y = event.clientY; return; }
    const depth = group.current ? camera.position.distanceTo(group.current.position) : camera.position.length();
    const pixel = 2 * depth * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)) / screen.height;
    const right = scratch.right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    const up = scratch.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const movement = scratch.movement.copy(right).multiplyScalar(dx * pixel).addScaledVector(up, -dy * pixel);
    offset.current.add(movement).clampLength(0, pixelScale * 85);
    releaseVelocity.current.lerp(movement.divideScalar(THREE.MathUtils.clamp((event.timeStamp - last.current.time) / 1000, .008, .05)), .45).clampLength(0, pixelScale * 260);
    last.current.x = event.clientX; last.current.y = event.clientY; last.current.time = event.timeStamp; invalidate();
  }
  function up(event: ThreeEvent<PointerEvent>) {
    if (!dragging.current || pointerId.current !== event.pointerId) return;
    dragPointerRef.current = null;
    event.stopPropagation(); pressed.current = false; dragging.current = false; pointerId.current = null; onDrag(false);
    (event.target as unknown as { releasePointerCapture: (id: number) => void }).releasePointerCapture(event.pointerId);
    offset.current.set(0, 0, 0);
    if (moved.current < 6 && item.onSelect) item.onSelect();
    else if (!staticMotion) {
      // Preserve the release direction briefly before the spring settles home.
      if (event.timeStamp - last.current.time < 100) velocity.current.copy(releaseVelocity.current).multiplyScalar(.35);
      scaleVelocity.current = .35;
    }
    invalidate();
  }
  const labelClass = `space-label label-${item.kind} ${item.active ? 'active' : ''}`;
  const labelContent = item.kind === 'root' ? <strong>{t('My work')}</strong>
    : <>{item.kind === 'project' && <span>{t(projects[item.index].kind === 'commercial' ? 'Work' : 'Personal')}</span>}<strong>{t(item.label)}</strong></>;
  return <group ref={group} name={`${item.kind}-${item.id}`} position={initialPosition}>
    <mesh ref={shell} scale={size} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerOver={event => { event.stopPropagation(); hover(); }} onPointerOut={leave}>
      <sphereGeometry args={[1, screen.width < 720 ? 20 : 32, 16]} />
      <shaderMaterial vertexShader={planetVertex} fragmentShader={planetFragment} uniforms={uniforms}
        transparent={item.muted} opacity={alpha} depthWrite={!item.muted} />
    </mesh>
    <mesh ref={halo} visible={false} raycast={() => null}><ringGeometry args={[size * 1.25, size * 1.25 + pixelScale, 48]} /><meshBasicMaterial color="#deefff" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    {!!tilt && !item.muted && !item.active && <group rotation-z={-THREE.MathUtils.degToRad(tilt)}>
      <mesh rotation-x={1.31} raycast={() => null}>
        <ringGeometry args={[size * 1.32, size * 1.61, 56]} />
        <meshBasicMaterial color="#ffe7c0" transparent opacity={.64} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={1.31} raycast={() => null}>
        <ringGeometry args={[size * 1.73, size * 1.8, 56]} />
        <meshBasicMaterial color="#fff4dd" transparent opacity={.8} side={THREE.DoubleSide} />
      </mesh>
    </group>}
    {item.active && <mesh quaternion={camera.quaternion} raycast={() => null}>
      <ringGeometry args={[size * 1.25, size * 1.25 + pixelScale * 1.4, 56]} />
      <meshBasicMaterial color="#ffe2aa" side={THREE.DoubleSide} />
    </mesh>}
    {(!item.quiet || (hovered && !item.active)) && <Html portal={labelPortal} center position={item.labelOffset ?? [0, -size - pixelScale * (item.kind === 'project' ? 32 : 25), .05]} zIndexRange={item.quiet ? [28, 26] : [20, 1]} style={{ pointerEvents: 'none' }}
      calculatePosition={item.quiet ? (object, viewCamera, viewport) => {
        const point = scratch.delta.setFromMatrixPosition(object.matrixWorld).project(viewCamera);
        const halfWidth = (label.current?.offsetWidth ?? 152) / 2, halfHeight = (label.current?.offsetHeight ?? 60) / 2;
        return [THREE.MathUtils.clamp((point.x + 1) * viewport.width / 2, halfWidth + 8, viewport.width - halfWidth - 8),
          THREE.MathUtils.clamp((1 - point.y) * viewport.height / 2, halfHeight + 8, viewport.height - halfHeight - 78)];
      } : undefined}>
      <div ref={label} data-node-id={item.id} role={item.quiet ? 'tooltip' : undefined} data-hover-hint={item.quiet || undefined} onPointerEnter={hover} onPointerLeave={leave} className={`space-node-label ${item.kind === 'project' ? 'is-project' : ''} ${item.muted ? 'is-muted' : ''}`}>
        {item.onSelect && !item.quiet ? <button className={labelClass} onClick={item.onSelect} aria-pressed={item.active} style={{ pointerEvents: 'auto' }}>{labelContent}</button>
          : <span className={labelClass} style={{ pointerEvents: 'none' }}>{labelContent}</span>}
        {item.kind === 'project' && !item.quiet && <Link prefetch={false} className="space-case-link" href={projectPath(projects[item.index].slug)} onClick={event => { if (onOpenProject && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) { event.preventDefault(); onOpenProject(item.index); } }} aria-label={`${t('Explore project')} · ${t(item.label)}`} title={t('Explore project')} style={{ pointerEvents: 'auto' }}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></Link>}
      </div>
    </Html>}
  </group>;
});

function Connection({ start, end, active, positions, animate, visible }: { start: Item; end: Item; active: boolean; positions: React.RefObject<Map<string, THREE.Vector3>>; animate: boolean; visible: boolean }) {
  const particle = useRef<THREE.Mesh>(null);
  const curveRef = useRef(new THREE.QuadraticBezierCurve3());
  const sample = useRef(new THREE.Vector3());
  const endpoints = useMemo(() => [new THREE.Vector3(), new THREE.Vector3()], []);
  const initialized = useRef(false);
  const motionTime = useRef(0);
  const invalidate = useThree(state => state.invalidate);
  const line = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(33 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const result = new THREE.Line(geometry, new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }));
    result.frustumCulled = false;
    return result;
  }, []);
  useEffect(() => { line.material.setValues({ color: '#c4e6ff', opacity: active ? .85 : .27 }); invalidate(); }, [active, line, invalidate]);
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose(); }, [line]);
  useFrame((_, delta) => {
    if (!visible) return;
    if (animate) motionTime.current += Math.min(delta, .05);
    const curve = curveRef.current;
    const a = positions.current.get(start.id) ?? endpoints[0].set(...start.position);
    const b = positions.current.get(end.id) ?? endpoints[1].set(...end.position);
    if (!initialized.current || curve.v0.distanceToSquared(a) > .0000001 || curve.v2.distanceToSquared(b) > .0000001) {
      initialized.current = true;
      curve.v0.copy(a); curve.v2.copy(b); curve.v1.copy(a).lerp(b, .5); curve.v1.z -= .5;
      const points = line.geometry.getAttribute('position');
      for (let index = 0; index <= 32; index++) {
        curve.getPoint(index / 32, sample.current);
        points.setXYZ(index, sample.current.x, sample.current.y, sample.current.z);
      }
      points.needsUpdate = true;
    }
    if (particle.current) particle.current.position.copy(curve.getPoint((motionTime.current * .12 + end.index * .14) % 1, sample.current));
  });
  return <><primitive object={line} />{active && animate && <mesh ref={particle}><sphereGeometry args={[.035, 10, 8]} /><meshBasicMaterial color="#fff3cd" /></mesh>}</>;
}

// The SVG paths in the HTML chart give way to the same ellipses in world
// coordinates so the guide lines follow the camera when dragging or zooming.
function OrbitGuides({ width, height, pixel, expanded }: { width: number; height: number; pixel: number; expanded: boolean }) {
  const paths = useMemo(() => orbits.map(({ rx, ry }) => {
    const points = new Float32Array(161 * 3);
    const distances = new Float32Array(161);
    let distance = 0;
    for (let i = 0; i <= 160; i++) {
      const t = Math.PI * 2 * i / 160;
      const x = Math.cos(t) * rx;
      const y = Math.sin(t) * ry + orbitCenter - .5 + x * orbitTilt;
      points[i * 3] = x * width * pixel;
      points[i * 3 + 1] = -y * height * pixel;
      if (i) distance += Math.hypot(points[i * 3] - points[i * 3 - 3], points[i * 3 + 1] - points[i * 3 - 2]);
      distances[i] = distance;
    }
    return { points, distances };
  }), [width, height, pixel]);
  return paths.map(({ points, distances }, i) => <lineLoop key={i} raycast={() => null} renderOrder={-1}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[points, 3]} />
      <bufferAttribute attach="attributes-lineDistance" args={[distances, 1]} />
    </bufferGeometry>
    <lineDashedMaterial color="#dce8ff" transparent opacity={expanded ? .085 : i === 1 ? .42 : .24}
      depthWrite={false} dashSize={pixel * 2} gapSize={i === 1 ? pixel * 4 : 0} />
  </lineLoop>);
}

function Scene(props: Props & { labelPortal: LabelPortal }) {
  const atlas = useLoader(THREE.TextureLoader, '/images/orbit-worlds.webp');
  const firstFrame = useRef(true);
  useFrame(() => {
    if (!props.visible || !firstFrame.current) return;
    firstFrame.current = false;
    props.onReady();
  });
  const controls = useRef<OrbitControlsImpl>(null);
  const positions = useRef(new Map<string, THREE.Vector3>());
  const bodies = useRef(new Map<string, ConstellationBody>());
  const [expansion, setExpansion] = useState<{ project: number; width: number; height: number; positions: Record<string, Point>; camera: THREE.Camera } | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragPointerRef = useRef<number | null>(null);
  const dragCancelRef = useRef<(() => void) | null>(null);
  const mounted = useRef(true);
  const { camera, size, invalidate, gl, setDpr, viewport } = useThree();
  // Desktop overview only. Keep the physics asleep between interactions.
  useEffect(() => {
    if (!props.idleDrift) return;
    const timer = window.setInterval(() => invalidate(), 1000 / 12);
    return () => window.clearInterval(timer);
  }, [props.idleDrift, invalidate]);
  const resolutionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const viewSaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const setInteractionQuality = useCallback((active: boolean) => {
    clearTimeout(resolutionTimer.current);
    if (!mounted.current) return;
    if (active) setDpr(Math.min(1, viewport.initialDpr));
    else resolutionTimer.current = setTimeout(() => { setDpr(viewport.initialDpr); invalidate(); }, 150);
  }, [setDpr, viewport.initialDpr, invalidate]);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; clearTimeout(resolutionTimer.current); clearTimeout(viewSaveTimer.current); };
  }, []);
  const handleDrag = useCallback((active: boolean, cancel?: () => void) => {
    dragCancelRef.current = active ? cancel ?? null : null;
    if (!mounted.current) return;
    // Disable OrbitControls in this pointer event, before React's next render.
    if (controls.current) controls.current.enabled = !active;
    setInteractionQuality(active);
    setDragging(active);
  }, [setInteractionQuality]);
  useEffect(() => {
    // R3F clears pointer capture internally but does not forward native cancel
    // events to mesh handlers. One canvas listener owns cancellation for all nodes.
    const canvas = gl.domElement;
    const cancel = () => dragCancelRef.current?.();
    const cancelPointer = (event: PointerEvent) => { if (event.pointerId === dragPointerRef.current) cancel(); };
    canvas.addEventListener('pointercancel', cancelPointer);
    canvas.addEventListener('lostpointercapture', cancelPointer);
    window.addEventListener('blur', cancel);
    return () => {
      canvas.removeEventListener('pointercancel', cancelPointer);
      canvas.removeEventListener('lostpointercapture', cancelPointer);
      window.removeEventListener('blur', cancel);
    };
  }, [gl]);
  const destination = useRef<THREE.Vector3 | null>(null);
  const lookAt = useRef(new THREE.Vector3());
  const scratch = useMemo(() => ({ root: new THREE.Vector3(), screen: new THREE.Vector3(), direction: new THREE.Vector3(), destination: new THREE.Vector3() }), []);
  const directionClock = useRef(1);
  const initialView = useRef(props.initialView);
  const skipInitialZoom = useRef(Boolean(props.initialView));
  const onPosition = useCallback((id: string, position: THREE.Vector3) => {
    const cached = positions.current.get(id);
    if (cached) cached.copy(position); else positions.current.set(id, position.clone());
  }, []);
  const { onViewChange, onUnavailable, visible } = props;
  const saveCamera = useCallback(() => {
    if (controls.current) onViewChange?.({ position: camera.position.toArray(), target: controls.current.target.toArray() });
    if (mounted.current) {
      camera.updateMatrixWorld();
      setExpansion(current => !current || current.camera.matrixWorld.equals(camera.matrixWorld) && current.camera.projectionMatrix.equals(camera.projectionMatrix)
        ? current : { ...current, camera: camera.clone() });
    }
  }, [camera, onViewChange]);
  const scheduleCameraSave = useCallback(() => {
    clearTimeout(viewSaveTimer.current);
    viewSaveTimer.current = setTimeout(saveCamera, 120);
  }, [saveCamera]);
  useEffect(() => () => saveCamera(), [saveCamera]);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => { event.preventDefault(); saveCamera(); onUnavailable('context-lost'); };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, saveCamera, onUnavailable]);
  useEffect(() => { if (visible) invalidate(); else saveCamera(); }, [visible, invalidate, saveCamera]);
  // The shared town/space viewport also needs the compact label layout on laptops.
  const compact = size.width < 720;
  const { selection, onProject, onTechnology, onReset } = props;
  useFrame(() => {
    if (selection.project === null) { if (expansion) setExpansion(null); return; }
    if (expansion?.project === selection.project && expansion.width === size.width && expansion.height === size.height) return;
    if (!positions.current.has(projects[selection.project].slug)) return;
    // Keep the planet where it was clicked, together with the surrounding
    // constellation. Only actual neighbours need to move out of the way.
    setExpansion({ project: selection.project, width: size.width, height: size.height, camera: camera.clone(),
      positions: Object.fromEntries([...positions.current].map(([id, point]) => [id, point.toArray() as Point])) });
  }, -5);
  const expanded = selection.project !== null;
  const aspect = size.width / size.height;
  const tangent = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  // Wide scenes must not rotate their edge planets up against the camera.
  const orbitLimit = Math.min(Math.PI / 7, Math.asin(Math.min(.8, .28 / (tangent * aspect))));
  const frameWidth = compact ? 16 : 26;
  const distance = Math.max(48, frameWidth / (2 * tangent * aspect));
  const worldPerPixel = 2 * tangent * distance / size.height;
  const items = useMemo(() => {
    const width = size.width, height = size.height;
    const point = (x: number, y: number, z = 0): Point => [x * worldPerPixel, y * worldPerPixel, z];
    // Convert design anchors to their perspective depth without shifting the
    // initial screen position or stretching planets at the edge of a wide view.
    const home = (index: number) => {
      const { x, y, depth } = overview[index];
      const factor = 1 - depth / distance;
      return point((x - .5) * width * factor, (.5 - y) * height * factor, depth);
    };
    const snapshot = expanded && expansion?.project === selection.project && expansion.width === width && expansion.height === height ? expansion.positions : null;
    const rootPosition = point(0, 0);
    const selectedPosition = selection.project === null ? rootPosition : snapshot?.[projects[selection.project].slug] ?? home(selection.project);
    const branchTags = selection.project === null ? [] : projects[selection.project].tags;
    const layoutCamera = snapshot && expansion ? expansion.camera : new THREE.PerspectiveCamera(fov, width / height, .1, 1000);
    if (!snapshot) { layoutCamera.position.set(0, 0, distance); layoutCamera.updateMatrixWorld(); }
    const parentScreen = new THREE.Vector3(...selectedPosition).project(layoutCamera);
    const unproject = (x: number, y: number) => new THREE.Vector3(x / width * 2 - 1, 1 - y / height * 2, parentScreen.z).unproject(layoutCamera);
    const parentPoint = { x: (parentScreen.x + 1) * width / 2, y: (1 - parentScreen.y) * height / 2 };
    const { parentLabel, children } = branchLayout(parentPoint, branchTags.length, width, height);
    const projectLabelOffset = unproject(parentPoint.x + parentLabel.x, parentPoint.y + parentLabel.y).sub(new THREE.Vector3(...selectedPosition)).toArray() as Point;
    const branchPoints = children.map(slot => {
      const position = unproject(slot.x, slot.y);
      const labelOffset = unproject(slot.x + slot.label.x, slot.y + slot.label.y).sub(position);
      return { angle: -slot.angle, position: position.toArray() as Point, labelOffset: labelOffset.toArray() as Point };
    });
    const result: Item[] = [{ id: 'root', kind: 'root', label: 'My work', position: rootPosition, labelOffset: expanded ? point(0, 0, .05) : undefined, radius: (expanded ? compact ? 12 : 16 : compact ? 19 : 30) * worldPerPixel, quiet: false, muted: expanded, active: false, index: 0, onSelect: onReset }];
    projects.forEach((project, index) => {
      const active = selection.project === index;
      const { angle, size, small } = overview[index];
      const projectRadius = (compact ? small : size) * worldPerPixel * (active ? 1.35 : expanded ? .62 : 1);
      const position = active ? selectedPosition : snapshot?.[project.slug] ?? home(index);
      result.push({ id: project.slug, kind: 'project', label: graphTitles[index], position,
        labelOffset: active ? projectLabelOffset : undefined,
        kickDirection: [Math.cos(angle) * .55, .65 + Math.sin(angle) * .2, .35],
        radius: projectRadius, quiet: !active, muted: expanded && !active, active, index, onSelect: () => onProject(index) });
    });
    if (selection.project !== null) {
      const project = projects[selection.project];
      project.tags.forEach((tag, index) => {
        const { position, angle, labelOffset } = branchPoints[index];
        result.push({ id: `${project.slug}-tech-${index}`, kind: 'technology', label: tag, position, labelOffset, quiet: compact,
          kickDirection: [Math.cos(angle), Math.sin(angle), 0], radius: (compact ? 10 : 12) * worldPerPixel,
          spawn: selectedPosition, spawnFrom: project.slug, delay: .035 + index * .045,
          active: selection.technology === index, index, onSelect: () => onTechnology(index) });
      });
    }
    return result;
  }, [expanded, expansion, distance, compact, selection, onReset, onProject, onTechnology, size.width, size.height, worldPerPixel]);
  const [restoredIds] = useState(() => new Set(props.initialView ? items.map(item => item.id) : []));
  const anchors = useMemo(() => new Map(items.map(item => [item.id, items.filter(anchor => (item.kind === 'root' && anchor.kind === 'project' && anchor.active) || anchor.id === (item.kind === 'project' ? 'root' : item.spawnFrom) || anchor.spawnFrom === item.id)])), [items]);
  useLayoutEffect(() => {
    if (initialView.current && controls.current) {
      camera.position.set(...initialView.current.position);
      controls.current.target.set(...initialView.current.target);
      lookAt.current.copy(controls.current.target);
      controls.current.update(); initialView.current = undefined; invalidate(); return;
    }
    camera.position.set(0, 0, distance);
    camera.updateMatrixWorld();
    destination.current = scratch.destination.set(0, 0, distance);
    lookAt.current.set(0, 0, 0);
    invalidate();
  }, [distance, props.view.reset, invalidate, camera, scratch]);
  useEffect(() => {
    if (skipInitialZoom.current) { skipInitialZoom.current = false; return; }
    if (!controls.current) return;
    const zoomDistance = THREE.MathUtils.clamp(distance * (1 - props.view.zoom * .075), distance * .85, distance * 1.5);
    const direction = scratch.direction.copy(camera.position).sub(controls.current.target).normalize();
    destination.current = scratch.destination.copy(controls.current.target).addScaledVector(direction, zoomDistance);
    invalidate();
  }, [props.view.zoom, props.view.reset, distance, compact, camera, invalidate, scratch]);
  useFrame((_, delta) => {
    if (!props.visible) return;
    directionClock.current += delta;
    if (props.projectDirections && directionClock.current >= .08) {
      directionClock.current = 0;
      const rootPosition = positions.current.get('root');
      const rootScreen = scratch.root;
      if (rootPosition) rootScreen.copy(rootPosition); else rootScreen.set(...items[0].position);
      rootScreen.project(camera);
      for (const item of items) {
        if (item.kind !== 'project') continue;
        const position = positions.current.get(item.id), screen = scratch.screen;
        if (position) screen.copy(position); else screen.set(...item.position);
        screen.project(camera);
        props.projectDirections.current.set(item.index, projectFocusSide((screen.x - rootScreen.x) * size.width, (screen.y - rootScreen.y) * size.height));
      }
    }
    if (!destination.current || !controls.current) return;
    const speed = props.reducedMotion || !props.animate ? 1 : 1 - Math.exp(-Math.min(delta, .05) * 4);
    camera.position.lerp(destination.current, speed); controls.current.target.lerp(lookAt.current, speed); controls.current.update();
    if (camera.position.distanceToSquared(destination.current) < .0001) { destination.current = null; saveCamera(); } else invalidate();
  }, -4);
  const root = items[0];
  const selectedTechnology = compact ? items.find(item => item.kind === 'technology' && item.active) : null;
  return <>
    <OrbitGuides width={size.width} height={size.height} pixel={worldPerPixel} expanded={expanded} />
    {selectedTechnology && <Html portal={props.labelPortal} center calculatePosition={() => [size.width / 2, 20]}>
      <span className="orbit-tag" data-node-id={selectedTechnology.id}>{selectedTechnology.label}</span>
    </Html>}
    {expanded && items.filter(item => item.kind === 'project' && item.active).map(item => <Connection key={`root-${item.id}`} start={root} end={item} active={false} positions={positions} animate={false} visible={props.visible} />)}
    {expanded && items.filter(item => item.kind === 'technology').map(item => <Connection key={`tech-${item.id}`} start={items.find(node => node.id === projects[props.selection.project!].slug)!} end={item} active={props.selection.technology === null || item.active} positions={positions} animate={props.animate} visible={props.visible} />)}
    {items.map(item => {
      const pulseStrength = props.interaction.nodeId === item.id ? 1 : 0;
      return <SphereNode idleDrift={props.idleDrift} atlas={atlas} bodies={bodies} onOpenProject={props.onOpenProject} pixelScale={worldPerPixel} anchors={anchors.get(item.id)!} pulse={pulseStrength > 0 ? props.interaction.revision : 0} pulseStrength={pulseStrength} positions={positions} labelPortal={props.labelPortal} key={item.id} item={item} animate={props.animate} reducedMotion={props.reducedMotion} onDrag={handleDrag} dragPointerRef={dragPointerRef} onPosition={onPosition} visible={props.visible} restorePosition={restoredIds.has(item.id)} />;
    })}
    <ConstellationPhysics bodies={bodies} positions={positions} visible={props.visible} animate={props.animate && !props.reducedMotion} />
    <OrbitControls ref={controls} makeDefault enabled={!dragging} enablePan={false} enableZoom={false} enableDamping={!props.reducedMotion} minAzimuthAngle={-orbitLimit} maxAzimuthAngle={orbitLimit} minPolarAngle={Math.PI * .4} maxPolarAngle={Math.PI * .6} onChange={scheduleCameraSave} onStart={() => { destination.current = null; setInteractionQuality(true); }} onEnd={() => { setInteractionQuality(false); saveCamera(); }} />
  </>;
}

const initialCamera = { position: [0, 0, 48] as Point, fov };
const sceneDpr: [number, number] = [1, 1.5];
function createRenderer(defaults: THREE.WebGLRendererParameters) {
    const canvas = defaults.canvas as HTMLCanvasElement;
    const attributes: WebGLContextAttributes = { alpha: true, depth: true, stencil: false, powerPreference: 'low-power' };
    let context: WebGL2RenderingContext | null = null;
    try { context = canvas.getContext('webgl2', { ...attributes, antialias: true }); } catch { /* Retry with fewer graphics requirements. */ }
    if (!context) context = canvas.getContext('webgl2', { ...attributes, antialias: false });
    if (!context) throw new Error('Unable to create a WebGL 2 graphics context.');
    return new THREE.WebGLRenderer({ ...defaults, context, alpha: true, antialias: context.getContextAttributes()?.antialias ?? false });
  }

export default function ThreeProjectScene(props: Props) {
  const labelPortal = useRef<HTMLDivElement>(null!);
  return <div className="three-renderer"><div className="three-label-layer" ref={labelPortal} /><Canvas camera={initialCamera} dpr={sceneDpr} frameloop={props.visible ? 'demand' : 'never'} gl={createRenderer}><Scene {...props} labelPortal={labelPortal} /></Canvas></div>;
}

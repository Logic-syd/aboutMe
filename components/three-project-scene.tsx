'use client';

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls, Line, useCursor } from '@react-three/drei';
import Link from 'next/link';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { projects } from '@/lib/projects';
import { ConstellationPhysics, type ConstellationBody, type ConstellationBodies } from '@/components/constellation-physics';
import { radialBranch } from '@/lib/constellation-branch';
import { nodeContact } from '@/lib/constellation-collisions';
import type { SceneFailure } from '@/lib/scene-status';
import type { CameraView } from '@/lib/home-view';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { graphTitles, constellationPoints, projectFocusSide, type FocusSide, type GraphSelection } from '@/lib/graph';

type Gradient = readonly [string, string, string];
type Point = [number, number, number];
type Item = { id: string; kind: 'root' | 'project' | 'technology'; label: string; position: Point; labelOffset?: Point; kickDirection?: Point; spawn?: Point; spawnFrom?: string; delay?: number; quiet?: boolean; satellite?: boolean; muted?: boolean; gradient?: Gradient; color: string; radius: number; active: boolean; index: number; onSelect?: () => void };
type LabelPortal = React.RefObject<HTMLDivElement>;
type Props = { onOpenProject?: (index: number) => void; initialView?: CameraView; onViewChange: (view: CameraView) => void; projectDirections: React.RefObject<Map<number, FocusSide>>; onUnavailable: (reason: SceneFailure) => void; onReady: () => void; interaction: { nodeId: string; revision: number }; selection: GraphSelection; onProject: (index: number) => void; onTechnology: (index: number) => void; onReset: () => void; animate: boolean; reducedMotion: boolean; visible: boolean; view: { reset: number; zoom: number } };
const colors = ['#9eb6a0', '#98b9cc', '#c2a0aa', '#8cb6ad', '#c8bd8d', '#9caec3', '#c3ad88', '#96b9a9', '#c7acb4', '#9cacc2', '#9fb39a', '#a3bfc0', '#b5adbf'];
const sceneFog = '#19354f';
const rootRingColor = '#c7d8e5';
// The meadow-pearl core, colored planets and pale glass satellites
// distinguish roles without depending only on their radius.
const rootGradient: Gradient = ['#f7f9ee', '#cfdfc9', '#9fbea9'];
const gradients: Gradient[] = [
  ['#e6eee0', '#c2d5bc', '#a3bea5'],
  ['#e0edf1', '#bfd8e3', '#9fbfce'],
  ['#f3e8e9', '#ddc6cd', '#c5a6b0'],
  ['#e0ede6', '#b6d4c8', '#94bcb2'],
  ['#f4efdb', '#e0d7b5', '#c9bf96'],
  ['#e7ecf0', '#c6d2df', '#a6b7cc'],
  ['#f2eadd', '#dfcdb3', '#c7b18f'],
  ['#e5efe3', '#bfd9c8', '#9dbfac'],
  ['#f4ebea', '#e0ccd1', '#c8afb7'],
  ['#e8ecf1', '#c8d1e0', '#a8b6ca'],
  ['#e9eee0', '#c9d8be', '#a9bf9e'],
  ['#e5eeeb', '#c6dbd7', '#a6c3c0'],
  ['#efebf0', '#d8d0df', '#bcb2c7'],
];
function satelliteGradient(gradient: Gradient): Gradient {
  const lighten = (color: string) => `#${new THREE.Color(color).lerp(new THREE.Color('#ffffff'), .42).getHexString()}`;
  return [lighten(gradient[0]), lighten(gradient[1]), lighten(gradient[2])];
}
const satelliteGradients = gradients.map(satelliteGradient);
const SphereNode = memo(function SphereNode({ item, bodies, onOpenProject, animate, reducedMotion, visible, restorePosition, dragPointerRef, onDrag, onPosition, labelPortal, positions, anchors, pixelScale, pulse, pulseStrength }: { bodies: ConstellationBodies; onOpenProject?: (index: number) => void; anchors: Item[]; pixelScale: number; pulse: number; pulseStrength: number; positions: React.RefObject<Map<string, THREE.Vector3>>; labelPortal: LabelPortal; item: Item; animate: boolean; reducedMotion: boolean; visible: boolean; restorePosition: boolean; dragPointerRef: React.RefObject<number | null>; onDrag: (dragging: boolean, cancel?: () => void) => void; onPosition: (id: string, position: THREE.Vector3) => void }) {
  const { t } = usePortfolioLanguage();
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>>(null);
  const label = useRef<HTMLDivElement>(null);
  const ripple = useRef(0);
  const motionTime = useRef(0);
  const [hovered, setHovered] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hover = () => { clearTimeout(hoverTimer.current); setHovered(true); };
  const leave = () => { clearTimeout(hoverTimer.current); hoverTimer.current = setTimeout(() => setHovered(false), 160); };
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  useCursor(hovered, item.kind === 'root' ? 'pointer' : 'grab');
  const offset = useRef(new THREE.Vector3());
  const velocity = useRef(new THREE.Vector3());
  const age = useRef(restorePosition ? 0 : -(item.delay ?? 0));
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
  const geometry = useMemo(() => {
    // Radius changes with selection and viewport size; scale the mesh instead
    // of disposing and uploading all its vertex buffers again.
    const sphere = new THREE.SphereGeometry(1, 40, 32);
    const points = sphere.getAttribute('position');
    const shades = (item.gradient ?? rootGradient).map(color => new THREE.Color(color));
    const colors = new Float32Array(points.count * 3);
    const tint = new THREE.Color();
    for (let index = 0; index < points.count; index++) {
      const blend = THREE.MathUtils.clamp((points.getY(index) - points.getX(index) * .18) / 2.05 + .5, 0, 1);
      if (blend < .5) tint.copy(shades[2]).lerp(shades[1], THREE.MathUtils.smoothstep(blend * 2, 0, 1));
      else tint.copy(shades[1]).lerp(shades[0], THREE.MathUtils.smoothstep((blend - .5) * 2, 0, 1));
      tint.toArray(colors, index * 3);
    }
    sphere.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return sphere;
  }, [item.gradient]);
  useEffect(() => () => geometry.dispose(), [geometry]);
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
    if (origin && group.current && !staticMotion && !restorePosition) group.current.position.copy(origin);
    invalidate();
  }, [item.spawnFrom, positions, staticMotion, restorePosition, invalidate]);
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
    age.current += step;
    const positionChanged = group.current.position.distanceToSquared(target) > .000001;
    if (staticMotion || dragging.current || item.kind === 'root') {
      group.current.position.copy(target);
      if (dragging.current && !staticMotion && performance.now() - last.current.time < 80) velocity.current.copy(releaseVelocity.current);
      else velocity.current.set(0, 0, 0);
    }
    else if (age.current >= 0) {
      velocity.current.addScaledVector(scratch.delta.copy(target).sub(group.current.position), step * 64);
      velocity.current.multiplyScalar(Math.exp(-step * 8.5));
      group.current.position.addScaledVector(velocity.current, step);
    }
    const scaleTarget = !staticMotion && age.current < 0 ? 0 : (pressed.current ? .94 : 1);
    if (staticMotion) { scaleValue.current = scaleTarget; scaleVelocity.current = 0; }
    else {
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
    if (shell.current && !reducedMotion) {
      shell.current.rotation.y += step * (animate ? .12 + item.index % 4 * .035 : 0);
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
    if (ripple.current > 0 || (staticMotion && positionChanged) || group.current.position.distanceToSquared(target) > .000004 || velocity.current.lengthSq() > .0001 || (!staticMotion && age.current < 0) || Math.abs(scaleValue.current - scaleTarget) > .002 || Math.abs(scaleVelocity.current) > .01) invalidate();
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
  const labelContent = item.kind === 'root' ? <>{!item.muted && <span>YIDAN SHAO</span>}<strong>{t('My work')}</strong></>
    : <>{item.kind === 'project' && <span>{t(projects[item.index].kind === 'commercial' ? 'Work' : 'Personal')}</span>}<strong>{t(item.label)}</strong></>;
  return <group ref={group} name={`${item.kind}-${item.id}`} position={initialPosition}>
    <mesh ref={shell} geometry={geometry} scale={size} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerOver={event => { event.stopPropagation(); hover(); }} onPointerOut={leave}>
      <meshPhysicalMaterial vertexColors color="#ffffff" metalness={.035} emissive={item.color} emissiveIntensity={item.muted ? 0 : hovered ? .12 : 0}
        roughness={item.muted ? .8 : item.kind === 'technology' ? .25 : .18}
        clearcoat={item.muted ? 0 : .95}
        clearcoatRoughness={.18} specularIntensity={item.muted ? .08 : 1}
        transparent={item.kind === 'technology' || item.muted} opacity={item.muted ? .22 : item.kind === 'technology' ? .7 : 1} depthWrite={item.kind !== 'technology' && !item.muted}
        sheen={item.kind === 'root' ? .2 : item.kind === 'project' && !item.muted ? .15 : 0} sheenColor="#e8eee0" sheenRoughness={.65} />
    </mesh>
    <mesh ref={halo} visible={false} raycast={() => null}><ringGeometry args={[size * 1.25, size * 1.25 + pixelScale, 48]} /><meshBasicMaterial color="#deefff" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    {item.kind === 'technology' && <mesh><sphereGeometry args={[size * .35, 20, 16]} /><meshBasicMaterial color={item.color} transparent opacity={.24} depthWrite={false} /></mesh>}
    {item.kind === 'root' && !item.muted && <mesh rotation={[.8, .1, .3]}><torusGeometry args={[size * 1.35, pixelScale * 1.1, 8, 96]} /><meshStandardMaterial color={rootRingColor} metalness={.4} roughness={.28} /></mesh>}
    {item.active && (item.kind === 'project' || item.kind === 'technology') && <mesh rotation={[.5, .2, -.4]}><torusGeometry args={[size * 1.35, pixelScale * .8, 8, 64]} /><meshStandardMaterial color={item.color} roughness={.65} emissive={item.color} emissiveIntensity={.08} /></mesh>}
    {(!item.quiet || hovered) && <Html portal={labelPortal} center position={item.labelOffset ?? [0, -size - pixelScale * (item.kind === 'project' ? 32 : 25), .05]} zIndexRange={item.quiet ? [28, 26] : [20, 1]} style={{ pointerEvents: 'none' }}
      calculatePosition={item.quiet ? (object, viewCamera, viewport) => {
        const point = scratch.delta.setFromMatrixPosition(object.matrixWorld).project(viewCamera);
        const halfWidth = (label.current?.offsetWidth ?? 152) / 2, halfHeight = (label.current?.offsetHeight ?? 60) / 2;
        return [THREE.MathUtils.clamp((point.x + 1) * viewport.width / 2, halfWidth + 8, viewport.width - halfWidth - 8),
          THREE.MathUtils.clamp((1 - point.y) * viewport.height / 2, halfHeight + 8, viewport.height - halfHeight - 78)];
      } : undefined}>
      <div ref={label} data-node-id={item.id} role={item.quiet ? 'tooltip' : undefined} data-hover-hint={item.quiet || undefined} onPointerEnter={hover} onPointerLeave={leave} className={`space-node-label ${item.kind === 'project' ? 'is-project' : ''} ${item.muted ? 'is-muted' : ''} ${item.satellite ? 'is-satellite' : ''}`}>
        {item.onSelect && !item.quiet ? <button className={labelClass} onClick={item.onSelect} aria-pressed={item.active} style={{ pointerEvents: 'auto' }}>{labelContent}</button>
          : <span className={labelClass} style={{ pointerEvents: 'none' }}>{labelContent}</span>}
        {item.kind === 'project' && !item.quiet && <Link className="space-case-link" href={`/projects#${projects[item.index].slug}`} onClick={event => { if (onOpenProject && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) { event.preventDefault(); onOpenProject(item.index); } }} aria-label={`Read ${projects[item.index].title} case study`} title="Read case study" style={{ pointerEvents: 'auto' }}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></Link>}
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
  useEffect(() => { line.material.setValues({ color: end.color, opacity: active ? .52 : .1 }); invalidate(); }, [active, end.color, line, invalidate]);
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
  return <><primitive object={line} />{active && animate && <mesh ref={particle}><sphereGeometry args={[.035, 10, 8]} /><meshBasicMaterial color={end.color} /></mesh>}</>;
}

function OrbitalAtmosphere({ width, height, animate }: { width: number; height: number; animate: boolean }) {
  const field = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const { gl, size } = useThree();
  const dpr = useThree(state => state.viewport.dpr);
  const count = size.width < 650 ? 90 : 140;
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixelRatio: { value: gl.getPixelRatio() } }), [gl]);
  useEffect(() => { if (material.current) material.current.uniforms.uPixelRatio.value = dpr; }, [dpr]);
  const stars = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const points = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const intensities = new Float32Array(count);
    const phases = new Float32Array(count);
    const glints = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const random = (seed: number) => { const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return value - Math.floor(value); };
    const tints = ['#d9edff', '#edf7ff', '#c3d9fa', '#e9ddf1'].map(color => new THREE.Color(color));
    // Just a few diffraction points; the smaller, distant lights leave room for projects.
    const highlights: Point[] = [[-.43, .31, -2], [.34, .37, -3], [-.25, -.32, -4], [.43, -.19, -2.5], [.12, .26, -5], [-.05, -.38, -4], [-.39, -.09, -3]];
    for (let index = 0; index < count; index++) {
      const glint = index < highlights.length;
      const position = highlights[index];
      points[index * 3] = glint ? position[0] * width : (random(index * 3) - .5) * width * 1.6;
      points[index * 3 + 1] = glint ? position[1] * height : (random(index * 3 + 1) - .5) * height * 1.55;
      points[index * 3 + 2] = glint ? position[2] : -2 - random(index * 3 + 2) * 11;
      sizes[index] = glint ? 14 + random(index + 70) * 5 : 1.3 + random(index + 100) * 1.8;
      intensities[index] = glint ? .68 : .28 + random(index + 120) * .38;
      phases[index] = random(index + 140) * Math.PI * 2;
      glints[index] = glint ? 1 : 0;
      tints[index % tints.length].toArray(colors, index * 3);
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aIntensity', new THREE.BufferAttribute(intensities, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aGlint', new THREE.BufferAttribute(glints, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  }, [width, height, count]);
  useEffect(() => () => stars.dispose(), [stars]);
  const trails = useMemo(() => [0, 1].map(orbit => Array.from({ length: 100 }, (_, index): Point => {
    const angle = index / 99 * Math.PI * 1.25 + orbit * 2.8;
    const x = Math.cos(angle) * width * (orbit ? .46 : .36);
    const y = Math.sin(angle) * height * (orbit ? .3 : .22);
    return [x, y + x * (orbit ? -.13 : .17), -2 + Math.sin(angle) * 1.4];
  })), [width, height]);
  useFrame((state, delta) => {
    if (!field.current || !animate) return;
    if (material.current) material.current.uniforms.uTime.value += Math.min(delta, .05);
    const easing = 1 - Math.exp(-Math.min(delta, .05) * 2);
    field.current.rotation.y = THREE.MathUtils.lerp(field.current.rotation.y, state.pointer.x * .035, easing);
    field.current.rotation.x = THREE.MathUtils.lerp(field.current.rotation.x, -state.pointer.y * .025, easing);
  });
  return <group ref={field}>
    <points geometry={stars} raycast={() => null}>
      <shaderMaterial ref={material} uniforms={uniforms} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false}
        vertexShader={`
          uniform float uTime;
          uniform float uPixelRatio;
          attribute float aSize;
          attribute float aIntensity;
          attribute float aPhase;
          attribute float aGlint;
          varying vec3 vColor;
          varying float vIntensity;
          varying float vGlint;
          void main() {
            vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * viewPosition;
            gl_PointSize = aSize * uPixelRatio * clamp(24.0 / -viewPosition.z, 0.5, 1.15);
            vColor = color;
            vIntensity = aIntensity * (0.86 + 0.14 * sin(uTime * 0.65 + aPhase));
            vGlint = aGlint;
          }
        `}
        fragmentShader={`
          varying vec3 vColor;
          varying float vIntensity;
          varying float vGlint;
          void main() {
            vec2 point = gl_PointCoord * 2.0 - 1.0;
            float radius = length(point);
            if (radius > 1.0) discard;
            float star = 1.0 - smoothstep(0.05, 0.95, radius);
            float core = exp(-dot(point, point) * 72.0);
            float vertical = exp(-abs(point.x) * 55.0) * pow(max(0.0, 1.0 - abs(point.y)), 1.5);
            float horizontal = exp(-abs(point.y) * 55.0) * pow(max(0.0, 1.0 - abs(point.x)), 1.5);
            float halo = exp(-dot(point, point) * 12.0) * 0.1;
            float diamond = core + (vertical + horizontal) * 0.68 + halo;
            float alpha = mix(star, diamond, vGlint) * vIntensity;
            gl_FragColor = vec4(vColor, min(alpha, 0.9));
          }
        `} />
    </points>
    {trails.map((points, index) => <Line key={index} points={points} color={index ? '#a7a1c8' : '#8bb6cf'} transparent opacity={.14} lineWidth={.6} depthWrite={false} raycast={() => null} />)}
  </group>;
}

function Scene(props: Props & { labelPortal: LabelPortal }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const positions = useRef(new Map<string, THREE.Vector3>());
  const bodies = useRef(new Map<string, ConstellationBody>());
  const [expansion, setExpansion] = useState<{ project: number; width: number; height: number; positions: Record<string, Point>; camera: THREE.Camera } | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragPointerRef = useRef<number | null>(null);
  const dragCancelRef = useRef<(() => void) | null>(null);
  const mounted = useRef(true);
  const { camera, size, invalidate, gl, setDpr, viewport } = useThree();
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
    if (controls.current) onViewChange({ position: camera.position.toArray(), target: controls.current.target.toArray() });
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
  const tangent = Math.tan(THREE.MathUtils.degToRad(43 / 2));
  // Wide scenes must not rotate their edge planets up against the camera.
  const orbitLimit = Math.min(Math.PI / 7, Math.asin(Math.min(.8, .28 / (tangent * aspect))));
  const frameWidth = compact ? 16 : 26;
  const distance = Math.max(22, frameWidth / (2 * tangent * aspect));
  const worldPerPixel = 2 * tangent * distance / size.height;
  const items = useMemo(() => {
    const width = size.width, height = size.height;
    const point = (x: number, y: number, z = 0): Point => [x * worldPerPixel, y * worldPerPixel, z];
    // The adjacent catalog carries names; a short scene reserves labels for focus and hover.
    const radiusY = Math.max(65, (height - 180) / 2);
    const rootY = 0;
    const radiusX = Math.min(width * .4, width / 2 - 32);
    const overview = constellationPoints(projects.length);
    if (compact) {
      // Keep a real gap on small canvases, including the clearing below the core.
      // This relaxation runs on layout changes only, not in the animation loop.
      const points = overview.map(node => ({ x: Math.cos(node.angle) * radiusX * node.spread, y: Math.sin(node.angle) * radiusY * node.spread }));
      const separation = Math.min(44, width / Math.sqrt(projects.length) * .52);
      for (let pass = 0; pass < 28; pass++) {
        for (let index = 0; index < points.length; index++) {
          const current = points[index];
          for (let next = index + 1; next < points.length; next++) {
            const other = points[next];
            const dx = other.x - current.x, dy = other.y - current.y;
            const length = Math.max(.001, Math.hypot(dx, dy));
            if (length >= separation) continue;
            const push = (separation - length) * .51;
            current.x -= dx / length * push; current.y -= dy / length * push;
            other.x += dx / length * push; other.y += dy / length * push;
          }
          if (Math.abs(current.x) < 67 && current.y < -22 && current.y > -91) current.x = (current.x < 0 ? -1 : 1) * 67;
          const edge = Math.hypot(current.x / radiusX, current.y / radiusY);
          if (edge > .98) { current.x *= .98 / edge; current.y *= .98 / edge; }
        }
      }
      points.forEach((position, index) => {
        overview[index].angle = Math.atan2(position.y / radiusY, position.x / radiusX);
        overview[index].spread = Math.hypot(position.x / radiusX, position.y / radiusY);
      });
    }
    const snapshot = expanded && expansion?.project === selection.project && expansion.width === width && expansion.height === height ? expansion.positions : null;
    const rootPosition = point(0, 0);
    const selectedNode = selection.project === null ? null : overview[selection.project];
    const selectedPosition = (selection.project === null ? null : snapshot?.[projects[selection.project].slug]) ?? (selectedNode
      ? point(Math.cos(selectedNode.angle) * radiusX * selectedNode.spread, rootY + Math.sin(selectedNode.angle) * radiusY * selectedNode.spread, selectedNode.depth)
      : rootPosition);
    const branchTags = selection.project === null ? [] : projects[selection.project].tags;
    const layoutCamera = snapshot && expansion ? expansion.camera : new THREE.PerspectiveCamera(43, width / height, .1, 1000);
    if (!snapshot) { layoutCamera.position.set(0, 0, distance); layoutCamera.updateMatrixWorld(); }
    const parentScreen = new THREE.Vector3(...selectedPosition).project(layoutCamera);
    const unproject = (x: number, y: number) => new THREE.Vector3(x / width * 2 - 1, 1 - y / height * 2, parentScreen.z).unproject(layoutCamera);
    const parentPoint = { x: (parentScreen.x + 1) * width / 2, y: (1 - parentScreen.y) * height / 2 };
    const titleWidth = width < 650 ? 98 : width < 900 ? 110 : 152;
    const titleY = compact ? 62 : 76;
    let parentLabel = { width: titleWidth, height: 66,
      x: THREE.MathUtils.clamp(parentPoint.x, titleWidth / 2 + 12, width - titleWidth / 2 - 12) - parentPoint.x,
      y: parentPoint.y + titleY + 33 > height - (compact ? 96 : 72) ? -titleY : titleY };
    const coreRadius = compact ? 12 : 16;
    const core = { x: width / 2, y: height / 2, radius: coreRadius * 1.5, vx: 0, vy: 0, inverseMass: 0,
      label: { x: 0, y: 0, width: 80, height: 24 } };
    if (expanded) {
      // Both centers are anchored. Place the project title around the core,
      // rather than asking collisions to move My work out of its center.
      const side = parentPoint.x >= width / 2 ? 1 : -1;
      const horizontal = titleWidth / 2 + (compact ? 24 : 34) + 12;
      const sideY = THREE.MathUtils.clamp(parentPoint.y, 34 + parentLabel.height / 2,
        height - (compact ? 96 : 72) - parentLabel.height / 2) - parentPoint.y;
      const candidates = [parentLabel, { ...parentLabel, y: -parentLabel.y },
        { ...parentLabel, x: side * horizontal, y: sideY }, { ...parentLabel, x: -side * horizontal, y: sideY }];
      parentLabel = candidates.find(label => {
        const x = parentPoint.x + label.x, y = parentPoint.y + label.y;
        return x - label.width / 2 >= 12 && x + label.width / 2 <= width - 12 && y - label.height / 2 >= 34 && y + label.height / 2 <= height - (compact ? 96 : 72)
          && !nodeContact(core, { ...parentPoint, radius: 0, vx: 0, vy: 0, inverseMass: 0, label }, 8);
      }) ?? parentLabel;
    }
    const projectLabelOffset = unproject(parentPoint.x + parentLabel.x, parentPoint.y + parentLabel.y).sub(new THREE.Vector3(...selectedPosition)).toArray() as Point;
    const branchPoints = radialBranch(parentPoint, branchTags.length, width, height, compact,
      { parentLabel, showLabels: true, obstacles: expanded ? [core] : [] }).map(slot => {
      const position = unproject(slot.x, slot.y);
      const labelOffset = unproject(slot.x + slot.label.x, slot.y + slot.label.y).sub(position);
      return { angle: -slot.angle, position: position.toArray() as Point, labelOffset: labelOffset.toArray() as Point };
    });
    const result: Item[] = [{ id: 'root', kind: 'root', label: 'My work', position: rootPosition, labelOffset: expanded ? point(0, 0, .05) : undefined, radius: (expanded ? compact ? 12 : 16 : compact ? 20 : 27) * worldPerPixel, gradient: rootGradient, color: rootRingColor, quiet: false, muted: expanded, active: false, index: 0, onSelect: onReset }];
    projects.forEach((project, index) => {
      const active = selection.project === index;
      const commercial = project.kind === 'commercial';
      const angle = overview[index].angle;
      const projectRadius = (compact ? commercial ? 14 : 11 : commercial ? 21 : 15) * (1 + Math.sin(index * 2.1) * .16) * worldPerPixel * (active ? 1.35 : expanded ? .68 : 1);
      const baseX = Math.cos(angle) * radiusX * overview[index].spread;
      const baseY = rootY + Math.sin(angle) * radiusY * overview[index].spread;
      const position = active ? selectedPosition : snapshot?.[project.slug] ?? point(
        THREE.MathUtils.clamp(baseX, -width / 2 + 28, width / 2 - 28),
        THREE.MathUtils.clamp(baseY, -height / 2 + 104, height / 2 - 64), overview[index].depth,
      );
      result.push({ id: project.slug, kind: 'project', label: graphTitles[index], position,
        labelOffset: active ? projectLabelOffset : undefined,
        kickDirection: [Math.cos(angle) * .55, .65 + Math.sin(angle) * .2, .35],
        radius: projectRadius, quiet: !active, muted: expanded && !active, gradient: gradients[index % gradients.length], color: colors[index % colors.length], active, index, onSelect: () => onProject(index) });
    });
    if (selection.project !== null) {
      const project = projects[selection.project];
      project.tags.forEach((tag, index) => {
        const { position, angle, labelOffset } = branchPoints[index];
        result.push({ id: `${project.slug}-tech-${index}`, kind: 'technology', label: tag, position, labelOffset, quiet: compact && selection.technology !== index,
          kickDirection: [Math.cos(angle), Math.sin(angle), 0], radius: (compact ? 10 : 12) * worldPerPixel,
          spawn: selectedPosition, spawnFrom: project.slug, delay: .06 + index * .055,
          gradient: satelliteGradients[selection.project! % gradients.length], color: colors[selection.project! % colors.length],
          active: selection.technology === index, index, onSelect: () => onTechnology(index) });
      });
    }
    return result;
  }, [expanded, expansion, distance, compact, selection, onReset, onProject, onTechnology, size.width, size.height, worldPerPixel]);
  const [restoredIds] = useState(() => new Set(props.initialView ? items.map(item => item.id) : []));
  const anchors = useMemo(() => new Map(items.map(item => [item.id, items.filter(anchor => (item.kind === 'root' && anchor.kind === 'project' && anchor.active) || anchor.id === (item.kind === 'project' ? 'root' : item.spawnFrom) || anchor.spawnFrom === item.id)])), [items]);
  useEffect(() => {
    if (initialView.current && controls.current) {
      camera.position.set(...initialView.current.position);
      controls.current.target.set(...initialView.current.target);
      lookAt.current.copy(controls.current.target);
      controls.current.update(); initialView.current = undefined; invalidate(); return;
    }
    destination.current = scratch.destination.set(0, 0, distance);
    lookAt.current.set(0, 0, 0);
    invalidate();
  }, [distance, props.view.reset, invalidate, camera, scratch]);
  useEffect(() => {
    if (skipInitialZoom.current) { skipInitialZoom.current = false; return; }
    if (!controls.current) return;
    const zoomDistance = THREE.MathUtils.clamp(distance - props.view.zoom * 2, distance * .85, Math.max(50, distance + 20));
    const direction = scratch.direction.copy(camera.position).sub(controls.current.target).normalize();
    destination.current = scratch.destination.copy(controls.current.target).addScaledVector(direction, zoomDistance);
    invalidate();
  }, [props.view.zoom, props.view.reset, distance, compact, camera, invalidate, scratch]);
  useFrame((_, delta) => {
    if (!props.visible) return;
    directionClock.current += delta;
    if (directionClock.current >= .08) {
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
  return <>
    <fog attach="fog" args={[sceneFog, distance + 10, distance + 55]} />
    <OrbitalAtmosphere width={size.width * worldPerPixel} height={size.height * worldPerPixel} animate={props.animate && !props.reducedMotion && props.visible} />
    <ambientLight intensity={.65} /><hemisphereLight args={['#dcecff', '#34495f', 1.35]} /><directionalLight position={[-6, 8, 6]} intensity={2.5} color="#faf8ff" /><directionalLight position={[4, -3, 3]} intensity={1.1} color="#9ed4f5" /><directionalLight position={[1, 4, -5]} intensity={.65} color="#d2c6f2" />
    {expanded && items.filter(item => item.kind === 'project' && item.active).map(item => <Connection key={`root-${item.id}`} start={root} end={item} active={false} positions={positions} animate={false} visible={props.visible} />)}
    {expanded && items.filter(item => item.kind === 'technology').map(item => <Connection key={`tech-${item.id}`} start={items.find(node => node.id === projects[props.selection.project!].slug)!} end={item} active={props.selection.technology === null || item.active} positions={positions} animate={props.animate} visible={props.visible} />)}
    {items.map(item => {
      const pulseStrength = props.interaction.nodeId === item.id ? 1 : 0;
      return <SphereNode bodies={bodies} onOpenProject={props.onOpenProject} pixelScale={worldPerPixel} anchors={anchors.get(item.id)!} pulse={pulseStrength > 0 ? props.interaction.revision : 0} pulseStrength={pulseStrength} positions={positions} labelPortal={props.labelPortal} key={item.id} item={item} animate={props.animate} reducedMotion={props.reducedMotion} onDrag={handleDrag} dragPointerRef={dragPointerRef} onPosition={onPosition} visible={props.visible} restorePosition={restoredIds.has(item.id)} />;
    })}
    <ConstellationPhysics bodies={bodies} positions={positions} visible={props.visible} animate={props.animate && !props.reducedMotion} />
    <OrbitControls ref={controls} makeDefault enabled={!dragging} enablePan={false} enableZoom={false} enableDamping={!props.reducedMotion} minAzimuthAngle={-orbitLimit} maxAzimuthAngle={orbitLimit} minPolarAngle={Math.PI * .4} maxPolarAngle={Math.PI * .6} onChange={scheduleCameraSave} onStart={() => { destination.current = null; setInteractionQuality(true); }} onEnd={() => { setInteractionQuality(false); saveCamera(); }} />
  </>;
}

const initialCamera = { position: [0, 0, 26] as Point, fov: 43 };
const sceneDpr: [number, number] = [1, 1.5];
function createRenderer(defaults: THREE.WebGLRendererParameters) {
    const canvas = defaults.canvas as HTMLCanvasElement;
    const attributes: WebGLContextAttributes = { alpha: true, depth: true, stencil: false, powerPreference: 'default' };
    let context: WebGL2RenderingContext | null = null;
    try { context = canvas.getContext('webgl2', { ...attributes, antialias: true }); } catch { /* Retry with fewer graphics requirements. */ }
    if (!context) context = canvas.getContext('webgl2', { ...attributes, antialias: false });
    if (!context) throw new Error('Unable to create a WebGL 2 graphics context.');
    return new THREE.WebGLRenderer({ ...defaults, context, alpha: true, antialias: context.getContextAttributes()?.antialias ?? false });
  }

export default function ThreeProjectScene(props: Props) {
  const labelPortal = useRef<HTMLDivElement>(null!);
  return <div className="three-renderer"><div className="three-label-layer" ref={labelPortal} /><Canvas camera={initialCamera} dpr={sceneDpr} frameloop={!props.visible ? 'never' : props.animate ? 'always' : 'demand'} gl={createRenderer} onCreated={props.onReady}><Scene {...props} labelPortal={labelPortal} /></Canvas></div>;
}

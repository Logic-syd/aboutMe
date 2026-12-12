import { radialBranch } from './constellation-branch';
import { nodeContact } from './constellation-collisions';

export const orbits = [
  { rx: .175, ry: .149 },
  { rx: .302, ry: .233 },
  { rx: .43, ry: .311 },
];
export const orbitTilt = -.19;
export const orbitCenter = .456;
// Ring, phase in degrees and radius in CSS pixels. Stagger the phases so
// neighbours on adjacent orbits leave each other room, even on a phone.
const slots = [
  [1, -22, 27], [1, 202, 25], [2, -117, 17], [0, 154, 24],
  [2, 15, 23], [2, -57, 18], [0, 216, 19], [1, 115, 14],
  [2, 155, 21], [0, 28, 22], [2, -142, 18], [1, 263, 16],
  [1, 61, 14], [2, 78, 16], [1, 165, 16], [2, 53, 14], [0, -55, 17],
];
export const sunTile = 17;
export const planetTile = (index: number) => `${index % 6 * 20}% ${Math.floor(index / 6) * 50}%`;
export const ringTilt = (index: number) => index === 1 ? -24 : index === 4 ? 18 : index === 13 ? -17 : 0;
export function orbitPoint(index: number) {
  const [ring, phase, size] = slots[index] ?? [index % 3, index * 137.51, 15];
  const angle = phase * Math.PI / 180;
  const x = Math.cos(angle) * orbits[ring].rx;
  const y = Math.sin(angle) * orbits[ring].ry + x * orbitTilt;
  return { x: .5 + x, y: orbitCenter + y, angle: -angle, depth: Math.sin(index * 1.73 + .5) * 1.7,
    size, small: Math.round(size * .49 + 3) };
}

const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));

// Share the same anchors and label clearances between the first-paint chart
// and the perspective branch that replaces it when 3D is requested.
export function branchLayout(parentPoint: { x: number; y: number }, count: number, width: number, height: number) {
  const compact = width < 720;
  const titleWidth = width < 650 ? 112 : width < 900 ? 128 : 152;
  const titleY = compact ? 62 : 76;
  const bottom = height - (compact ? 96 : 72);
  const title = { width: titleWidth, height: 66,
    x: clamp(parentPoint.x, titleWidth / 2 + 12, width - titleWidth / 2 - 12) - parentPoint.x,
    y: parentPoint.y + titleY + 33 > bottom ? -titleY : titleY };
  const core = { x: width / 2, y: height / 2, radius: compact ? 18 : 24, vx: 0, vy: 0, inverseMass: 0,
    label: { x: 0, y: 0, width: 80, height: 24 } };
  const side = parentPoint.x >= width / 2 ? 1 : -1;
  const horizontal = titleWidth / 2 + (compact ? 24 : 34) + 12;
  const sideY = clamp(parentPoint.y, 34 + title.height / 2, bottom - title.height / 2) - parentPoint.y;
  const aboveCore = Math.min(parentPoint.y - titleY, core.y - 74);
  const candidates = [title, { ...title, y: -title.y },
    { ...title, x: side * horizontal, y: sideY }, { ...title, x: -side * horizontal, y: sideY },
    // Near the bottom of a narrow chart, the first four placements can
    // all cross the center or an edge. Try the free space above the core.
    { ...title, y: aboveCore - parentPoint.y }];
  const parentLabel = candidates.find(label => {
    const x = parentPoint.x + label.x, y = parentPoint.y + label.y;
    return x - label.width / 2 >= 12 && x + label.width / 2 <= width - 12 && y - label.height / 2 >= 34 && y + label.height / 2 <= bottom
      && !nodeContact(core, { ...parentPoint, radius: 0, vx: 0, vy: 0, inverseMass: 0, label }, 8);
  }) ?? title;
  const children = radialBranch(parentPoint, count, width, height, compact, { parentLabel, showLabels: !compact, obstacles: [core] });
  return { parentLabel, children, core };
}

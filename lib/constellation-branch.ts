import { nodeContact, type CollisionNode, type LabelBounds } from './constellation-collisions';

type Point = { x: number; y: number };
export type BranchPoint = Point & { angle: number; label: Point };

/** Radial slots around the clicked planet, using the space available at its edges. */
export function radialBranch(parent: Point, count: number, width: number, height: number, compact: boolean,
  options: { parentLabel: LabelBounds; showLabels: boolean; obstacles?: CollisionNode[] }): BranchPoint[] {
  const radius = compact ? 10 : 12;
  const labelWidth = compact ? 98 : 132, labelHeight = 58;
  const bounds = { left: 12, right: width - 12, top: 34, bottom: height - (compact ? 96 : 72) };
  const parentNode: CollisionNode = { ...parent, radius: compact ? 24 : 34, vx: 0, vy: 0, inverseMass: 0,
    label: options.parentLabel };
  const candidates: (BranchPoint & { node: CollisionNode; distance: number })[] = [];
  for (const distance of [1, 1.3, 1.65, .75, 2, 2.4]) {
    for (let index = 0; index < 96; index++) {
      const angle = index / 96 * Math.PI * 2;
      const cosine = Math.cos(angle), sine = Math.sin(angle);
      const label = Math.abs(sine) > .72
        ? { x: 0, y: Math.sign(sine) * (radius + labelHeight / 2 + 8) }
        : { x: Math.sign(cosine) * (radius + labelWidth / 2 + 8), y: 0 };
      const node: CollisionNode = { x: parent.x + cosine * (compact ? 82 : 175) * distance,
        y: parent.y + sine * (compact ? 70 : 85) * distance, radius, vx: 0, vy: 0, inverseMass: 1,
        ...(options.showLabels ? { label: { ...label, width: labelWidth, height: labelHeight } } : {}) };
      const left = Math.min(-radius, options.showLabels ? label.x - labelWidth / 2 : 0);
      const right = Math.max(radius, options.showLabels ? label.x + labelWidth / 2 : 0);
      const top = Math.min(-radius, options.showLabels ? label.y - labelHeight / 2 : 0);
      const bottom = Math.max(radius, options.showLabels ? label.y + labelHeight / 2 : 0);
      if (node.x + left < bounds.left || node.x + right > bounds.right || node.y + top < bounds.top || node.y + bottom > bounds.bottom) continue;
      if (nodeContact(parentNode, node, 10)) continue;
      if (options.obstacles?.some(obstacle => nodeContact(obstacle, node, 12))) continue;
      candidates.push({ x: node.x, y: node.y, label, angle, node, distance });
    }
  }
  let chosen: typeof candidates = [], bestLayoutCost = Infinity;
  const gap = compact ? 16 : 18;
  const preference = (candidate: typeof candidates[number], index: number) => {
    const preferred = -Math.PI / 2 + index / count * Math.PI * 2;
    return Math.abs(Math.atan2(Math.sin(candidate.angle - preferred), Math.cos(candidate.angle - preferred))) * 20
      + Math.abs(candidate.distance - 1) * 28;
  };
  // Edge planets have fewer usable angles. Try each placement order so a
  // convenient first label cannot leave the remaining labels squeezed together.
  for (let first = 0; first < count; first++) {
    for (const direction of [1, -1]) {
      const layout: typeof candidates = [];
      for (let step = 0; step < count; step++) {
        const index = (first + step * direction + count) % count;
        const preferred = -Math.PI / 2 + index / count * Math.PI * 2;
        let best: typeof candidates[number] | undefined, bestCost = Infinity;
        for (const candidate of candidates) {
          const overlap = layout.reduce((sum, other) => sum + (nodeContact(candidate.node, other.node, gap)?.depth ?? 0), 0);
          const cost = overlap * 1000 + preference(candidate, index);
          if (cost < bestCost) { best = candidate; bestCost = cost; }
        }
        layout[index] = best ?? { x: parent.x + Math.cos(preferred) * 80, y: parent.y + Math.sin(preferred) * 70,
          angle: preferred, label: { x: 0, y: -40 }, distance: 1, node: parentNode };
      }
      const cost = layout.reduce((sum, node, index) => sum + preference(node, index)
        + layout.slice(index + 1).reduce((overlap, other) => overlap + (nodeContact(node.node, other.node, gap)?.depth ?? 0) * 1000, 0), 0);
      if (cost < bestLayoutCost) { chosen = layout; bestLayoutCost = cost; }
    }
  }
  return chosen.map(({ x, y, angle, label }) => ({ x, y, angle, label }));
}

export type LabelBounds = { x: number; y: number; width: number; height: number };
export type CollisionNode = {
  x: number; y: number; radius: number; vx: number; vy: number; inverseMass: number;
  label?: LabelBounds;
};
type Contact = { x: number; y: number; depth: number };

function circleContact(a: CollisionNode, b: CollisionNode, gap: number): Contact | null {
  const dx = b.x - a.x, dy = b.y - a.y;
  const distance = Math.hypot(dx, dy), depth = a.radius + b.radius + gap - distance;
  return depth > 0 ? { x: distance ? dx / distance : 1, y: distance ? dy / distance : 0, depth } : null;
}

function labelCircleContact(a: CollisionNode, b: CollisionNode, gap: number): Contact | null {
  const box = a.label!;
  const dx = b.x - a.x - box.x, dy = b.y - a.y - box.y;
  const halfWidth = box.width / 2 + gap, halfHeight = box.height / 2 + gap;
  const closestX = Math.max(-halfWidth, Math.min(halfWidth, dx));
  const closestY = Math.max(-halfHeight, Math.min(halfHeight, dy));
  const nx = dx - closestX, ny = dy - closestY, distance = Math.hypot(nx, ny);
  if (distance) return distance < b.radius ? { x: nx / distance, y: ny / distance, depth: b.radius - distance } : null;
  const overlapX = halfWidth + b.radius - Math.abs(dx), overlapY = halfHeight + b.radius - Math.abs(dy);
  return overlapX < overlapY ? { x: Math.sign(dx) || 1, y: 0, depth: overlapX } : { x: 0, y: Math.sign(dy) || 1, depth: overlapY };
}

function labelContact(a: CollisionNode, b: CollisionNode, gap: number): Contact | null {
  const al = a.label!, bl = b.label!;
  const dx = b.x + bl.x - a.x - al.x, dy = b.y + bl.y - a.y - al.y;
  const overlapX = (al.width + bl.width) / 2 + gap - Math.abs(dx);
  const overlapY = (al.height + bl.height) / 2 + gap - Math.abs(dy);
  if (overlapX <= 0 || overlapY <= 0) return null;
  return overlapX < overlapY ? { x: Math.sign(dx) || 1, y: 0, depth: overlapX } : { x: 0, y: Math.sign(dy) || 1, depth: overlapY };
}

export function nodeContact(a: CollisionNode, b: CollisionNode, gap = 4): Contact | null {
  let contact = circleContact(a, b, gap);
  const keep = (next: Contact | null) => { if (next && (!contact || next.depth > contact.depth)) contact = next; };
  if (a.label) keep(labelCircleContact(a, b, gap));
  if (b.label) { const next = labelCircleContact(b, a, gap); if (next) keep({ x: -next.x, y: -next.y, depth: next.depth }); }
  if (a.label && b.label) keep(labelContact(a, b, gap));
  return contact;
}

/** Resolve in screen space: spheres at different depths must not obscure one another. */
export function separateNodes(nodes: CollisionNode[], bounds: { left: number; right: number; top: number; bottom: number }, passes: number, gap: number, bounce = false) {
  let contacts = 0;
  for (let pass = 0; pass < passes; pass++) {
    let moved = false;
    for (let index = 0; index < nodes.length; index++) {
      const a = nodes[index];
      for (let other = index + 1; other < nodes.length; other++) {
        const b = nodes[other], contact = nodeContact(a, b, gap);
        if (!contact || contact.depth < .01) continue;
        const mass = a.inverseMass + b.inverseMass;
        if (!mass) continue;
        const aw = a.inverseMass / mass, bw = b.inverseMass / mass;
        const push = contact.depth + .02;
        a.x -= contact.x * push * aw; a.y -= contact.y * push * aw;
        b.x += contact.x * push * bw; b.y += contact.y * push * bw;
        if (bounce) {
          const approach = (b.vx - a.vx) * contact.x + (b.vy - a.vy) * contact.y;
          if (approach < 0) {
            const impulse = -approach * 1.48;
            a.vx -= impulse * contact.x * aw; a.vy -= impulse * contact.y * aw;
            b.vx += impulse * contact.x * bw; b.vy += impulse * contact.y * bw;
          }
        }
        contacts++; moved = true;
      }
      const label = a.label;
      const left = Math.min(-a.radius, label ? label.x - label.width / 2 : 0);
      const right = Math.max(a.radius, label ? label.x + label.width / 2 : 0);
      const top = Math.min(-a.radius, label ? label.y - label.height / 2 : 0);
      const bottom = Math.max(a.radius, label ? label.y + label.height / 2 : 0);
      const x = Math.max(bounds.left - left, Math.min(bounds.right - right, a.x));
      const y = Math.max(bounds.top - top, Math.min(bounds.bottom - bottom, a.y));
      if (Math.abs(x - a.x) + Math.abs(y - a.y) > .01) moved = true;
      if (bounce && x !== a.x) a.vx *= -.4;
      if (bounce && y !== a.y) a.vy *= -.4;
      a.x = x; a.y = y;
    }
    if (!moved) break;
  }
  return contacts;
}

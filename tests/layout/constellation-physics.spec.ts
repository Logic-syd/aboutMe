import { expect, test } from '@playwright/test';
import { nodeContact, separateNodes, type CollisionNode } from '../../lib/constellation-collisions';

const bounds = { left: 12, right: 348, top: 34, bottom: 304 };
const node = (x: number, y: number, radius = 14): CollisionNode => ({ x, y, radius, vx: 0, vy: 0, inverseMass: 1 });

test('sphere contacts transfer velocity and separate after a collision', () => {
  const left = { ...node(100, 150, 20), vx: 70 }, right = { ...node(135, 150, 20), vx: -30 };
  separateNodes([left, right], bounds, 12, 5, true);
  expect(nodeContact(left, right, 5)).toBeNull();
  expect(left.vx).toBeLessThan(20);
  expect(right.vx).toBeGreaterThan(20);
  expect(left.vx + right.vx).toBeCloseTo(40);
  expect((right.vx - left.vx) / 100).toBeCloseTo(.48);
});

test('the selected label and expanding satellites have clear space on a phone', () => {
  const nodes = Array.from({ length: 18 }, (_, index) => {
    const angle = index * 2.4, spread = .5 + index / 40;
    return node(180 + Math.cos(angle) * 128 * spread, 165 + Math.sin(angle) * 90 * spread, 11 + index % 4);
  });
  nodes.push({ ...node(208, 155, 20), inverseMass: .22, label: { x: 0, y: 42, width: 110, height: 54 } });
  nodes.push(...Array.from({ length: 7 }, (_, index) => node(285, 65 + index * 30, 11)));
  separateNodes(nodes, bounds, 80, 8);
  for (let index = 0; index < nodes.length; index++) {
    const current = nodes[index];
    for (const other of nodes.slice(index + 1)) expect(nodeContact(current, other, 7.8)).toBeNull();
    expect(current.x - current.radius).toBeGreaterThanOrEqual(bounds.left);
    expect(current.y + current.radius).toBeLessThanOrEqual(bounds.bottom);
  }
  const selected = nodes[18];
  expect(selected.y + selected.label!.y + selected.label!.height / 2).toBeLessThanOrEqual(bounds.bottom);
});

test('a dragged sphere pushes its neighbour without losing the pointer position', () => {
  const dragged = { ...node(100, 150, 22), vx: 100, inverseMass: 0 }, neighbour = node(130, 150, 20);
  separateNodes([dragged, neighbour], bounds, 12, 5, true);
  expect(dragged.x).toBe(100);
  expect(neighbour.x).toBeGreaterThanOrEqual(147);
  expect(neighbour.vx).toBeGreaterThan(100);
  expect(nodeContact(dragged, neighbour, 5)).toBeNull();
});

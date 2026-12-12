import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { UniverseArrow } from './universe-arrow';
import { usePortfolioLanguage } from './portfolio-language';
import { graphTitles, type GraphSelection } from '@/lib/graph';
import { projects } from '@/lib/projects';
import { branchLayout, orbitCenter, orbitPoint, orbits, orbitTilt, ringTilt, sunTile } from '@/lib/orbit-layout';
import { separateNodes } from '@/lib/constellation-collisions';

const planets = projects.map((_, index) => orbitPoint(index));
const percent = (unit: number) => Number((unit * 100).toFixed(3)) + '%';
const tile = (index: number) => `${index % 6 * 20}% ${Math.floor(index / 6) * 50}%`;

export function OrbitPaths() {
  return <svg className="orbit-paths" aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none">
    <g transform={`matrix(1 ${orbitTilt} 0 1 500 ${orbitCenter * 1000})`}>
      {orbits.map(({ rx, ry }) => <ellipse key={rx} rx={rx * 1000} ry={ry * 1000} vectorEffect="non-scaling-stroke" />)}
    </g>
  </svg>;
}

function resolveBranch(index: number, width: number, height: number) {
  const compact = width < 720;
  const points = planets.map(({ x, y, small, size }, i) => ({
    x: x * width, y: y * height, radius: (compact ? small : size) * (i === index ? 1.4 : .62),
    vx: 0, vy: 0, inverseMass: i === index ? 0 : 1,
  }));
  const parent = points[index];
  const { parentLabel, children, core } = branchLayout(parent, projects[index].tags.length, width, height);
  const satellites = children.map(({ x, y }) => ({ x, y, radius: 10, vx: 0, vy: 0, inverseMass: .2 }));
  separateNodes([core, { ...parent, label: parentLabel }, ...satellites, ...points.filter(p => p !== parent)],
    { left: 18, right: width - 18, top: 24, bottom: height - 87 }, 18, 5);
  return { points, parent, parentLabel, satellites };
}

// This chart is also the touch and data-saver view. Its buttons and technology
// branches operate without downloading Three or creating a graphics context.
export function OrbitPreview({ selection, onProject, onTechnology, onReset, onOpenProject }: {
  selection: GraphSelection; onProject: (index: number) => void; onTechnology: (index: number) => void;
  onReset: () => void; onOpenProject: (index: number) => void;
}) {
  const { t } = usePortfolioLanguage();
  const element = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const selected = selection.project;
  useLayoutEffect(() => {
    if (selected === null || !element.current) return;
    const node = element.current;
    const resize = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    return () => observer.disconnect();
  }, [selected]);
  const branch = useMemo(() => selected !== null && size.width && size.height
    ? resolveBranch(selected, size.width, size.height) : null, [selected, size]);
  return <div ref={element} className="orbit-preview">
    {branch && <svg className="orbit-rays" aria-hidden="true">
      {branch.satellites.map(({ x, y }, i) => <line opacity={selection.technology === null || i === selection.technology ? 1 : .35} key={i} x1={branch.parent.x} y1={branch.parent.y} x2={x} y2={y} />)}
    </svg>}
    <button className="orbit-core" onClick={onReset} style={{ backgroundPosition: tile(sunTile) }}>
      <span>{t('My work')}</span>
    </button>
    {planets.map(({ x, y, size: radius, small }, index) => {
      const project = projects[index];
      const position = branch?.points[index];
      const tilt = ringTilt(index);
      return <button key={project.slug} className="orbit-planet" data-planet={project.slug}
        aria-label={t(graphTitles[index])} aria-pressed={selected === index} onClick={() => onProject(index)}
        style={{ left: position?.x ?? percent(x), top: position?.y ?? percent(y),
          '--diameter': radius * 2 + 'px', '--small': small * 2 + 'px', '--tilt': tilt + 'deg' } as CSSProperties}>
        <span className={tilt ? 'ringed' : undefined} style={{ backgroundPosition: tile(index % sunTile) }} />
        {selected !== index && <span className="orbit-tooltip" aria-hidden="true" style={{ left: x < .24 ? '100%' : x > .76 ? '0%' : '50%' }}>{t(graphTitles[index])}</span>}
      </button>;
    })}
    {branch && selected !== null && <>
      <button className="orbit-title" style={{ left: branch.parent.x + branch.parentLabel.x, top: branch.parent.y + branch.parentLabel.y,
        width: branch.parentLabel.width }} onClick={() => onOpenProject(selected)}>
        {t(graphTitles[selected])} <UniverseArrow />
      </button>
      {branch.satellites.map(({ x, y }, i) => {
        const name = projects[selected].tags[i];
        return <button key={`${selected}-${name}`} className="orbit-moon" style={{ left: x, top: y }} aria-label={name}
          aria-pressed={selection.technology === i} onClick={() => onTechnology(i)}>
          <span aria-hidden="true" style={{
            '--from-x': `${branch.parent.x - x}px`, '--from-y': `${branch.parent.y - y}px`,
            animationDelay: `${i * 32}ms`,
          } as CSSProperties} />
        </button>;
      })}
    </>}
  </div>;
}

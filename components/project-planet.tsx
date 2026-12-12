import { planetTile, ringTilt, sunTile } from '@/lib/orbit-layout';
import { projects, type Project } from '@/lib/projects';

// The catalog has its own sorting and filters. Keep each planet tied to its
// original orbit so it also matches when opening a case from a shared link.
export function ProjectPlanet({ project }: { project: Project }) {
  const tile = projects.indexOf(project) % sunTile;
  const tilt = ringTilt(tile);
  return <span aria-hidden="true" className="project-planet" style={{ backgroundPosition: planetTile(tile) }}>
    {tilt !== 0 && <span className="planet-ring" style={{ transform: `rotate(${tilt}deg)` }} />}
  </span>;
}

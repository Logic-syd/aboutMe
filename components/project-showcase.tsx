'use client';

import { useCallback, useState, type ReactNode } from 'react';
import type { SceneFailure } from '@/lib/scene-status';
import { ProjectGraph, type FeaturedProject } from '@/components/project-graph';
import { Text } from '@/components/portfolio-language';

export function ProjectShowcase({ children, featured = [] }: { children: ReactNode; featured?: FeaturedProject[] }) {
  const [failure, setFailure] = useState<SceneFailure | null>(null);
  const [slow, setSlow] = useState(false);
  const showCards = useCallback((reason: SceneFailure) => { setFailure(reason); setSlow(false); }, []);
  return <>
    <ProjectGraph featured={featured} failure={failure} onUnavailable={showCards} onSlow={setSlow} onRetry={() => {
      // A rejected dynamic import remains cached; a reload starts a fresh download.
      if (failure === 'download-failed') { window.location.reload(); return; }
      setFailure(null); setSlow(false);
    }} />
    {slow && <p className="project-fallback-notice" role="status"><Text>The 3D view is still loading. The project list remains available.</Text></p>}
    <noscript><div className="project-case-cards">{children}</div></noscript>
  </>;
}

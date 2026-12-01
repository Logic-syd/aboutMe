'use client';

import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { classifySceneError, sceneFailureMessages, type SceneFailure } from '@/lib/scene-status';
import type { FocusSide, GraphSelection } from '@/lib/graph';
import { projects } from '@/lib/projects';

const Scene = dynamic(() => import('./three-project-scene'), { ssr: false, loading: () => <div className="three-loading">✦</div> });
const subscribeMotion = (callback: () => void) => {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};
const reducedMotionSnapshot = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const serverMotion = () => true;
class SceneBoundary extends Component<{ children: ReactNode; onFailure: (reason: SceneFailure) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { this.props.onFailure(classifySceneError(error)); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function ProjectOrbit({ selection, onProject, onTechnology, onReset, onOpenProject }: {
  onOpenProject: (index: number) => void; selection: GraphSelection; onProject: (index: number) => void; onTechnology: (index: number) => void; onReset: () => void;
}) {
  const { t } = usePortfolioLanguage();
  const region = useRef<HTMLDivElement>(null);
  const directions = useRef(new Map<number, FocusSide>());
  const reducedMotion = useSyncExternalStore(subscribeMotion, reducedMotionSnapshot, serverMotion);
  const [motion, setMotion] = useState(true);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState<SceneFailure | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState({ reset: 0, zoom: 0 });
  const [interaction, setInteraction] = useState({ nodeId: '', revision: 0 });
  const selectProject = useCallback((index: number) => {
    setInteraction(current => ({ nodeId: projects[index].slug, revision: current.revision + 1 }));
    onProject(index);
  }, [onProject]);
  const selectTechnology = useCallback((index: number) => {
    if (selection.project !== null) setInteraction(current => ({ nodeId: `${projects[selection.project!].slug}-tech-${index}`, revision: current.revision + 1 }));
    onTechnology(index);
  }, [onTechnology, selection.project]);
  const sceneReady = useCallback(() => setReady(true), []);
  const saveView = useCallback(() => {}, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '60px' });
    if (region.current) observer.observe(region.current);
    const visibility = () => setPageVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', visibility);
    visibility();
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  const reset = useCallback(() => { setView(current => ({ reset: current.reset + 1, zoom: 0 })); onReset(); }, [onReset]);
  return <div ref={region} className="three-stage universe-orbit" aria-label={t('3D project constellation')}>
    <div className="orbit-coordinate" aria-hidden="true">✦ &nbsp; YS / PROJECT ATLAS</div>
    {failure ? <div className="three-loading" role="status"><div><p>{t(sceneFailureMessages[failure])}</p><button onClick={() => {
      if (failure === 'download-failed') { window.location.reload(); return; }
      setFailure(null); setReady(false); setAttempt(current => current + 1);
    }}>{t('Retry 3D view')}</button><a href="#project-list">{t('Browse projects')} ↓</a></div></div> : <SceneBoundary key={attempt} onFailure={setFailure}>
      <Scene onOpenProject={onOpenProject} selection={selection} onProject={selectProject} onTechnology={selectTechnology} onReset={reset}
        onViewChange={saveView} projectDirections={directions} onUnavailable={setFailure} onReady={sceneReady}
        interaction={interaction} animate={motion && !reducedMotion && visible && pageVisible}
        visible={visible && pageVisible} reducedMotion={reducedMotion} view={view} />
    </SceneBoundary>}
    {!ready && !failure && <p className="orbit-loading" role="status">{t('Preparing the 3D constellation…')} <a href="#project-list">{t('Browse projects')} ↓</a></p>}
    <div className="three-controls" aria-label={t('3D view controls')}>
      <button aria-label={t('Zoom in')} onClick={() => setView(current => ({ ...current, zoom: current.zoom + 1 }))}>+</button>
      <button aria-label={t('Zoom out')} onClick={() => setView(current => ({ ...current, zoom: current.zoom - 1 }))}>−</button>
      <button onClick={reset}>{t('Reset view')}</button>
      <button disabled={reducedMotion} aria-pressed={!motion || reducedMotion} onClick={() => setMotion(current => !current)}>{t(motion && !reducedMotion ? 'Pause motion' : 'Motion paused')}</button>
    </div>
    <p className="three-stage-hint">{t('Drag to explore · Select a project')}</p>
  </div>;
}

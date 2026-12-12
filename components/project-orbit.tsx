'use client';

import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { OrbitPaths, OrbitPreview } from './orbit-preview';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { classifySceneError, sceneFailureMessages, type SceneFailure } from '@/lib/scene-status';
import type { GraphSelection } from '@/lib/graph';
import { projects } from '@/lib/projects';

const Scene = dynamic(() => import('./three-project-scene'), { ssr: false });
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

function autoStart3D() {
  const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !matchMedia('(pointer: coarse), (hover: none)').matches && !network?.saveData
    && !['slow-2g', '2g', '3g'].includes(network?.effectiveType ?? '');
}

export function ProjectOrbit({ selection, onProject, onTechnology, onReset, onOpenProject }: {
  onOpenProject: (index: number) => void; selection: GraphSelection; onProject: (index: number) => void; onTechnology: (index: number) => void; onReset: () => void;
}) {
  const { t } = usePortfolioLanguage();
  const region = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeMotion, reducedMotionSnapshot, serverMotion);
  const [motion, setMotion] = useState(true);
  const [visible, setVisible] = useState(false);
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [chartFocused, setChartFocused] = useState(false);
  const [awake, setAwake] = useState(false);
  const sleep = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [failure, setFailure] = useState<SceneFailure | null>(null);
  const [view, setView] = useState({ reset: 0, zoom: 0 });
  const [interaction, setInteraction] = useState({ nodeId: '', revision: 0 });
  const wake = useCallback(() => {
    // Limit spring integration to an interaction and its short settling tail.
    clearTimeout(sleep.current);
    setAwake(true);
    sleep.current = setTimeout(() => setAwake(false), 1700);
  }, []);
  const selectProject = useCallback((index: number) => {
    setInteraction(current => ({ nodeId: projects[index].slug, revision: current.revision + 1 }));
    onProject(index);
  }, [onProject]);
  const selectTechnology = useCallback((index: number) => {
    if (selection.project !== null) setInteraction(current => ({ nodeId: `${projects[selection.project!].slug}-tech-${index}`, revision: current.revision + 1 }));
    onTechnology(index);
  }, [onTechnology, selection.project]);
  const sceneReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const node = region.current!;
    const mayStart = autoStart3D();
    // A linked reader is still loading when the first intersection arrives.
    // Wait until the user actually comes back to the sky.
    let bypass = !!location.hash && location.hash !== '#top';
    let inside = false;
    let timer: ReturnType<typeof setTimeout>;
    const sync = () => {
      clearTimeout(timer);
      const active = inside && !document.hidden;
      setVisible(active);
      if (active && mayStart && !bypass) timer = setTimeout(() => {
        if (!node.querySelector('.orbit-preview:focus-within')) setRequested(true);
      }, 180);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inside = entry.isIntersecting;
      if (!inside) bypass = false;
      sync();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearTimeout(timer); clearTimeout(sleep.current);
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const enabled = ready && !failure && !chartFocused;
  const active = enabled && visible && motion && !reducedMotion;
  useEffect(() => {
    if (!active) return;
    const frame = requestAnimationFrame(wake);
    return () => cancelAnimationFrame(frame);
  }, [active, selection, view, wake]);
  const reset = useCallback(() => { setView(current => ({ reset: current.reset + 1, zoom: 0 })); onReset(); }, [onReset]);
  const zoom = (amount: number) => {
    setRequested(true);
    setView(current => ({ ...current, zoom: Math.min(2, Math.max(-6, current.zoom + amount)) }));
  };
  const motionLabel = t(motion && !reducedMotion ? 'Pause motion' : 'Motion paused');
  return <div ref={region} className="three-stage universe-orbit" aria-label={t('3D project constellation')}
    data-expanded={selection.project !== null} data-renderer={enabled ? 'three' : 'chart'}
    onFocusCapture={event => setChartFocused(!!event.target.closest('.orbit-preview'))}
    onBlurCapture={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setChartFocused(false);
    }}
    onPointerDownCapture={active ? wake : undefined} onPointerUpCapture={active ? wake : undefined}>
    {!enabled && <OrbitPaths />}
    {!enabled && selection.project !== null && selection.technology !== null && <span className="orbit-tag">
      {projects[selection.project].tags[selection.technology]}
    </span>}
    {!enabled && <OrbitPreview selection={selection} onProject={onProject} onTechnology={onTechnology} onOpenProject={onOpenProject} onReset={reset} />}
    {requested && !failure && (visible || ready) && <SceneBoundary onFailure={setFailure}>
      <Scene onOpenProject={onOpenProject} selection={selection} onProject={selectProject} onTechnology={selectTechnology} onReset={reset}
        onUnavailable={setFailure} onReady={sceneReady}
        interaction={interaction} animate={active && awake} visible={visible && !chartFocused} reducedMotion={reducedMotion} view={view} />
    </SceneBoundary>}
    <div className="three-controls" aria-label={t('3D view controls')}>
      {failure ? <><span role="status">{t(sceneFailureMessages[failure])}</span><button onClick={() => {
        if (failure === 'download-failed') { window.location.reload(); return; }
        setReady(false); setFailure(null);
      }}>{t('Retry 3D view')}</button></> : <>
        <button aria-label={t('Zoom in')} title={t('Zoom in')} onClick={() => zoom(1)}>+</button>
        <button aria-label={t('Zoom out')} title={t('Zoom out')} onClick={() => zoom(-1)}>−</button>
        <button aria-label={t('Reset view')} title={t('Reset view')} onClick={reset}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4v6h6M3.3 10a9 9 0 1 1 .9 7" /></svg>
        </button>
        {enabled ? <button disabled={reducedMotion} title={motionLabel} aria-label={motionLabel} aria-pressed={!motion || reducedMotion} onClick={() => setMotion(current => !current)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{motion && !reducedMotion ? <path d="M8 5v14M16 5v14" /> : <path d="M7 4v16l12-8z" />}</svg>
        </button> : <button aria-label={t('3D project constellation')} aria-busy={requested} onClick={() => setRequested(true)}>{requested ? '…' : '3D'}</button>}
      </>}
    </div>
    {!failure && <p className="three-stage-hint">{t(selection.project !== null ? 'Select a moon to see my contribution' : enabled ? 'Drag to explore · Select a project' : 'Select a planet to explore')}</p>}
  </div>;
}

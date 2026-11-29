'use client';

import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { projects } from '@/lib/projects';
import { classifySceneError, sceneFailureMessages, type SceneFailure } from '@/lib/scene-status';
import { graphLeaves, graphTitles, type FocusSide, type GraphSelection } from '@/lib/graph';
import { homeEntryKey, returningHomeView, saveHomeView, type CameraView } from '@/lib/home-view';
import { Text, usePortfolioLanguage } from '@/components/portfolio-language';
import { PixelTown } from '@/components/pixel-town';

export type FeaturedProject = { slug: string; title: string; context: string; reason: string };

let sceneModule: Promise<typeof import('@/components/three-project-scene')> | undefined;
const loadScene = () => sceneModule ??= import('@/components/three-project-scene').catch(error => { sceneModule = undefined; throw error; });
const ThreeGraph = dynamic(loadScene, { ssr: false, loading: () => <div className="three-loading"><Text>Preparing the 3D constellation…</Text></div> });
function subscribeMotion(callback: () => void) { const query = window.matchMedia('(prefers-reduced-motion: reduce)'); query.addEventListener('change', callback); return () => query.removeEventListener('change', callback); }
const getMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const getServerMotion = () => true;
function subscribeVisibility(callback: () => void) { document.addEventListener('visibilitychange', callback); return () => document.removeEventListener('visibilitychange', callback); }
const getVisibility = () => document.visibilityState !== 'hidden';
const projectGroups = [
  { kind: 'commercial', id: 'professional-work', label: 'Work', title: 'Work projects' },
  { kind: 'independent', id: 'personal-projects', label: 'Personal', title: 'Personal projects' },
] as const;
type ProjectCategory = typeof projectGroups[number]['kind'];
class SceneBoundary extends Component<{ children: ReactNode; onUnavailable: (reason: SceneFailure) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { console.error('3D scene failed:', error); this.props.onUnavailable(classifySceneError(error)); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function ProjectGraph({ onUnavailable, onSlow, failure, onRetry, featured = [] }: { onUnavailable: (reason: SceneFailure) => void; onSlow: (slow: boolean) => void; failure: SceneFailure | null; onRetry: () => void; featured?: FeaturedProject[] }) {
  const { t } = usePortfolioLanguage();
  const [restored] = useState(returningHomeView);
  const [worldView, setWorldView] = useState<'town' | 'connections'>(restored?.explorer?.worldView ?? 'town');
  const [showCatalog, setShowCatalog] = useState(restored?.explorer?.showCatalog ?? restored?.explorer?.worldView === 'connections');
  const [selection, setSelection] = useState<GraphSelection>(restored?.explorer?.selection ?? { project: null, technology: null });
  const [category, setCategory] = useState<ProjectCategory>(restored?.explorer?.category ?? 'commercial');
  const [interaction, setInteraction] = useState({ nodeId: '', revision: 0 });
  const projectDirections = useRef(new Map<number, FocusSide>(restored?.explorer?.directions));
  const [motion, setMotion] = useState(restored?.explorer?.motion ?? true);
  const [view, setView] = useState({ reset: 0, zoom: restored?.explorer?.zoom ?? 0 });
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(restored?.explorer?.loaded ?? false);
  const [ready, setReady] = useState(false);
  const sceneReady = useCallback(() => { setReady(true); onSlow(false); }, [onSlow]);
  const region = useRef<HTMLDivElement>(null);
  const catalog = useRef<HTMLDivElement>(null);
  const navigation = useRef<HTMLDivElement>(null);
  const categoryButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const entry = useRef<string | null>(null);
  const cameraView = useRef<CameraView | undefined>(restored?.camera);
  const [initialCamera, setInitialCamera] = useState(restored?.camera);
  const saveCamera = useCallback((camera: CameraView) => {
    cameraView.current = camera;
    if (entry.current) saveHomeView(entry.current, { camera });
  }, []);
  useEffect(() => {
    entry.current = homeEntryKey();
    if (navigation.current && restored?.explorer) navigation.current.scrollTop = restored.explorer.catalogScroll;
  }, [restored]);
  useEffect(() => {
    const list = navigation.current;
    const save = () => {
      if (entry.current) saveHomeView(entry.current, { explorer: { selection, category, motion, zoom: view.zoom, loaded, worldView, showCatalog, catalogScroll: list?.scrollTop ?? 0, directions: [...projectDirections.current] }, camera: cameraView.current });
    };
    save();
    list?.addEventListener('scroll', save, { passive: true });
    return () => { save(); list?.removeEventListener('scroll', save); };
  }, [selection, category, motion, view.zoom, loaded, worldView, showCatalog]);
  useEffect(() => {
    const list = navigation.current;
    if (!list || selection.project === null) return;
    const frame = requestAnimationFrame(() => {
      const row = list.querySelector<HTMLElement>('[data-selected="true"]');
      if (!row || getComputedStyle(list).overflowY === 'visible') return;
      const bounds = list.getBoundingClientRect(), selectedBounds = row.getBoundingClientRect();
      const rowTop = list.scrollTop + selectedBounds.top - bounds.top;
      if (selectedBounds.top < bounds.top || selectedBounds.bottom > bounds.bottom) {
        list.scrollTo({ top: Math.max(0, Math.min(rowTop, rowTop + selectedBounds.height - list.clientHeight)), behavior: 'instant' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [category, selection.project, selection.technology]);
  useEffect(() => {
    let frame = 0;
    const followHash = () => {
      cancelAnimationFrame(frame);
      const group = projectGroups.find(item => `#${item.id}` === window.location.hash);
      if (window.location.hash === '#town') { setWorldView('town'); setShowCatalog(false); return; }
      if (!group && !['#work-projects', '#project-explorer'].includes(window.location.hash)) return;
      frame = requestAnimationFrame(() => {
        setWorldView('connections');
        setShowCatalog(true);
        if (group) {
          setCategory(group.kind);
          setSelection({ project: null, technology: null });
          navigation.current?.scrollTo({ top: 0 });
        }
        // Scroll to the catalog including its tabs, rather than hiding the
        // category switch just above an old project-group anchor.
        frame = requestAnimationFrame(() => (group ? catalog.current : document.getElementById('project-explorer'))?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      });
    };
    if (!returningHomeView()) followHash();
    window.addEventListener('hashchange', followHash);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('hashchange', followHash); };
  }, []);
  const reducedMotion = useSyncExternalStore(subscribeMotion, getMotion, getServerMotion);
  const pageVisible = useSyncExternalStore(subscribeVisibility, getVisibility, getServerMotion);
  useEffect(() => {
    const element = region.current;
    if (!element) return;
    let nearby = false, prefetched = false;
    const preload = () => {
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (!nearby || prefetched || window.scrollY < 32 || connection?.saveData) return;
      prefetched = true;
      void loadScene().catch(() => { /* The visible scene handles retry/fallback. */ });
      window.removeEventListener('scroll', preload);
    };
    const ahead = new IntersectionObserver(([entry]) => { nearby = entry.isIntersecting; preload(); }, { rootMargin: '600px' });
    const observer = new IntersectionObserver(([entry]) => {
      const inView = entry.isIntersecting && entry.intersectionRatio > 0;
      setVisible(inView);
      if (inView && worldView === 'connections') setLoaded(true);
    });
    ahead.observe(element);
    observer.observe(element);
    window.addEventListener('scroll', preload, { passive: true });
    return () => { ahead.disconnect(); observer.disconnect(); window.removeEventListener('scroll', preload); };
  }, [worldView]);
  useEffect(() => {
    if (!loaded || ready || failure) return;
    const timeout = window.setTimeout(() => onSlow(true), 12000);
    return () => window.clearTimeout(timeout);
  }, [loaded, ready, failure, onSlow]);
  const project = selection.project === null ? null : projects[selection.project];
  const selectProject = useCallback((index: number) => {
    setCategory(projects[index].kind);
    setInteraction(current => ({ nodeId: projects[index].slug, revision: current.revision + 1 }));
    setSelection(current => current.project === index ? { project: null, technology: null } : { project: index, technology: null, focusSide: projectDirections.current.get(index) ?? 1 });
  }, []);
  const selectTechnology = useCallback((index: number) => { if (selection.project !== null) setInteraction(current => ({ nodeId: `${projects[selection.project!].slug}-tech-${index}`, revision: current.revision + 1 })); setSelection(current => ({ ...current, technology: current.technology === index ? null : index })); }, [selection.project]);
  const reset = useCallback(() => { setInteraction(current => ({ nodeId: 'root', revision: current.revision + 1 })); setSelection({ project: null, technology: null }); setView(current => ({ reset: current.reset + 1, zoom: 0 })); }, []);
  const selectCategory = (next: ProjectCategory) => {
    if (next !== category) {
      setCategory(next);
      reset();
      navigation.current?.scrollTo({ top: 0 });
    }
  };
  const changeWorldView = (next: 'town' | 'connections') => {
    setWorldView(next);
    setShowCatalog(next === 'connections');
    // A preview or project-summary action disappears when its view changes.
    // Move focus after that update (and any mobile dialog cleanup).
    requestAnimationFrame(() => document.getElementById(`world-${next}-tab`)?.focus({ preventScroll: true }));
  };
  const selectTownProject = (slug: string | null) => {
    const index = projects.findIndex(item => item.slug === slug);
    if (index < 0) { setSelection({ project: null, technology: null }); setShowCatalog(false); return; }
    setCategory(projects[index].kind);
    setSelection({ project: index, technology: null, focusSide: projectDirections.current.get(index) ?? 1 });
    setInteraction(current => ({ nodeId: projects[index].slug, revision: current.revision + 1 }));
    setShowCatalog(false);
  };
  const navigateCategories = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = projectGroups.findIndex(group => group.kind === category);
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % projectGroups.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + projectGroups.length) % projectGroups.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = projectGroups.length - 1;
    else return;
    event.preventDefault();
    selectCategory(projectGroups[next].kind);
    categoryButtons.current[next]?.focus();
  };
  return <div className="project-explorer three-explorer project-world" data-world-view={worldView}>
    <div className="world-toolbar">
      <div role="tablist" aria-label="Project views" onKeyDown={event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 'town' : event.key === 'End' ? 'connections' : worldView === 'town' ? 'connections' : 'town';
        changeWorldView(next);
        event.currentTarget.querySelector<HTMLButtonElement>(`[data-view="${next}"]`)?.focus();
      }}>
        {(['town', 'connections'] as const).map(mode => <button key={mode} id={`world-${mode}-tab`} data-view={mode} role="tab" aria-selected={worldView === mode} aria-controls={`world-${mode}`} tabIndex={worldView === mode ? 0 : -1} onClick={() => changeWorldView(mode)}>{t(mode === 'town' ? 'Town' : 'Connections')}</button>)}
      </div>
      <button className="world-list-toggle" aria-expanded={showCatalog} aria-controls="world-project-directory" onClick={() => setShowCatalog(value => !value)}>{t(showCatalog ? 'Selected work' : 'All projects')}<span>{projects.length}</span></button>
    </div>

    <div id="work-projects" className="project-explorer-workspace">
    <div ref={region} className="world-viewport">
    <div id="world-town" role="tabpanel" aria-labelledby="world-town-tab" hidden={worldView !== 'town'} className="world-town">
      <span id="town" className="world-anchor" />
      <PixelTown townOnly embedded activeProject={project?.slug} onProjectSelect={selectTownProject} onConnections={() => changeWorldView('connections')} />
    </div>
    <div id="world-connections" role="tabpanel" aria-labelledby="world-connections-tab" hidden={worldView !== 'connections'} className="three-stage" aria-label="Interactive three-dimensional project knowledge graph">
      <div className="three-corner-label" aria-hidden="true"><span>{t('Project connections / Three.js')}</span><span>{t(selection.technology !== null ? 'My contributions' : project ? 'Technologies' : 'Select a project')}</span></div>
      {failure ? <div className="three-loading"><div><p role="status">{t(sceneFailureMessages[failure])}</p><button className="button button-outline" onClick={() => { setInitialCamera(cameraView.current); onRetry(); }}>{t(failure === 'download-failed' ? 'Reload page' : 'Retry 3D view')}</button></div></div> : <SceneBoundary onUnavailable={onUnavailable}>{loaded ? <ThreeGraph projectDirections={projectDirections} initialView={initialCamera} onViewChange={saveCamera} onUnavailable={onUnavailable} onReady={sceneReady} interaction={interaction} selection={selection} onProject={selectProject} onTechnology={selectTechnology} onReset={reset} animate={motion && !reducedMotion && visible && pageVisible && worldView === 'connections'} reducedMotion={reducedMotion} visible={visible && pageVisible && worldView === 'connections'} view={view} /> : <div className="three-loading">{t('3D project constellation')}</div>}</SceneBoundary>}
      <svg className="world-horizon" viewBox="0 0 1000 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70V50H100V28H126V17H159V28H182V50H370V40H389V30H429V40H450V55H660V28L700 4L740 28V55H850V37H870V25H905V37H926V55H1000V70Z" /></svg>
      <div className="three-controls" aria-label="3D view controls"><button onClick={() => setView(v => ({ ...v, zoom: v.zoom + 1 }))} aria-label={t('Zoom in')}>+</button><button onClick={() => setView(v => ({ ...v, zoom: v.zoom - 1 }))} aria-label={t('Zoom out')}>−</button><button onClick={reset}>{t('Reset view')}</button><button aria-pressed={!motion || reducedMotion} disabled={reducedMotion} onClick={() => setMotion(m => !m)}>{t(!motion || reducedMotion ? 'Motion paused' : 'Pause motion')}</button></div>
      <p className="three-stage-hint">{t('Drag to explore · Select a project')}</p>
    </div>
    </div>
    <aside className="world-project-notes" hidden={showCatalog} aria-label="Selected work and project summary">
      {project ? <div className="world-current-project" aria-live="polite">
        <button className="world-return-featured" onClick={() => setSelection({ project: null, technology: null })}>{t('Selected work')}</button>
        <p className="world-context">{t(project.organization)}</p><h3>{t(project.title)}</h3><p>{t(featured.find(item => item.slug === project.slug)?.reason ?? project.description)}</p>
        <ul className="world-technologies" aria-label="Project technologies">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        <div className="world-project-actions"><Link href={`/projects/${project.slug}`}>{t('Read case study')}</Link><button onClick={() => changeWorldView('connections')}>{t('See connections')}</button></div>
      </div> : <><p className="world-notes-heading">{t('Selected work')}</p><ul className="world-featured-list">{featured.map(item => <li key={item.slug}><Link href={`/projects/${item.slug}`}><small>{t(item.context)}</small><h3>{t(item.title)}</h3></Link><button aria-label={`Explore ${t(item.title)}`} onClick={() => selectTownProject(item.slug)}>{t('Explore')}</button></li>)}</ul></>}
    </aside>
    <div ref={catalog} id="world-project-directory" className="graph-project-navigation" hidden={!showCatalog}>
    <div className="project-category-tabs" role="tablist" aria-label="Project categories" onKeyDown={navigateCategories}>{projectGroups.map((group, index) => <button ref={element => { categoryButtons.current[index] = element; }} type="button" role="tab" id={`${group.id}-tab`} aria-controls={group.id} aria-selected={category === group.kind} tabIndex={category === group.kind ? 0 : -1} onClick={() => selectCategory(group.kind)} key={group.kind}>{t(group.label)}<span>{projects.filter(item => item.kind === group.kind).length}</span></button>)}</div>
    <div ref={navigation} className="graph-project-groups">{projectGroups.map(group => <section id={group.id} role="tabpanel" tabIndex={0} hidden={category !== group.kind} className={`project-picker-group project-group-${group.kind}`} aria-labelledby={`${group.id}-tab`} key={group.kind}>
      <div className="graph-project-picker" aria-label={`Select from ${group.title.toLowerCase()}`}>{projects.map((item,index) => item.kind === group.kind && <div className="graph-project-entry" data-selected={selection.project === index} key={item.slug}>
        <button aria-pressed={selection.project === index} aria-expanded={selection.project === index} aria-controls={`project-${item.slug}-technologies`} onClick={() => selectProject(index)}>{t(graphTitles[index])}</button>
        <Link className="graph-project-case-link" href={`/projects/${item.slug}`} aria-label={`Read ${t(item.title)} case study`} title={`Read ${t(item.title)} case study`}>{t('Details')}<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></Link>
        {selection.project === index && <div id={`project-${item.slug}-technologies`} className="technology-picker project-technology-panel"><span className="eyebrow">{t('Technologies & contributions')}</span><div>{item.tags.map((tag,technologyIndex) => <button key={tag} aria-pressed={selection.technology === technologyIndex} onClick={() => selectTechnology(technologyIndex)}>{tag}<span aria-hidden="true">{selection.technology === technologyIndex ? '−' : '+'}</span></button>)}</div>{selection.technology !== null && <ul className="graph-contributions" aria-label="Selected technology contributions">{graphLeaves(index, selection.technology).map(leaf => <li key={leaf}>{t(leaf)}</li>)}</ul>}</div>}
      </div>)}</div>
    </section>)}</div>
    </div>
    </div>
    {showCatalog && <div className="graph-selection-summary" aria-live="polite">{project ? <><div><h3>{t(project.title)}</h3><p>{t(project.role)}</p></div><Link className="text-link graph-case-button" href={`/projects/${project.slug}`}>{t('Read case study ')}</Link></> : <p>{t('Select a project to explore its technologies. Details opens the full case study.')}</p>}</div>}
  </div>;
}

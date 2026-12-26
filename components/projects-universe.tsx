'use client';

import Image from 'next/image';
import { UniverseArrow } from '@/components/universe-arrow';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProjectMetadata } from './project-metadata';
import { Fragment, useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { LanguageSwitcher, usePortfolioLanguage } from '@/components/portfolio-language';
import { ProjectPlanet } from './project-planet';
import { ProjectOrbit } from '@/components/project-orbit';
import { ProjectExpansion, originScroll, type ReaderOrigin, type ReaderReveal } from '@/components/project-expansion';
import { ProjectWorkflowPreview, projectWorkflowIllustrations } from '@/components/project-workflow-preview';
import { projects, type Project } from '@/lib/projects';
import { directory, cardCopy, isHighlighted } from '@/lib/project-catalog';
import { projectPath } from '@/lib/project-address';
import { recordActivity } from '@/lib/activity';
import { displayImage } from '@/lib/image-assets';
import { graphLeaves, type GraphSelection } from '@/lib/graph';

type Filter = 'all' | Project['kind'];
const filters: { value: Filter; label: string }[] = [{ value: 'commercial', label: 'Work' }, { value: 'independent', label: 'Personal' }, { value: 'all', label: 'All projects' }];

type CatalogView = { filter: Filter; selection: GraphSelection; hash: string; origin?: ReaderOrigin };

// Keep placement with the open reader. Its return target can already belong
// to the next project while the current one is folding away.
function revealAt(origin?: ReaderOrigin, animate = true): ReaderReveal {
  return { focus: !!origin, animate, belowOrbit: !!origin && 'source' in origin };
}

function rememberCatalog(view: CatalogView, hash?: string) {
  if (hash === undefined) {
    window.history.replaceState({ ...window.history.state, catalogView: view }, '');
  } else {
    window.history.replaceState({ catalogView: view }, '', '/projects' + window.location.search + hash);
  }
}

function readerFilter(filter: Filter, slug: string) {
  return projects.find(project => project.slug === slug)?.kind === filter ? filter : 'all';
}

export function ProjectsUniverse({ contact }: { contact: ReactNode }) {
  const { t, language } = usePortfolioLanguage();
  const [filter, setFilter] = useState<Filter>('all');
  const pathname = usePathname();
  const linkedProject = projects.find(project => projectPath(project.slug) === pathname);
  const [opened, setOpened] = useState<string | null>(() =>
    linkedProject && isHighlighted(linkedProject.slug) ? linkedProject.slug : null);
  const UniverseTitle = opened && isHighlighted(opened) ? 'p' : 'h1';
  const [chapterId, setChapterId] = useState('');
  const [closing, setClosing] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<CatalogView | null>(null);
  const [selection, setSelection] = useState<GraphSelection>({ project: null, technology: null });
  const [narrow, setNarrow] = useState(false);
  const [reveal, setReveal] = useState(() => revealAt(undefined, false));
  const selectedProject = selection.project === null ? null : projects[selection.project];
  const orbitExpanded = reveal.belowOrbit && opened === selectedProject?.slug && !closing;
  const filtered = directory.filter(project => filter === 'all' || project.kind === filter);
  const columns = narrow ? 1 : 2;
  const rows = Array.from({ length: Math.ceil(filtered.length / columns) }, (_, index) => filtered.slice(index * columns, index * columns + columns));

  // There can be several entrances to one reader. Count the open transition
  // once, including deep links, regardless of tab, language or layout changes.
  const lastReader = useRef<string | null>(null);
  useEffect(() => {
    if (opened === lastReader.current) return;
    lastReader.current = opened;
    if (opened) recordActivity({ event: 'project', slug: opened });
  }, [opened]);

  // Back/Forward and a reloaded reader need the view belonging to *that*
  // history entry. Shared links without an origin still open in All projects.
  const relatedCatalog = useEffectEvent(() => opened ? catalog : null);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const resize = () => setNarrow(query.matches);
    resize(); query.addEventListener('change', resize);
    const restore = () => {
      const { hash, pathname } = window.location;
      if (pathname !== '/projects' && !pathname.startsWith('/projects/view/')) return;
      // Resolve old fragments first, including links between related cases.
      let index = projects.findIndex(project => hash === `#${project.slug}` || hash.startsWith(`#reader-${project.slug}-`));
      if (index < 0 && !hash) index = projects.findIndex(project => pathname === projectPath(project.slug));
      const slug = projects[index]?.slug ?? null;
      const saved: CatalogView | undefined = window.history.state?.catalogView;
      // Jumping between the header and Connect should leave the open case in place.
      if (!saved && (hash === '#contact' || hash === '#top')) return;
      // A native link to a related case creates a new entry without state.
      const view = saved ?? (slug && hash === `#${slug}` ? relatedCatalog() : null);
      const chapter = hash.startsWith('#reader-') ? hash : '';
      const path = slug ? projectPath(slug) : '/projects';
      if (pathname !== path || (slug && hash !== chapter)) {
        const url = path + window.location.search + (slug ? chapter : hash);
        // Normalizing a legacy link must not create another analytics page view.
        window.history.replaceState({ ...window.history.state, catalogView: view }, '', url);
      } else if (!saved && view) rememberCatalog(view);
      setChapterId(chapter.slice(1));
      setOpened(slug); setClosing(false); setPending(null);
      setCatalog(view);
      if (slug) {
        setFilter(readerFilter(view?.filter ?? 'all', slug));
        setSelection(view?.selection.project === index ? view.selection : { project: index, technology: null });
        setReveal(revealAt(view?.origin, false));
      } else if (view) {
        setFilter(view.filter);
        setSelection(view.selection);
      } else {
        const card = projects.find(project => hash === `#open-${project.slug}`);
        if (card) setFilter(card.kind);
      }
    };
    restore();
    // Chromium restores scroll and focus after popstate. Wait for that pass
    // and combine the hashchange from the same navigation into one restore.
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(restore);
    };
    window.addEventListener('popstate', schedule);
    window.addEventListener('hashchange', schedule);
    return () => {
      cancelAnimationFrame(frame);
      query.removeEventListener('change', resize);
      window.removeEventListener('popstate', schedule);
      window.removeEventListener('hashchange', schedule);
    };
  }, []);

  useLayoutEffect(() => {
    const origin = catalog?.origin;
    if (opened || !origin) return;
    const opener = 'card' in origin
      ? document.getElementById(origin.card)
      : document.querySelector<HTMLElement>(origin.source === 'planet'
        ? '.universe-orbit .orbit-title, .universe-orbit .space-case-link, .orbit-selection > a'
        : '.orbit-selection > a');
    opener?.focus({ preventScroll: true });
    window.scrollTo({ top: originScroll(origin), behavior: 'instant' });
  }, [catalog, opened]);

  const finishClosing = (autoScroll: boolean) => {
    setOpened(pending); setClosing(false); setPending(null);
    if (pending) {
      setChapterId('');
      setReveal(revealAt(catalog?.origin));
      setFilter(current => readerFilter(current, pending));
    } else if (catalog) {
      setFilter(catalog.filter);
      setSelection(catalog.selection);
      if (!autoScroll) setCatalog(null);
    }
  };

  const openProject = useCallback((slug: string, origin: ReaderOrigin) => {
    const projectIndex = projects.findIndex(project => project.slug === slug);
    const view = { filter, selection, origin, hash: opened ? '' : window.location.hash };
    if (!opened) rememberCatalog(view);
    setCatalog(view);
    setSelection(selection.project === projectIndex ? selection : { project: projectIndex, technology: null });
    const path = projectPath(slug);
    if (window.location.pathname !== path || window.location.hash) {
      window.history.pushState({ catalogView: view }, '', path + window.location.search);
    }
    if (opened && opened !== slug) {
      setPending(slug); setClosing(true);
      return;
    }
    setPending(null);
    setChapterId('');
    setFilter(readerFilter(filter, slug));
    setOpened(slug); setClosing(false);
    setReveal(revealAt(origin));
  }, [filter, opened, selection]);
  const openPlanet = useCallback((index: number) => {
    openProject(projects[index].slug, { source: 'planet', scrollY: window.scrollY });
  }, [openProject]);
  const selectProject = useCallback((index: number | null) => {
    const next = { project: selection.project === index ? null : index, technology: null };
    setSelection(next);
    if (!opened || !reveal.belowOrbit) return;

    // The user is already back at the sky. Fold the old case in place
    // without restoring the previous planet, focus or scroll position.
    const view = { filter: catalog?.filter ?? filter, selection: next, hash: catalog?.hash ?? '' };
    setFilter(view.filter);
    setCatalog(null);
    setPending(null);
    setClosing(true);
    rememberCatalog(view, view.hash);
  }, [catalog, filter, opened, reveal.belowOrbit, selection.project]);
  const selectTechnology = useCallback((index: number) => {
    setSelection(current => ({ ...current, technology: current.technology === index ? null : index }));
  }, []);
  const resetSelection = useCallback(() => selectProject(null), [selectProject]);
  const onProjectLink = (event: MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const link = event.currentTarget;
    if (link.getAttribute('aria-expanded') === 'true') return closeReader();
    openProject(slug, link.id
      ? { card: link.id, top: link.getBoundingClientRect().top }
      : { source: 'summary', scrollY: window.scrollY });
  };
  const closeReader = () => {
    if (!catalog?.origin) document.getElementById(`open-${opened}`)?.focus({ preventScroll: true });
    setPending(null); setClosing(true);
    rememberCatalog(catalog ?? { filter, selection, hash: '' }, catalog?.hash ?? '');
  };
  // Next can reuse the collection when the header link clears a reader URL.
  // Such a navigation sends neither popstate nor hashchange.
  const returnToCollection = () => {
    setCatalog(null);
    setChapterId('');
    setOpened(null);
    setPending(null);
    setClosing(false);
    setSelection({ project: null, technology: null });
  };
  const chooseFilter = (value: Filter) => {
    const dismiss = opened && readerFilter(value, opened) !== value;
    const view = opened && !dismiss && catalog ? { ...catalog, filter: value } : { filter: value, selection, hash: opened ? '' : window.location.hash };
    setFilter(value);
    setCatalog(view);
    if (dismiss) {
      setOpened(null); setClosing(false); setPending(null);
    }
    rememberCatalog(view, dismiss ? '' : undefined);
  };
  // A legacy hash can open a case before Next registers the new pathname.
  const openedProject = projects.find(project => project.slug === opened);
  const expansion = openedProject && <ProjectExpansion key={`reader-${opened}`} project={openedProject}
    chapterId={chapterId} onChapterChange={setChapterId}
    expanded={!closing} collapseTo={catalog?.origin} reveal={reveal} onClose={closeReader} onCollapsed={finishClosing} />;
  return <>
    <ProjectMetadata project={openedProject ?? linkedProject} />
    <header className="universe-header">
      <nav aria-label={t('Main navigation')}><Link prefetch={false} href="/">← {t('Home')}</Link><Link prefetch={false} href="/projects" onNavigate={returnToCollection} aria-current="page">{t('Projects')}</Link><a href="#contact">{t('Connect')}</a></nav>
      <LanguageSwitcher />
    </header>
    <main id="main">
      <section className="universe-hero" aria-labelledby="universe-title">
        <div className="universe-heading">
          <UniverseTitle id="universe-title">{t('Projects')}<span aria-hidden="true">✦</span></UniverseTitle>
          <a href="#project-list">{t('Browse projects')} ↓</a>
        </div>
        <ProjectOrbit selection={selection} onOpenProject={openPlanet} onProject={selectProject} onTechnology={selectTechnology} onReset={resetSelection} />
        <div className="orbit-selection" aria-live="polite">
          {selectedProject ? <><div><span>{t(selectedProject.kind === 'independent' ? 'Personal' : 'Work')}</span><strong>{t(selectedProject.graphTitle ?? selectedProject.title)}</strong></div>
            <div className="orbit-technologies" aria-label={t('Technologies')}>{selectedProject.tags.map((tag, index) => <button key={tag} aria-pressed={selection.technology === index} onClick={() => selectTechnology(index)}>{tag}</button>)}</div>
            <a href={projectPath(selectedProject.slug)} aria-expanded={orbitExpanded} aria-controls={orbitExpanded ? `reader-${opened}` : undefined}
              onClick={event => onProjectLink(event, selectedProject.slug)}>
              {orbitExpanded ? <>{t('Close project')} ↑</> : <>{t('Explore project')} ↓</>}
            </a>
            {selection.technology !== null && <ul className="orbit-contributions" aria-label="Selected technology contributions">{graphLeaves(selection.project!, selection.technology).map(item => <li key={item}>{t(item)}</li>)}</ul>}
          </> : <><span aria-hidden="true">✧</span><p>{t('Each planet is a project. Its moons show the technologies I used.')}</p></>}
        </div>
      </section>
      {reveal.belowOrbit && expansion}

      <section id="project-list" className="universe-catalog" aria-labelledby="catalog-title">
        <div className="catalog-heading">
          <h2 id="catalog-title">{t('Explore the collection')}<sup>{projects.length}</sup></h2>
          <div className="catalog-filters" role="group" aria-label={t('Filter projects')}>{filters.map(item => <button key={item.value} aria-pressed={filter === item.value} onClick={() => chooseFilter(item.value)}><span className="filter-label">{t(item.label)}</span><span className="filter-count">{item.value === 'all' ? projects.length : projects.filter(project => project.kind === item.value).length}</span></button>)}</div>
        </div>
        <div className="universe-project-grid">{rows.flatMap(row => {
          // Keep the reader keyed directly under the grid when a rotation changes its row.
          const cards = row.map(project => <article className={`universe-project-card ${project.kind}`} data-project={project.slug} key={project.slug}>
            <a id={`open-${project.slug}`} href={projectPath(project.slug)} onClick={event => onProjectLink(event, project.slug)} aria-expanded={!reveal.belowOrbit && opened === project.slug && !closing} aria-controls={opened === project.slug ? `reader-${project.slug}` : undefined} className="project-card-link">
              <ProjectCover project={project} />
              <div className="project-card-copy">
                <ProjectPlanet project={project} />
                <div className="project-card-meta"><span>{t(project.card?.category ?? (project.kind === 'independent' ? 'Personal project' : project.organization))}</span></div>
                <h3>{t(project.graphTitle ?? project.title)}</h3>
                <p>{cardCopy[project.slug]?.[language] ?? t(project.description)}</p>
                <div className="project-card-bottom"><span>{project.card?.stack ?? project.tags.slice(0, 3).join(' / ')}</span></div>
              </div>
            </a>
          </article>);
          if (!reveal.belowOrbit && expansion && row.some(project => project.slug === opened)) cards.push(expansion);
          return cards;
        })}</div>
        <noscript><nav className="catalog-fallback" aria-label="All projects"><h3>All projects</h3><ul>{projects.map(project => <li id={project.slug} key={project.slug}><a href={`/projects#${project.slug}`}>{project.graphTitle ?? project.title}</a><p>{project.description}</p><p>{project.tags.join(' · ')}</p></li>)}</ul></nav></noscript>
      </section>
      {contact}
    </main>
    <footer className="universe-footer">
      <Link prefetch={false} href="/"><span aria-hidden="true">←</span> {t('Back to home')}</Link>
      <a href="#top">{t('Back to top ↑')}</a>
    </footer>
  </>;
}

function ProjectCover({ project }: { project: Project }) {
  const { t } = usePortfolioLanguage();
  const screen = project.screenshots?.[0];
  const illustration = projectWorkflowIllustrations[project.slug];
  return <div className={`project-cover cover-${project.slug} ${illustration ? 'has-illustration' : screen ? 'has-screenshot' : 'has-workflow'}`}>
    {illustration ? <ProjectWorkflowPreview illustration={illustration} /> : screen ? <Image src={displayImage(screen.src)} alt={t(screen.alt)} width={screen.width} height={screen.height} sizes="(max-width: 700px) 90vw, 44vw" /> : <><div className="project-cover-flow">{project.flow.map((step, index) => <Fragment key={step}><div>{t(step)}</div>{index < project.flow.length - 1 && <span aria-hidden="true"><UniverseArrow /></span>}</Fragment>)}</div><span className="workflow-orbit" aria-hidden="true" /></>}
  </div>;
}

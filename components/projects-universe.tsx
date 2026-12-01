'use client';

import Image from 'next/image';
import dynamic from 'next/dynamic';
import { UniverseArrow } from '@/components/universe-arrow';
import Link from 'next/link';
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { LanguageSwitcher, usePortfolioLanguage } from '@/components/portfolio-language';
import { ProjectOrbit } from '@/components/project-orbit';
import { ProjectWorkflowPreview, projectWorkflowIllustrations } from '@/components/project-workflow-preview';
import { projects, type Project } from '@/lib/projects';
import { displayImage } from '@/lib/image-assets';
import { graphLeaves, type GraphSelection } from '@/lib/graph';

const firstProjects = ['wordweave', 'renewable-energy-api', 'pfand-pause', 'mountain-chess', 'catch-that-train', 'discovery-map', 'isolarcloud', 'sports-education'];
const directory = [...firstProjects.map(slug => projects.find(project => project.slug === slug)!), ...projects.filter(project => !firstProjects.includes(project.slug))];
type Filter = 'all' | Project['kind'];
const filters: { value: Filter; label: string }[] = [{ value: 'commercial', label: 'Work' }, { value: 'independent', label: 'Personal' }, { value: 'all', label: 'All projects' }];
const ProjectReader = dynamic(() => import('./project-reader').then(module => module.ProjectReader));

function projectFromHash() {
  const slug = window.location.hash.slice(1);
  return projects.some(project => project.slug === slug) ? slug : null;
}

export function ProjectsUniverse() {
  const { t } = usePortfolioLanguage();
  const [filter, setFilter] = useState<Filter>('commercial');
  const [opened, setOpened] = useState<string | null>(null);
  const [selection, setSelection] = useState<GraphSelection>({ project: null, technology: null });
  const [narrow, setNarrow] = useState(false);
  const opener = useRef<HTMLAnchorElement | null>(null);
  const [reveal, setReveal] = useState<{ slug: string; focus: boolean } | null>(null);
  const selectedProject = selection.project === null ? null : projects[selection.project];
  const filtered = directory.filter(project => filter === 'all' || project.kind === filter);
  const columns = narrow ? 1 : 2;
  const rows = Array.from({ length: Math.ceil(filtered.length / columns) }, (_, index) => filtered.slice(index * columns, index * columns + columns));

  const revealReader = useCallback((slug: string, focus: boolean) => setReveal({ slug, focus }), []);
  const readerReady = useCallback(() => setReveal(current => current ? { ...current } : null), []);
  // Scroll after the expanded row has committed, including direct hash entries.
  // A frame scheduled in the click/hash handler can run before React mounts it.
  useLayoutEffect(() => {
    if (!reveal || reveal.slug !== opened) return;
    const reader = document.getElementById(`reader-${reveal.slug}`);
    const chapter = window.location.hash.startsWith(`#reader-${reveal.slug}-`) ? document.getElementById(window.location.hash.slice(1)) : null;
    const target = chapter ?? reader;
    if (reveal.focus) target?.focus({ preventScroll: true });
    const scroll = () => target?.scrollIntoView({ block: 'start', behavior: 'instant' });
    scroll();
    const frame = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frame);
  }, [opened, reveal, narrow]);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const resize = () => setNarrow(query.matches);
    resize(); query.addEventListener('change', resize);
    const restore = () => {
      const chapterProject = projects.find(project => window.location.hash.startsWith(`#reader-${project.slug}-`));
      const slug = projectFromHash() ?? chapterProject?.slug ?? null;
      const cardTarget = projects.find(project => window.location.hash === `#open-${project.slug}`);
      setOpened(slug); setFilter(slug ? 'all' : cardTarget?.kind ?? 'commercial');
      setSelection({ project: slug ? projects.findIndex(project => project.slug === slug) : null, technology: null });
      if (slug) revealReader(slug, false);
    };
    restore();
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => { query.removeEventListener('change', resize); window.removeEventListener('popstate', restore); window.removeEventListener('hashchange', restore); };
  }, [revealReader]);

  const openProject = (slug: string, trigger?: HTMLAnchorElement) => {
    opener.current = trigger ?? null;
    const projectIndex = projects.findIndex(project => project.slug === slug);
    if (filter !== 'all' && projects[projectIndex].kind !== filter) setFilter('all');
    setOpened(slug); setSelection({ project: projectIndex, technology: null });
    if (window.location.hash !== `#${slug}`) window.history.pushState(window.history.state, '', `/projects#${slug}`);
    revealReader(slug, true);
  };
  const onProjectLink = (event: MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); openProject(slug, event.currentTarget);
  };
  const closeReader = () => {
    const slug = opened;
    setOpened(null);
    window.history.replaceState(window.history.state, '', '/projects');
    requestAnimationFrame(() => (opener.current?.isConnected ? opener.current : document.getElementById(`open-${slug}`))?.focus());
  };
  const chooseFilter = (value: Filter) => {
    setFilter(value);
    if (opened && value !== 'all' && projects.find(project => project.slug === opened)?.kind !== value) {
      setOpened(null); window.history.replaceState(window.history.state, '', '/projects');
    }
  };
  return <>
    <header className="universe-header">
      <Link href="/" className="universe-wordmark" aria-label="Yidan Shao home">ys<span>.</span></Link>
      <nav aria-label={t('Main navigation')}><Link href="/">← {t('Home')}</Link><Link href="/projects" aria-current="page">{t('Projects')}</Link><Link href="/#contact">{t('Connect')} <UniverseArrow /></Link></nav>
      <LanguageSwitcher />
    </header>
    <main id="main">
      <section className="universe-hero" aria-labelledby="universe-title">
        <div className="universe-heading"><div><p className="universe-kicker">{t('A little universe of things I build')}</p><h1 id="universe-title">{t('Projects')}<span aria-hidden="true">✦</span></h1></div><p>{t('Useful tools, playful experiments, and the systems behind everyday work.')}<a href="#project-list">{t('Browse projects')} ↓</a></p></div>
        <ProjectOrbit onOpenProject={index => openProject(projects[index].slug)} selection={selection} onProject={index => setSelection(current => ({ project: current.project === index ? null : index, technology: null }))}
          onTechnology={index => setSelection(current => ({ ...current, technology: current.technology === index ? null : index }))}
          onReset={() => setSelection({ project: null, technology: null })} />
        <div className="orbit-selection" aria-live="polite">
          {selectedProject ? <><div><span>{t(selectedProject.kind === 'independent' ? 'Personal' : 'Work')}</span><strong>{t(selectedProject.graphTitle ?? selectedProject.title)}</strong></div>
            <div className="orbit-technologies" aria-label={t('Technologies')}>{selectedProject.tags.map((tag, index) => <button key={tag} aria-pressed={selection.technology === index} onClick={() => setSelection(current => ({ ...current, technology: current.technology === index ? null : index }))}>{tag}</button>)}</div>
            <a href={`#${selectedProject.slug}`} onClick={event => onProjectLink(event, selectedProject.slug)}>{t('Explore project')} ↓</a>
            {selection.technology !== null && <ul className="orbit-contributions" aria-label="Selected technology contributions">{graphLeaves(selection.project!, selection.technology).map(item => <li key={item}>{t(item)}</li>)}</ul>}
          </> : <><span aria-hidden="true">✧</span><p>{t('Every dot is a project. Follow the connections, or find something below.')}</p><span className="orbit-index">01 — {String(projects.length).padStart(2, '0')}</span></>}
        </div>
      </section>

      <section id="project-list" className="universe-catalog" aria-labelledby="catalog-title">
        <div className="catalog-heading"><div><p className="universe-kicker">{t('Made with curiosity')}</p><h2 id="catalog-title">{t('Explore the collection')}<sup>{projects.length}</sup></h2></div>
          <div className="catalog-filters" role="group" aria-label={t('Filter projects')}>{filters.map(item => <button key={item.value} aria-pressed={filter === item.value} onClick={() => chooseFilter(item.value)}><span className="filter-label">{t(item.label)}</span><span className="filter-count">{item.value === 'all' ? projects.length : projects.filter(project => project.kind === item.value).length}</span></button>)}</div>
        </div>
        <div className="universe-project-grid">{rows.map(row => <Fragment key={row[0].slug}>
          {row.map(project => <article className={`universe-project-card ${project.kind}`} data-project={project.slug} key={project.slug}>
            <a id={`open-${project.slug}`} href={`/projects#${project.slug}`} onClick={event => onProjectLink(event, project.slug)} aria-expanded={opened === project.slug} aria-controls={opened === project.slug ? `reader-${project.slug}` : undefined} className="project-card-link">
              <ProjectCover project={project} />
              <div className="project-card-copy"><div className="project-card-meta"><span>{t(project.kind === 'independent' ? 'Personal project' : project.organization)}</span><span>{String(directory.indexOf(project) + 1).padStart(2, '0')}</span></div>
                <h3>{t(project.graphTitle ?? project.title)}<span aria-hidden="true"><UniverseArrow /></span></h3>
                <p>{t(project.description)}</p>
                <div className="project-card-bottom"><span>{project.tags.slice(0, 3).join(' / ')}</span><span>{t(opened === project.slug ? 'Reading' : 'Explore')} ↓</span></div>
              </div>
            </a>
          </article>)}
          {opened && row.some(project => project.slug === opened) && <ProjectReader key={opened} project={projects.find(project => project.slug === opened)!} onClose={closeReader} onReady={readerReady} />}
        </Fragment>)}</div>
        <noscript><nav className="catalog-fallback" aria-label="All projects"><h3>All projects</h3><ul>{projects.map(project => <li id={project.slug} key={project.slug}><a href={`/projects#${project.slug}`}>{project.graphTitle ?? project.title}</a><p>{project.description}</p><p>{project.tags.join(' · ')}</p></li>)}</ul></nav></noscript>
      </section>
      <section className="universe-connect"><span aria-hidden="true">✦</span><h2>{t('Something in common?')}</h2><a href="mailto:yidanshao622@gmail.com">{t('Let’s connect')} <UniverseArrow /></a></section>
    </main>
    <footer className="universe-footer"><Link href="/">Yidan Shao</Link><span>Munich · Earth</span><a href="#top">{t('Back to top ↑')}</a></footer>
  </>;
}

function ProjectCover({ project }: { project: Project }) {
  const { t } = usePortfolioLanguage();
  const screen = project.screenshots?.[0];
  const illustration = projectWorkflowIllustrations[project.slug];
  return <div className={`project-cover cover-${project.slug} ${illustration ? 'has-illustration' : screen ? 'has-screenshot' : 'has-workflow'}`}>
    {illustration ? <ProjectWorkflowPreview illustration={illustration} /> : screen ? <Image src={displayImage(screen.src)} alt={t(screen.alt)} width={screen.width} height={screen.height} sizes="(max-width: 700px) 90vw, 44vw" /> : <><span className="workflow-caption">{t('Project workflow')}</span><div className="project-cover-flow">{project.flow.map((step, index) => <Fragment key={step}><div><span>{String(index + 1).padStart(2, '0')}</span>{t(step)}</div>{index < project.flow.length - 1 && <span aria-hidden="true"><UniverseArrow /></span>}</Fragment>)}</div><span className="workflow-orbit" aria-hidden="true" /></>}
    {project.status && <span className={`project-status ${project.inDevelopment || project.archived ? 'is-pending' : ''}`}>{t(project.status)}</span>}
  </div>;
}

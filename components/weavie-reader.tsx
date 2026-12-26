import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { wordweaveNotes } from '@/lib/project-practice';
import type { Project } from '@/lib/projects';
import { edition, engineeringTopics } from '@/lib/weavie-case';
import { CaseChapter, CaseIntro } from './case-chapter';
import { CaseNotes } from './case-notes';
import { usePortfolioLanguage } from './portfolio-language';
import { ProjectContactLinks } from './project-contact-links';
import { ProjectReaderHeading } from './project-reader-heading';
import { ReaderTabs } from './reader-tabs';
import { followChapter, selectChapter, type ChapterNavigation } from './reader-navigation';
import { UniverseArrow } from './universe-arrow';
import { WeavieGallery, type GalleryView } from './weavie-gallery';
import { WordweavePublishing, WordweaveRecovery } from './wordweave-publishing';
import styles from './weavie-reader.module.css';

const prefix = 'reader-wordweave';
const actions: Record<string, string> = {
  'Live Demo': 'Web app · WordWeave',
  'Chrome Web Store': 'Chrome · 语境',
  'Source Code': 'GitHub',
};

// Keep the old product and engineering fragments shareable inside the three main tabs.
function sectionFor(chapter: string) {
  if (['product', 'extension', 'screens', 'mobile'].includes(chapter)) return 'product';
  if (['engineering', 'questions', 'decisions'].includes(chapter)
    || engineeringTopics.some(topic => chapter === topic.id || chapter === topic.more)) return 'engineering';
  return 'overview';
}

type FollowLink = (event: MouseEvent<HTMLAnchorElement>) => void;

export function WeavieReader({ project, onClose, chapterId, onChapterChange }: ChapterNavigation & {
  project: Project; onClose: () => void;
}) {
  const { t } = usePortfolioLanguage();
  const chapter = chapterId.slice(prefix.length + 1);
  const tab = sectionFor(chapter);
  const [last, setLast] = useState({ product: 'product', engineering: 'engineering' });
  const [level, setLevel] = useState(1);
  const [slides, setSlides] = useState({ extension: 0, screens: 0, mobile: 0 });
  const [stage, setStage] = useState(0);
  const focusOnChange = useRef<string | null>(null);
  const view: GalleryView = chapter === 'screens' || chapter === 'mobile' ? chapter : 'extension';

  const follow: FollowLink = event => {
    const id = followChapter(event);
    if (!id) return;
    focusOnChange.current = prefix + '-engineering-tab';
    onChapterChange(id);
  };
  useLayoutEffect(() => {
    if (!focusOnChange.current) return;
    const target = document.getElementById(focusOnChange.current);
    focusOnChange.current = null;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
  }, [chapterId]);

  return <section className={`project-reader ${styles.reader}`} id={prefix} tabIndex={-1} aria-labelledby={prefix + '-title'}>
    <CaseIntro>
      <ProjectReaderHeading project={project} onClose={onClose} />
      <p className="reader-description">{t(project.description)}</p>
      <div className="reader-actions">{project.links?.map(link =>
        <a href={link.href} key={link.href} target="_blank" rel="noopener noreferrer">{t(actions[link.label] ?? link.label)} <UniverseArrow /></a>)}</div>
      <ReaderTabs slug={project.slug} tab={tab} tabs={[
        { id: 'overview', label: 'Overview' },
        { id: 'product', label: 'Product', chapter: tab === 'product' ? chapter : last.product },
        { id: 'engineering', label: 'Engineering', chapter: tab === 'engineering' ? chapter : last.engineering },
      ]} onChapterChange={id => {
        if (tab !== 'overview') setLast({ ...last, [tab]: chapter });
        onChapterChange(id);
      }} />
    </CaseIntro>
    <div role="tabpanel" id={prefix + '-panel'} aria-labelledby={`${prefix}-${tab}-tab`} tabIndex={0}>
      {tab === 'overview' && <CaseChapter id={prefix + '-overview'} className={styles.chapter} title={t(project.caseHeadings!.problem!)} layout="demo">
        <div className={styles.overview}>
          <ReadingSample selected={level} onSelect={setLevel} question={t(project.problem)} />
          <div className={styles.results}>{engineeringTopics.map(topic => 'title' in topic && (
            <a key={topic.id} href={`#${prefix}-${topic.id}`} onClick={follow}>
              <h3>{t(topic.title)} <UniverseArrow /></h3>
              <p>{t(topic.teaser)}</p>
            </a>
          ))}</div>
        </div>
      </CaseChapter>}
      {tab === 'product' && <WeavieGallery id={chapterId} project={project} view={view} slide={slides[view]}
        onSelect={index => setSlides({ ...slides, [view]: index })}
        onView={next => onChapterChange(selectChapter(`#${prefix}-${next}`))} />}
      {tab === 'engineering' && <Engineering chapter={chapter} project={project} follow={follow}
        stage={stage} onStage={setStage} toggle={id => {
          focusOnChange.current = `${prefix}-${id}-question`;
          const next = id === (chapter === 'engineering' ? 'frontend' : chapter) ? 'questions' : id;
          onChapterChange(selectChapter(`#${prefix}-${next}`));
        }} />}
    </div>
    <ProjectContactLinks />
  </section>;
}

// Paragraph p0023 of the 25 December edition. The language switch changes the
// controls, not this published bilingual excerpt. All levels share one grid cell.
const short = 'no single metric is sufficient';
const full = short + ' to capture all the performance characteristics of a page';
const levels = [
  { label: 'Low', text: '考虑到性能指标种类繁多，没有任何单一指标足以涵盖页面的所有性能特征', phrase: '' },
  { label: 'Medium', text: '看过这些指标就会明白，想要囊括页面性能的所有特征，', phrase: short },
  { label: 'High', text: '了解这些指标的不同用途后，想必大家已经明白，', phrase: full },
];

function ReadingSample({ question, selected, onSelect }: {
  question: string; selected: number; onSelect: (index: number) => void;
}) {
  const { t } = usePortfolioLanguage();
  const { phrase } = levels[selected];
  return <div className={styles.sample} data-case-demo="weavie">
    <div className={styles.toolbar}>
      <h3 id="weavie-level">{question}</h3>
      <div className={styles.options} role="radiogroup" aria-labelledby="weavie-level">
        {levels.map(({ label }, index) => <label key={label}>
          <input type="radio" name="weavie-level" value={label} checked={selected === index} onChange={() => onSelect(index)} />
          <span>{t(label)}</span>
        </label>)}
      </div>
    </div>
    <div className={styles.paragraphs} aria-live="polite" aria-atomic="true">
      {levels.map(({ label, text, phrase }, index) => <p key={label} lang="zh-Hans" aria-hidden={selected !== index}>
        {text}{phrase && <mark lang="en"><span>{short}</span>{phrase.slice(short.length)}</mark>}。
      </p>)}
    </div>
    <p className={styles.original} lang="en">… {phrase && <mark>{phrase}</mark>}{full.slice(phrase.length)}.</p>
    <p className={styles.credit}>
      <a href={edition} target="_blank" rel="noopener noreferrer">{t('Weavie adaptation')}</a>
      {' · '}<a href="https://web.dev/articles/user-centric-performance-metrics" target="_blank" rel="noopener noreferrer">Philip Walton</a>
      {' · '}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
    </p>
  </div>;
}

function Engineering({ chapter, project, toggle, follow, stage, onStage }: {
  chapter: string; project: Project; toggle: (id: string) => void; follow: FollowLink;
  stage: number; onStage: (index: number) => void;
}) {
  const { t } = usePortfolioLanguage();
  const detail = engineeringTopics.find(topic => topic.more === chapter);
  const decisions = chapter === 'decisions';
  if (detail || decisions) {
    const notes = decisions ? project.decisions.map(note => ({ ...note, label: note.title })) : wordweaveNotes;
    return <>
      <div className={styles.sources}>
        <a href={`#${prefix}-${detail?.id ?? 'frontend'}`} onClick={follow}>← {t('All questions')}</a>
        {!decisions && <a href={`#${prefix}-decisions`} onClick={follow}>{t('Design notes')} <UniverseArrow /></a>}
      </div>
      {chapter === 'stages' ? <WordweavePublishing selected={stage} onSelect={onStage} />
        : chapter === 'timeline' ? <WordweaveRecovery />
        : <CaseChapter id={`${prefix}-${chapter}`} title={t(decisions ? project.caseHeadings!.approach! : 'Publishing, testing and accessibility')}>
          <CaseNotes label={t(decisions ? 'Design notes' : 'Testing & reliability')} notes={notes.map(note => ({
            label: t(note.label), title: t(note.title), body: <p>{t(note.text)}</p>,
          }))} />
        </CaseChapter>}
    </>;
  }
  const active = chapter === 'engineering' ? 'frontend' : chapter;
  return <CaseChapter id={`${prefix}-${chapter}`} title={t('Engineering')} className={styles.chapter}>
    {engineeringTopics.map(topic => {
      const open = active === topic.id;
      const id = `${prefix}-${topic.id}`;
      return <div className={styles.topic} key={topic.id}>
        <h3><button type="button" id={id + '-question'} aria-expanded={open} aria-controls={id + '-answer'} onClick={() => toggle(topic.id)}>
          {t(topic.question)}<span aria-hidden="true">{open ? '−' : '+'}</span>
        </button></h3>
        <div id={id + '-answer'} hidden={!open}>
          {open && <div className={styles.story}>
            <div>
              <p>{t(topic.answer)}</p>
              <div className={styles.sources}>{topic.evidence.map(link =>
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{t(link.label)} <UniverseArrow /></a>)}</div>
            </div>
            <div className={styles.record}>
              <h4><a href={`#${prefix}-${topic.more}`} onClick={follow}>{t(topic.proof)} <UniverseArrow /></a></h4>
              <dl>{topic.rows.map(([label, text]) => <div key={label}><dt>{t(label)}</dt><dd>{t(text)}</dd></div>)}</dl>
            </div>
          </div>}
        </div>
      </div>;
    })}
  </CaseChapter>;
}

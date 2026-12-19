import Image from 'next/image';
import { useState } from 'react';
import { CaseChapter } from './case-chapter';
import { usePortfolioLanguage } from './portfolio-language';
import { UniverseArrow } from './universe-arrow';
import styles from './wordweave-publishing.module.css';

const stages = [
  {
    label: 'Draft',
    title: 'Two articles for the next morning',
    body: 'At 23:00 Berlin time, GitHub Actions starts a TypeScript worker. It asks OpenAI for original technical articles of at least 1,000 English words each. The 23:30 and 05:17 runs check for missing articles and reuse saved work.',
  },
  {
    label: 'Translate',
    title: 'One translation, three reading levels',
    body: 'I translate the source in chunks and assign IDs to sentences and vocabulary locally. Three edits of the same translation keep different amounts of English. Readers can change levels without losing the paragraph they are comparing.',
  },
  {
    label: 'Review',
    title: 'Review the exact text that will ship',
    body: 'A separate model call must approve the text and score accuracy, naturalness and learning value at least 4/5 each. Zod and local checks validate references and protected code. Each higher level must retain at least 30% more English words. I allow two repair rounds, each followed by a fresh review.',
  },
  {
    label: 'Publish',
    title: 'Release each approved article separately',
    body: 'The worker appends approved articles to the daily-content branch. The Next.js reader checks the SHA-256 digest before caching the edition in IndexedDB and checks back for the second article. Readers need no API key and I can publish without rebuilding the site.',
  },
];

export function WordweavePublishing() {
  const { t } = usePortfolioLanguage();
  const [selected, setSelected] = useState(0);
  return <CaseChapter id="reader-wordweave-workflow" title={t('How a daily edition reaches the reader')}>
    <div className={styles.pipeline}>
      <a className={styles.diagram} href="/images/weavie-architecture.svg" target="_blank" rel="noopener noreferrer">
        <Image src="/images/weavie-architecture.svg" alt="" width={1280} height={1060} unoptimized />
        <span>{t('Open architecture diagram (English)')} <UniverseArrow /></span>
      </a>
      <div>
        <div className={styles.stages} role="group" aria-label={t('Daily publishing')}>
          {stages.map(({ label }, index) => <button key={label} type="button" aria-pressed={selected === index}
            aria-controls="wordweave-stage" onClick={() => setSelected(index)}>{t(label)}</button>)}
        </div>
        <div id="wordweave-stage" aria-live="polite" className={styles.explanation}>
          {stages.map((stage, index) => <div key={stage.label} aria-hidden={selected !== index}>
            <h3>{t(stage.title)}</h3>
            <p>{t(stage.body)}</p>
          </div>)}
        </div>
      </div>
    </div>
  </CaseChapter>;
}

const runs = [
  ['10:38', 18, 'First article live', '49766104899'],
  ['10:56', 20, 'Retry failed', '49769270997'],
  ['14:36', 20, 'Cached IDs rejected', '49809485329'],
  ['14:38', 27, 'Second article live', '49809898828'],
  ['16:22', 27, 'No new calls', '49831734631'],
] as const;

export function WordweaveRecovery() {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id="reader-wordweave-recovery" title={t('Seven more requests finished the edition')}>
    <div className={styles.recovery}>
      <p>{t('16 December 2026 · Run start times in Berlin · Cumulative requests including failed attempts')}</p>
      <ol className={styles.runs}>
        {runs.map(([time, count, label, id]) => <li key={id}>
          <a href={`https://github.com/Logic-syd/wordweave/actions/runs/${id}`} target="_blank" rel="noopener noreferrer">
            <time>{time}</time><strong>{count}</strong><span>{t(label)} <UniverseArrow /></span>
          </a>
        </li>)}
      </ol>
      <div className={styles.findings}>
        <p>{t('The second article failed when a chunk prefix made a vocabulary ID too long. My first fix assigned IDs locally, but the checkpoint still contained old IDs. I normalized the cached references before merging the chunks and added a regression test.')}</p>
        <p>{t('I reused the translation. Three edits, one review, two repairs and a final review finished the second article. Both articles totaled 2,185 English words. The first article and its publication time stayed unchanged.')}</p>
      </div>
      <div className={styles.sources}>
        <a href="https://github.com/Logic-syd/wordweave/issues/1" target="_blank" rel="noopener noreferrer">{t('Incident and regression test')} <UniverseArrow /></a>
        <a href="https://github.com/Logic-syd/wordweave/commit/48919af" target="_blank" rel="noopener noreferrer">{t('Published edition')} <UniverseArrow /></a>
      </div>
    </div>
  </CaseChapter>;
}

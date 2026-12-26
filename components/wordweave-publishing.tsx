import { publishingStages } from '@/lib/weavie-case';
import { CaseChapter } from './case-chapter';
import { usePortfolioLanguage } from './portfolio-language';
import { UniverseArrow } from './universe-arrow';
import styles from './wordweave-publishing.module.css';

export function WordweavePublishing({ selected, onSelect }: { selected: number; onSelect: (index: number) => void }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id="reader-wordweave-stages" title={t('From licensed articles to a daily edition')}>
    <div className={styles.pipeline}>
      <div className={styles.stages} role="group" aria-label={t('Daily publishing')}>
        {publishingStages.map(({ label, summary }, index) => <button key={label} type="button" aria-pressed={selected === index}
          aria-controls="wordweave-stage" onClick={() => onSelect(index)}>
          <span aria-hidden="true">{index + 1}</span>
          <strong>{t(label)}</strong>
          <small>{t(summary)}</small>
        </button>)}
      </div>
      <div id="wordweave-stage" aria-live="polite" className={styles.explanation}>
        {publishingStages.map((stage, index) => <div key={stage.label} aria-hidden={selected !== index} inert={selected !== index}>
          <h3>{t(stage.title)}</h3>
          <p>{t(stage.body)}</p>
          <p>{t(stage.detail)}</p>
          <a href={stage.url} target="_blank" rel="noopener noreferrer">{t(stage.link)} <UniverseArrow /></a>
        </div>)}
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
  return <CaseChapter id="reader-wordweave-timeline" title={t('Seven more requests finished the edition')}>
    <div className={styles.recovery}>
      <p>{t('16 December 2026 · GPT-4.1 · Berlin start times · Cumulative requests including failures')}</p>
      <ol className={styles.runs}>
        {runs.map(([time, count, label, id]) => <li key={id}>
          <a href={`https://github.com/Logic-syd/wordweave/actions/runs/${id}`} target="_blank" rel="noopener noreferrer">
            <time>{time}</time><strong>{count}</strong><span>{t(label)} <UniverseArrow /></span>
          </a>
        </li>)}
      </ol>
      <div className={styles.findings}>
        <div><h3>{t('Why the retry failed')}</h3><p>{t('A chunk prefix pushed a 50-character vocabulary ID past the limit. My first fix gave new responses short local IDs. The retry still failed at 20 calls because the checkpoint held the old IDs. I remapped those references before merging and added a regression test.')}</p></div>
        <div><h3>{t('What the checkpoint saved')}</h3><p>{t('I reused the translation. Three edits, one review, two repairs and a final review finished the second article. Both articles totaled 2,185 English words. The first article and its publication time stayed unchanged.')}</p></div>
      </div>
      <div className={styles.sources}>
        <a href="https://github.com/Logic-syd/wordweave/issues/1" target="_blank" rel="noopener noreferrer">{t('Incident and regression test')} <UniverseArrow /></a>
        <a href="https://github.com/Logic-syd/wordweave/commit/cdbedc43d6c139e9d8e2db3c04a5fc84d031ccb3" target="_blank" rel="noopener noreferrer">{t('Checkpoint fix')} <UniverseArrow /></a>
        <a href="https://github.com/Logic-syd/wordweave/commit/48919af05fd5e375e868d26f9cd6761cc12de011" target="_blank" rel="noopener noreferrer">{t('Published edition')} <UniverseArrow /></a>
        <a href="/images/weavie-architecture.svg" target="_blank" rel="noopener noreferrer">{t('16 Dec architecture · Before licensed articles (English)')} <UniverseArrow /></a>
      </div>
    </div>
  </CaseChapter>;
}

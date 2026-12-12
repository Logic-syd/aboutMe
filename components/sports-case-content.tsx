'use client';

import { usePortfolioLanguage } from '@/components/portfolio-language';
import Link from 'next/link';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';
import styles from './sports-case-study.module.css';

const pipeline = [
  { name: 'Capture', tech: 'Camera and video stream', text: 'Camera footage enters the assessment pipeline. My frontend work included camera integration and video-stream transmission.' },
  { name: 'Understand', tech: 'Backend AI', text: 'The backend analyzes movement and returns assessment data. Face recognition distinguishes people when several participants train together.' },
  { name: 'Receive', tech: 'WebSocket', text: 'Scoring data returns to the frontend in real time. Each participant’s assessment needs to reach the corresponding on-screen result.' },
  { name: 'Respond', tech: 'React, Canvas and audio', text: 'The TV interface presents visual feedback and individual scores, followed by analysis reports and spoken results after training.' },
];

export function SportsPipelineChapter({ id = "sports-pipeline" }: { id?: string }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id={id} title={t('Camera input and individual results')} description={t('System workflow: I implemented the frontend integrations; AI analysis and face recognition ran on the backend.')}>
      <CaseNotes label={t('Camera-to-feedback pipeline')} notes={pipeline.map(step => ({label: t(step.name), title: t(step.name), summary: t(step.tech), body: <p>{t(step.text)}</p>}))} />
    </CaseChapter>;
}

export function SportsScalingChapter({ id = "sports-scaling" }: { id?: string }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id={id} title={t('Stream stalls with eight cameras')} description={t('Increasing the number of cameras brought richer assessment data—and a persistent stream-stalling issue.')}>
      <CaseNotes label={t('Camera scaling and investigation')} notes={[
        {label: t('From 2 to 8 cameras'), title: t('The two-to-eight-camera change'), body: <><div className={styles.cameraCount} aria-label={t('Camera inputs increased from 2 to 8')}><span>2 <i aria-hidden="true">→</i> 8</span><p>{t('Camera inputs')}</p></div><p>{t('When we expanded from two cameras to eight, the system could capture more data. But in certain operating states, the data stream would stall. This became a difficult, long-running issue for the team.')}</p><p className="case-takeaway">{t('The team eventually resolved the stream-stalling issue after a sustained period of investigation and debugging.')}</p></>},
        {label: t('Investigation today'), title: t('How I would investigate this today.'), summary: t('A diagnostic approach to this class of multi-stream problem:'), body: <ol><li><strong>{t('Trace each input through the pipeline.')}</strong> {t('Correlate camera and session IDs with timestamps at capture, AI response and rendering to locate where progress stops.')}</li><li><strong>{t('Inspect queue growth and processing cost.')}</strong> {t('Check whether decoding, analysis or rendering falls behind incoming data. Bound preview-frame queues while preserving scored results.')}</li><li><strong>{t('Reproduce state transitions.')}</strong> {t('Exercise start, pause, end and restart paths, checking that subscriptions and camera resources are released and one stalled source cannot block the others.')}</li></ol>},
      ]} />
    </CaseChapter>;
}

export function SportsMigrationChapter({ id = "sports-migration" }: { id?: string }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id={id} title={t('The jQuery-to-React migration')}>
      <div className="case-two-column"><div className={styles.migrationCopy}><p>{t('The migration replaced the existing jQuery UI with React while retaining the examination and training workflows. The challenge extended beyond rebuilding screens: live inputs and assessment feedback still had to work together.')}</p><div className={styles.migrationRoute}><span>jQuery</span><span aria-hidden="true">→</span><strong>React</strong></div></div>
        <div className={styles.technicalNotes}><article><div><h3>{t('Keep results attached to a person')}</h3><p>{t('Several participants could be active in the same session. Recognition data and incoming scores had to reach the corresponding individual display.')}</p></div></article><article><div><h3>{t('Coordinate live and final feedback')}</h3><p>{t('Visual updates accompanied the activity; spoken results followed the session. My work included synchronizing the audio and visual presentation around that assessment flow.')}</p></div></article></div>
      </div>
    </CaseChapter>;
}


export function SportsRelatedProject({ inline = false }: { inline?: boolean }) {
  const { t } = usePortfolioLanguage();
  const RelatedLink = inline ? 'a' : Link;
  return <RelatedLink href={"/projects#running-mini-program"} className={styles.related}><div><span className={styles.kicker}>{t('Also at Danzhu')}</span><h2>{t('Student training mini-program')}</h2><p>{t('The student mini-program and teacher dashboard: camera-based exercises, weak-network saving and score reporting.')}</p></div></RelatedLink>;
}

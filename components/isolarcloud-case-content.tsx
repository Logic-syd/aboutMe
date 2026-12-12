'use client';

import { usePortfolioLanguage } from '@/components/portfolio-language';
import type { Project } from '@/lib/projects';
import { IsolarCloudProductViews } from '@/components/isolarcloud-product-views';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';
import styles from './isolarcloud-case-study.module.css';

const migrationNotes = [
  { number: '01', title: 'Product, cloud and language are different contexts.', label: 'Regional routing', summary: 'A European interface can still need a test gateway.', text: 'The migration involved keeping European product behavior separate from the target cloud environment and the user’s language. The shared request layer resolves the intended service, while individual flows can override that default. A European test deployment must retain European UI behavior without sending its requests to production.' },
  { number: '02', title: 'Country selection changes business eligibility.', label: 'Country rules', summary: 'An allowed-country list and an excluded-country list cannot share the same filter.', text: 'The localized European product uses configured countries as an allowed set. The original platform’s European-country path excludes countries assigned to that rollout. These are different business rules, even when the country names are identical. Configuration failures, historical selections and string-versus-number IDs also affect the frontend behavior.' },
  { number: '03', title: 'Preserve the meaning of a measurement.', label: 'Numbers and time', summary: 'Formatting affects inputs, requests and interpretation.', text: 'German decimal and grouping separators need consistent parsing and display. Zero readings must remain distinct from missing values. Browser time-zone offsets, plant time zones and daylight-saving boundaries also represent different contexts; a date or numeric label alone does not settle how a measurement should be interpreted.' },
  { number: '04', title: 'Follow the task beyond the first API response.', label: 'Async reports', summary: 'Task creation, push updates and file delivery cross different services.', text: 'Report exports create a task over HTTP, follow updates through an MQTT connection and receive a separate download destination. A successful API call therefore does not prove that a report can be downloaded in the European environment. The implementation also needs to account for task ownership and cleanup of subscriptions, timers and registrations.' },
  { number: '05', title: 'A direct link carries its own regional context.', label: 'Email entry points', summary: 'An existing browser session must not choose another email’s destination.', text: 'Email entry points can derive their cloud context from the host or from URL parameters, depending on the workflow. They can also use explicit service addresses and a different login path. Migrating the main application gateway alone does not cover report, upgrade or unsubscribe links; parameter parsing and the downstream request have to agree.' },
];

export function SolarMigrationChapter({ id = "migration" }: { id?: string }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id={id} title={t('China-to-Europe migration')} description={t('I worked on regional behavior and service dependencies while preserving the original platform’s workflows.')}><CaseNotes label={t('China-to-Europe migration topics')} notes={migrationNotes.map(note => ({ label: t(note.label), title: t(note.title), summary: t(note.summary), body: <p>{t(note.text)}</p> }))} /></CaseChapter>;
}

export function SolarFeaturesChapter({ id = "features" }: { id?: string }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id={id} title={t('Plant and device settings')} description={t('My work also covered feature settings and business interfaces for specific plants and devices.')}><div className={styles.featureGrid}><article><span className={styles.kicker}>{t('Plant context')}</span><h3>{t('Plant-specific features')}</h3><p>{t('Plant-specific interfaces need to keep the selected plant, its data and its available features together as the user moves between views.')}</p></article><article><span className={styles.kicker}>{t('Device capabilities')}</span><h3>{t('Country, firmware and protocol rules')}</h3><p>{t('Parameter-setting logic considers country, grid type, firmware and protocol capabilities. Batch settings need to respect differences between the selected devices.')}</p></article><article><span className={styles.kicker}>{t('Availability and recovery')}</span><h3>{t('Unavailable features and recovery')}</h3><p>{t('I coordinated plant and device states with country rules: explaining disabled features, hiding unavailable functions and providing fallback actions for abnormal states.')}</p></article></div></CaseChapter>;
}

export function SolarCaseFacts() {
  const { t } = usePortfolioLanguage();
  return <div data-case-overview className={styles.overview} aria-label={t('Project focus')}><div><span className={styles.overviewNumber}>CN → EU</span><p>{t('Frontend migration')}<span>{t('Regional routing · Country rules · Localization')}</span></p></div><div><span className={styles.overviewNumber} aria-hidden="true"><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 3v12h16m-6-6 6 6-6 6" /></svg></span><p>{t('Plants & devices')}<span>{t('Feature settings · Capability-aware operations')}</span></p></div><div className={styles.stack}><span className={styles.kicker}>{t('Technologies')}</span><p>Vue 3 · TypeScript · Pinia<br /> ECharts · Axios · MQTT</p></div></div>;
}

export function SolarProductChapter({ project, id = "product" }: { project: Project; id?: string }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id={id} title={t('Plant monitoring and device operations')} description={t('Plants, devices, energy analysis and operational workflows within a shared, multi-region web application.')} layout="media"><IsolarCloudProductViews project={project} /></CaseChapter>;
}

'use client';

import { usePortfolioLanguage } from '@/components/portfolio-language';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';
import styles from './api-case-study.module.css';

const engineeringNotes = [
  {
    number: '01', title: 'Regional request routing', label: 'Regional context',
    detail: 'The platform separates build configuration from the selected business site. Site initialization determines the default gateway; individual requests can override it, including registration against another server. The interface needs to make the target site explicit and send each request to the intended gateway.',
  },
  {
    number: '02', title: 'Portal and debugger response contracts', label: 'Portal and debugger',
    detail: 'Ordinary portal requests can use the shared encryption and response-handling path. The debugger reuses that request layer with application-level credentials, a permission check and a raw-response mode. Its request-body encryption is disabled for that flow; the ordinary portal result wrapper is bypassed.',
  },
  {
    number: '03', title: 'HTTP and business errors', label: 'Response handling',
    detail: 'The API reports business outcomes through result_code and result_data. The default POST wrapper can resolve with an error value rather than reject the promise. Callers must inspect that outcome; debugging instead exposes the full response. Network failures and business failures require different UI states.',
  },
  {
    number: '04', title: 'Frontend permissions and backend authorization', label: 'Permissions',
    detail: 'The frontend matches user permission codes to route metadata and registers the permitted pages. Menus and management entry points follow that context. Backend services remain responsible for identity, authorization and resource scope; hiding an action does not secure its API.',
  },
];

export function ApiProductChapter({ id = "api-product" }: { id?: string }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id={id} title={t('Developer and operator tools')} description={t('The platform includes API integration tools and interfaces for reviewing and managing access.')}><div className="case-centered-content">
        <div className={styles.workspaces}>
          <article className={styles.workspace}>
            <span className={styles.workspaceIcon} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H6a2 2 0 0 0-2 2v4a3 3 0 0 1-2 3 3 3 0 0 1 2 3v4a2 2 0 0 0 2 2h2M16 3h2a2 2 0 0 1 2 2v4a3 3 0 0 0 2 3 3 3 0 0 0-2 3v4a2 2 0 0 1-2 2h-2" /></svg></span>
            <div><p className={styles.kicker}>{t('For developers')}</p><h3>{t('Documentation and API calls')}</h3><p>{t('Browse API documentation, create an application, obtain authorization, debug a request and inspect usage.')}</p></div>
          </article>
          <article className={`${styles.workspace} ${styles.operations}`}>
            <span className={styles.workspaceIcon} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5 6h14M5 12h14M5 18h14" /></svg></span>
            <div><p className={styles.kicker}>{t('For operators')}</p><h3>{t('Application and access management')}</h3><p>{t('Review applications and manage API versions, plans, call logs and help content within the same frontend.')}</p></div>
          </article>
        </div>
        <p className={styles.productNote}>{t('Applications connect API access with plans, allowlists, Webhook and MQTT settings. The frontend makes these relationships navigable.')}</p>
      </div></CaseChapter>;
}

export function ApiEngineeringChapter({ id = "api-engineering", expanded = false }: { id?: string; expanded?: boolean }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id={id} title={t('Request routing, responses and permissions')} description={t('These interfaces share a request layer, but differ in their regional context, response handling and access rules.')}>
        {expanded ? <div className="api-reader-engineering">{engineeringNotes.map(note => <article key={note.label}><h3>{t(note.title)}</h3><p>{t(note.detail)}</p></article>)}</div> : <CaseNotes label={t('API engineering topics')} notes={engineeringNotes.map(note => ({ label: t(note.label), title: t(note.title), body: <p>{t(note.detail)}</p> }))} />}
      </CaseChapter>;
}

export function ApiCaseFacts() {
  const { t } = usePortfolioLanguage();
  return <div data-case-overview className={styles.overview} aria-label={t('Platform at a glance')}>
        <div><span className={styles.overviewNumber}>05</span><p>{t('Configured sites')}<span>{t('China · International · Europe · Australia · India')}</span></p></div>
        <div><span className={styles.overviewNumber}>02</span><p>{t('Authorization paths')}<span>{t('User-level V1 · OAuth2 V2')}</span></p></div>
        <div className={styles.stack}><span className={styles.kicker}>{t('Technologies')}</span><p>React · TypeScript<br /> {t('API integration · Developer experience')}</p></div>
      </div>;
}

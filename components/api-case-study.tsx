import { caseIntroductions, caseDemos } from '@/lib/project-case-introductions';
import Link from 'next/link';
import { ProjectListLink } from '@/components/project-drawer';
import type { Project } from '@/lib/projects';
import { Header, Footer } from '@/components/site';
import { ApiPlatformDemo } from '@/components/api-platform-demo';
import { CaseChapter, CaseIntro } from '@/components/case-chapter';
import { ApiProductChapter, ApiEngineeringChapter, ApiCaseFacts } from '@/components/api-case-content';
import styles from './api-case-study.module.css';

export function ApiCaseStudy({ project, next }: { project: Project; next: Project }) {
  return <div id="top" className={`project-case ${styles.page}`}>
    <Header detail />
    <main id="main" className={styles.main}>
      <CaseIntro>
      <header className={styles.hero} data-case-hero>
        <div>
          <p className={styles.kicker}>Sungrow · Developer platform</p>
          <h1>Energy API platform.<br /><em>{caseIntroductions['renewable-energy-api'].title}</em></h1>
          <p className={styles.intro}>{caseIntroductions['renewable-energy-api'].description}</p>
          <div className={styles.heroActions}><a href="#api-playground" className={styles.tryLink}>Try API debugging <span aria-hidden="true">↓</span></a><a href="#api-engineering" className={styles.secondaryLink}>Engineering notes ↓</a></div>
        </div>
        <aside id="api-delivery" className={styles.ownership} aria-label="My role and delivery">
          <p className={styles.kicker}>My role</p>
          <h2>{caseIntroductions['renewable-energy-api'].role}</h2>
          <p>{caseIntroductions['renewable-energy-api'].contribution}</p>
          <span className={styles.role}>{project.organization}</span>
        </aside>
      </header>

      <ApiCaseFacts />

      </CaseIntro>
      <CaseChapter id="api-playground" kicker="Interactive demo" title={caseDemos['renewable-energy-api'].title} description={caseDemos['renewable-energy-api'].description} layout="demo"><ApiPlatformDemo /></CaseChapter>

      <ApiProductChapter />

      <ApiEngineeringChapter />

      <nav className={`case-next ${styles.next}`} aria-label="Case study navigation"><ProjectListLink>← All projects</ProjectListLink><Link href={`/projects/${next.slug}`}><span>Next project</span>{next.title}</Link></nav>
    </main>
    <Footer />
  </div>;
}

import { caseIntroductions } from '@/lib/project-case-introductions';
import Link from 'next/link';
import { ProjectListLink } from '@/components/project-drawer';
import type { Project } from '@/lib/projects';
import { Header, Footer } from '@/components/site';
import { CaseIntro } from '@/components/case-chapter';
import { SolarMigrationChapter, SolarFeaturesChapter, SolarCaseFacts, SolarProductChapter } from '@/components/isolarcloud-case-content';
import { DataAccessChapter } from '@/components/data-access-chapter';
import styles from './isolarcloud-case-study.module.css';

export function IsolarCloudCaseStudy({ project, next }: { project: Project; next: Project }) {
  return <div id="top" className={`project-case ${styles.page}`}>
    <Header detail />
    <main id="main" className={styles.main}>
      <CaseIntro>
      <header className={styles.hero} data-case-hero>
        <div><p className={styles.kicker}>NVT / Sungrow · Solar and energy storage</p><h1>iSolarCloud.<br /><em>{caseIntroductions['isolarcloud'].title}</em></h1><p className={styles.intro}>{caseIntroductions['isolarcloud'].description}</p><div className={styles.heroActions}><a href="#product" className={styles.tryLink}>Explore the platform <span aria-hidden="true">↓</span></a><a href="#migration" className={styles.secondaryLink}>Inside the migration ↓</a></div></div>
        <aside className={styles.ownership} aria-label="My frontend contribution"><p className={styles.kicker}>My role</p><h2>{caseIntroductions['isolarcloud'].role}</h2><p>{caseIntroductions['isolarcloud'].contribution}</p><span className={styles.role}>{project.organization}</span></aside>
      </header>
      <SolarCaseFacts />

      </CaseIntro>
      <SolarProductChapter project={project} />

      <SolarMigrationChapter />

      <SolarFeaturesChapter />

      <DataAccessChapter />

      <nav className={`case-next ${styles.next}`} aria-label="Case study navigation"><ProjectListLink>← All projects</ProjectListLink><Link href={`/projects/${next.slug}`}><span>Next project</span>{next.title}</Link></nav>
    </main><Footer />
  </div>;
}

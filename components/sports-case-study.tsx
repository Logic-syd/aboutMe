import { caseIntroductions, caseDemos } from '@/lib/project-case-introductions';
import Link from 'next/link';
import { ProjectListLink } from '@/components/project-drawer';
import type { Project } from '@/lib/projects';
import { Header, Footer } from '@/components/site';
import { SportsAssessmentDemo } from '@/components/sports-assessment-demo';
import { CaseIntro, CaseChapter } from '@/components/case-chapter';
import { SportsPipelineChapter, SportsScalingChapter, SportsMigrationChapter, SportsRelatedProject } from '@/components/sports-case-content';
import styles from './sports-case-study.module.css';

export function SportsCaseStudy({ next }: { project: Project; next: Project }) {
  return <div id="top" className={`project-case ${styles.page}`}><Header detail /><main id="main" className={styles.main}>
    <CaseIntro>
      <header className={styles.hero} data-case-hero><div><p className={styles.kicker}>Danzhu · AI sports assessment</p><h1>AI sports assessment.<br /><em>{caseIntroductions['sports-education'].title}</em></h1><p className={styles.intro}>{caseIntroductions['sports-education'].description}</p></div>
        <div className={styles.context}><span className={styles.contextLabel}><i /> In regional use</span><h2>China’s high-school entrance PE exams.</h2><p>{caseIntroductions['sports-education'].contribution}</p><a href="#sports-demo" className={styles.tryLink}>Explore the interactive demo <span aria-hidden="true">↓</span></a></div>
      </header>
      <div className={styles.facts} data-case-overview><div><span>My role</span><p>Frontend development<br />jQuery → React migration</p></div><div><span>Technologies</span><p>Canvas · Video streams · WebSocket<br />Multi-person results · Audio-visual synchronization</p></div><div><span>In this case</span><nav aria-label="On this case study"><a href="#sports-demo">Play the demo ↘</a><a href="#sports-pipeline">Follow the data ↘</a><a href="#sports-scaling">From 2 to 8 cameras ↘</a><a href="#sports-migration">Explore the migration ↘</a></nav></div></div>
    </CaseIntro>
    <CaseChapter id="sports-demo" kicker="Interactive demo" title={caseDemos['sports-education'].title} description={caseDemos['sports-education'].description} layout="demo"><SportsAssessmentDemo /></CaseChapter>
    <SportsPipelineChapter />
    <SportsScalingChapter />
    <SportsMigrationChapter />
    <SportsRelatedProject />
    <nav className={styles.next} aria-label="Case study navigation"><ProjectListLink>← All projects</ProjectListLink><Link href={`/projects/${next.slug}`}><span>Next project</span>{next.title}</Link></nav>
  </main><Footer /></div>;
}

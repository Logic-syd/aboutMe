'use client';

import { useState } from 'react';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import type { Project } from '@/lib/projects';
import styles from './operations-case-content.module.css';

const contexts = [
  { id: 'service', label: 'Service-counter staff', title: 'The request and its progress', text: 'At the service counter, the interface needs to make the current request and its progress clear, while keeping the next handoff understandable.', focus: [0, 3] },
  { id: 'field', label: 'Field workers', title: 'The task in front of you', text: 'Field workers need the relevant task context and a clear way to communicate progress and feedback. Their view of the work is different from the service desk’s.', focus: [1, 2] },
  { id: 'shared', label: 'Across teams', title: 'The connections between roles', text: 'I worked on the workflow as well as its components. That meant discussing how work moves between people, what each role needs to see and how the interfaces fit together.', focus: [0, 1, 2, 3] },
];
const stages = ['Request', 'Coordination', 'Field work', 'Feedback'];

function People({ field = false }: { field?: boolean }) {
  return <svg viewBox="0 0 64 54" fill="none" aria-hidden="true"><circle cx="32" cy="15" r="8" /><path d="M17 49V36c0-8 30-8 30 0v13M25 49V38m14 11V38" />{field ? <path d="M20 14h24M23 13a9 9 0 0 1 18 0M30 4v8m4-8v8" /> : <path d="M27 29l5 8 5-8M6 48h52" />}</svg>;
}

export function OperationsCaseChapters({ project, prefix }: { project: Project; prefix: string }) {
  const { t } = usePortfolioLanguage();
  const [context, setContext] = useState(0);
  const current = contexts[context];
  return <>
    <CaseChapter id={`${prefix}problem`} title={t(project.caseHeadings!.problem)} className={styles.chapter}>
      <div className={styles.contextLayout}>
        <div className={styles.copy}><p>{t(project.problem)}</p><div className={styles.personalScope}><h3>{t('My part in the coordination')}</h3><p>{t(project.responsibilities[2])}</p></div></div>
        <figure className={styles.collaboration}>
          <div className={styles.teamMap}>
            <svg className={styles.connections} viewBox="0 0 500 180" preserveAspectRatio="none" aria-hidden="true"><path d="M70 35Q250 25 250 90M430 35Q250 25 250 90M70 145Q250 155 250 90M430 145Q250 155 250 90" /></svg>
            {['Requirements', 'Component design', 'Module integration', 'Workflow alignment'].map(label => <div className={styles.team} key={label}><div>{[0, 1, 2, 3].map(person => <People key={person} />)}</div><span>{t(label)}</span></div>)}
            <strong className={styles.sharedHub}>{t('Shared system')}</strong>
          </div>
          <div className={styles.workplaces}><div><People /><span>{t('Service-counter staff')}</span></div><div><People field /><span>{t('Field workers')}</span></div></div>
          <figcaption>{t('Illustrative collaboration map')}</figcaption>
        </figure>
      </div>
    </CaseChapter>

    <CaseChapter id={`${prefix}contribution`} title={t('Composite components with a business purpose')} className={styles.chapter}>
      <div className={styles.componentLayout}>
        <figure className={styles.composition}>
          <div className={styles.componentFrame}><span className={styles.frameLabel}>{t('Composite business component')}</span><div className={styles.parts}>{['Information', 'Inputs', 'State', 'Actions'].map((part, index) => <div key={part}><span className={styles.partShape} data-shape={index} aria-hidden="true"><i /><i /><i /></span><span>{t(part)}</span></div>)}</div></div>
          <div className={styles.reuseArrow} aria-hidden="true">↓</div>
          <div className={styles.screens} aria-hidden="true">{[0, 1, 2].map(screen => <div key={screen}><i /><span /><span /></div>)}</div>
          <figcaption>{t('Illustrative composition · Reused across business screens')}</figcaption>
        </figure>
        <div className={styles.copy}><p>{t(project.responsibilities[0])}</p><div className={styles.personalScope}><h3>{t('From interface elements to business interactions')}</h3><p>{t('My work included combining interface elements into reusable business components, then designing how those components participate in a workflow.')}</p></div><p>{t('In a large project, this work also needs agreement across teams: what a component does, how a screen uses it and where one step hands over to the next.')}</p></div>
      </div>
    </CaseChapter>

    <CaseChapter id={`${prefix}workflow`} title={t('Different roles, one connected workflow')} description={t('Choose a working context to explore the connections.')} className={styles.chapter}>
      <p className={styles.workflowLead}>{t(project.responsibilities[1])}</p>
      <div className={styles.contextPicker} role="group" aria-label={t('Working context')}>{contexts.map((item, index) => <button key={item.id} type="button" aria-pressed={index === context} aria-controls={`${prefix}working-context`} onClick={() => setContext(index)}>{t(item.label)}</button>)}</div>
      <div className={styles.workflowLayout}>
        <figure className={styles.workflowFigure}>
          <div className={styles.cycle}>
            <svg className={styles.cycleArrows} viewBox="0 0 360 280" preserveAspectRatio="none" aria-hidden="true"><path d="M205 40Q297 40 310 105m-18-8 18 8 6-20M310 168Q300 239 217 239m8-15-8 15 19 6M151 240Q57 240 50 177m-8 18 8-18 17 10M50 110Q60 40 145 40m-8 15 8-15-19-6" /></svg>
            <ol>{stages.map((stage, index) => <li data-stage={index} data-highlight={current.focus.includes(index)} key={stage}>{t(stage)}</li>)}</ol>
            <span className={styles.cycleCenter}>{t('Work-order loop')}</span>
          </div>
          <figcaption>{t('Simplified workflow illustration')}</figcaption>
        </figure>
        <div className={styles.rolePanels} id={`${prefix}working-context`} aria-live="polite">{contexts.map((item, index) => <article key={item.id} className={styles.roleCopy} aria-hidden={index !== context} inert={index !== context}><People field={index === 1} /><p className={styles.roleLabel}>{t(item.label)}</p><h3>{t(item.title)}</h3><p>{t(item.text)}</p></article>)}</div>
      </div>
    </CaseChapter>

    <CaseChapter id={`${prefix}approach`} title={t(project.caseHeadings!.approach)} className={styles.chapter}>
      <div className={styles.integrationScope}><p>{t(project.responsibilities[3])}</p><p>{t(project.responsibilities[4])}</p></div>
      <CaseNotes label={t('Technical decisions')} notes={project.decisions.map(decision => ({ label: t(decision.title), title: t(decision.title), body: <p>{t(decision.text)}</p> }))} />
    </CaseChapter>
  </>;
}

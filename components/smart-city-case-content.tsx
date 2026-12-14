'use client';

import { useState } from 'react';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import type { Project } from '@/lib/projects';
import styles from './smart-city-case-content.module.css';

const views = [
  { id: 'all', label: 'Whole display', title: 'One screen, shared context' },
  { id: 'charts', label: 'ECharts charts', title: 'Patterns and comparisons' },
  { id: 'map', label: 'Maps & routes', title: 'Location and movement' },
] as const;
const chartContext = 'Charts make changes and comparisons easier to read. On a shared display, clear labels, visual hierarchy and consistent colour help people follow the same information.';
const mapContext = 'The map gives information a location; route tracking adds the path of movement. Together, they connect the dashboard’s data to the places and journeys it describes.';
const regionalContext = 'The locations shared a dashboard foundation but needed different customizations. The frontend also had to fit existing host systems and the browser versions actually used on site.';

function ChartSketch({ bars = false }: { bars?: boolean }) {
  return <svg viewBox="0 0 180 170" fill="none" aria-hidden="true" className={styles.chart}>
    <path d="M16 30H170M16 72H170M16 114H170M16 156H170" className={styles.chartGrid} />
    {bars ? <>
      <path d="M28 144V84M64 144V56M100 144V98M136 144V35" stroke="#b4a1f2" strokeWidth="19" />
      <path d="M40 144V109M76 144V84M112 144V119M148 144V63" stroke="#79c9c1" strokeWidth="8" />
    </> : <>
      <path d="M16 128L44 110 69 118 96 65 124 77 149 41 170 27V156H16Z" fill="#83d7d0" opacity=".1" />
      <path d="M16 128L44 110 69 118 96 65 124 77 149 41 170 27" stroke="#8edbd2" strokeWidth="3" strokeLinejoin="round" />
      <path d="M16 144L44 132 69 136 96 111 124 114 149 89 170 97" stroke="#bba9ed" strokeWidth="2.5" strokeDasharray="5 5" />
      {[['44','110'],['96','65'],['149','41']].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="4" fill="#bcf2e7" />)}
    </>}
  </svg>;
}

function MapSketch() {
  return <svg viewBox="0 0 390 260" fill="none" aria-hidden="true" className={styles.map}>
    <path d="M52 22L144 13 183 32 235 19 331 56 370 122 345 218 250 244 174 230 75 250 24 174 40 95Z" fill="#36476c" stroke="#7387b0" />
    <path d="M45 75L346 165M29 151L340 87M85 35L275 232M172 24L107 237M261 35L216 237M68 217L325 60M50 114L344 192" stroke="#a0b6d2" opacity=".24" />
    <path d="M9 200Q90 134 158 166T282 120T386 70" stroke="#62b6c4" strokeWidth="13" opacity=".4" />
    <path d="M70 183L108 155 160 161 188 130 233 141 279 102 325 112" stroke="#f3d09d" strokeWidth="3.5" strokeLinejoin="round" />
    {[[70,183],[160,161],[233,141],[325,112]].map(([cx,cy], index) => <g key={cx}><circle cx={cx} cy={cy} r={index === 3 ? 15 : 10} fill="#f3d09d" opacity=".1" /><circle cx={cx} cy={cy} r="4.5" fill="#ffe6bb" stroke="#36476c" strokeWidth="2" /></g>)}
    <path d="M325 84l-5 8h10z" fill="#a8d7dc" />
  </svg>;
}

export function SmartCityCaseChapters({ project, prefix }: { project: Project; prefix: string }) {
  const { t } = usePortfolioLanguage();
  const [selected, setSelected] = useState<(typeof views)[number]['id']>('all');
  const bodies = [project.problem, chartContext, mapContext];

  return <>
    <CaseChapter id={`${prefix}problem`} title={t(project.caseHeadings!.problem)} className={styles.chapter}>
      <div className={styles.explorer} data-case-demo="smart-city">
        <div className={styles.viewPicker} role="group" aria-label={t('Explore the large screen')}>
          {views.map(view => <button key={view.id} type="button" aria-pressed={selected === view.id} aria-controls={`${prefix}display-explanation`} onClick={() => setSelected(view.id)}>{t(view.label)}</button>)}
        </div>
        <div className={styles.explorerBody}>
          <figure className={styles.displayFigure} data-city-view={selected}>
            <div className={styles.display}>
              <div className={styles.displayHeader}><span className={styles.displayMark} aria-hidden="true">◈</span><strong>{t('City operations overview')}</strong><span className={styles.displayRule} /></div>
              <div className={styles.displayGrid}>
                <div className={styles.chartPanel} data-city-layer="charts"><span>ECharts</span><h3>{t('Trends')}</h3><ChartSketch /></div>
                <div className={styles.mapPanel} data-city-layer="map"><span>{t('Map APIs')}</span><h3>{t('Locations & routes')}</h3><MapSketch /><div className={styles.mapKey}><i /><span>{t('Route tracking')}</span></div></div>
                <div className={styles.chartPanel} data-city-layer="charts"><span>ECharts</span><h3>{t('Comparisons')}</h3><ChartSketch bars /></div>
              </div>
            </div>
            <div className={styles.displayStand} aria-hidden="true" />
            <figcaption>{t('Illustrative dashboard · Sample data and schematic geography')}</figcaption>
          </figure>
          <div className={styles.viewPanels} id={`${prefix}display-explanation`} aria-live="polite">
            {views.map((view, index) => <article key={view.id} className={styles.viewCopy} aria-hidden={selected !== view.id} inert={selected !== view.id}><h3>{t(view.title)}</h3><p>{t(bodies[index])}</p><p className={styles.readingNote}>{t(index === 0 ? 'The large screen is a shared point of reference for people working together.' : index === 1 ? 'Read the pattern, then use the map to understand its location.' : 'Read the location and route alongside the chart context.')}</p></article>)}
          </div>
        </div>
      </div>
    </CaseChapter>

    <CaseChapter id={`${prefix}contribution`} title={t('From the first dashboard to regional versions')} className={styles.chapter}>
      <div className={styles.contributionLayout}>
        <div className={styles.scope}>
          <p className={styles.ownership}>{t(project.responsibilities[0])}</p>
          <div className={styles.capability}><h3>{t('ECharts visualisation')}</h3><p>{t(project.responsibilities[1])}</p></div>
          <div className={styles.capability}><h3>{t('Map APIs & route tracking')}</h3><p>{t(project.responsibilities[2])}</p></div>
        </div>
        <div className={styles.regional}>
          <figure className={styles.regionalFigure}>
            <div className={styles.foundation}>{t('Shared dashboard foundation')}<span>ECharts · {t('Maps & routes')}</span></div>
            <div className={styles.regionLinks} aria-hidden="true"><i /><i /><i /></div>
            <ul>{['Wuxi', 'Hainan', 'Taiyuan'].map(city => <li key={city}>{t(city)}</li>)}</ul>
            <figcaption>{t('One foundation, regional requirements')}</figcaption>
          </figure>
          <p>{t(regionalContext)}</p>
        </div>
      </div>
    </CaseChapter>

    <CaseChapter id={`${prefix}approach`} title={t(project.caseHeadings!.approach)} className={styles.chapter}>
      <p className={styles.integrationLead}>{t(project.responsibilities[3])}</p>
      <CaseNotes label={t('Technical decisions')} notes={project.decisions.map(decision => ({
        label: t(decision.title),
        title: t(decision.title),
        body: t(decision.text).split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>),
      }))} />
    </CaseChapter>
  </>;
}

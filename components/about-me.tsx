'use client';

import { PhotoViewer } from '@/components/photo-viewer';
import { CareerMap } from '@/components/career-map';
import { LifePhotos } from '@/components/life-photos';
import { coursework, education, kilimanjaroPhotos, personalPhotos } from '@/lib/about';
import { languages } from '@/lib/profile';
import { usePortfolioLanguage } from '@/components/portfolio-language';

export function AboutMe() {
  const { t } = usePortfolioLanguage();
  return <section id="about" className="about-section life-chapter" aria-labelledby="about-title"><div className="shell">
    <div className="life-introduction">
      <div className="life-introduction-copy"><h2 id="about-title">{t('About me')}</h2>
        <p className="life-lead">{t('From graduation at Jilin University to working in Munich.')}</p>
        <p>{t('Coffee, films, theatre, exhibitions and food from around the world — my favourite ways to get to know a city.')}</p>
        <div className="life-education"><h3>{t('Education')}</h3><p>{t(education.school)} — {t(education.college)}</p><p>{t(education.degree)}</p>
          <details><summary>{t('Education details')}</summary><p>{t(education.context)}</p><p>{t('Core coursework:')} {coursework.map(t).join(', ')}</p><p>{t('Before university: Hefei No. 1 High School, Anhui, China.')}</p></details>
        </div>
        <div id="languages" className="life-languages"><h3>{t('Languages')}</h3><dl>{languages.map(language => <div key={language.code}><dt>{t(language.name)}</dt><dd>{t(language.level)}</dd></div>)}</dl></div>
      </div>
      <div className="life-graduation"><PhotoViewer photo={personalPhotos[0]} className="life-graduation-main" sizes="(max-width: 800px) calc((100vw - 66px) / 2), 260px" /><PhotoViewer photo={personalPhotos[1]} className="life-graduation-friends" sizes="(max-width: 800px) calc((100vw - 66px) / 2), 260px" /></div>
    </div>
    <section id="experience" className="life-cities" aria-labelledby="life-cities-title"><div className="life-subheading"><h3 id="life-cities-title">{t('Cities I’ve called home')}</h3></div><CareerMap /></section>
    <LifePhotos />
    <section className="about-outside-work life-tanzania" aria-labelledby="kilimanjaro-title">
      <div className="outside-work-story"><p className="eyebrow">{t('Outside work in Tanzania')}</p><h3 id="kilimanjaro-title">{t('Kilimanjaro, and the days after.')}</h3>
        <p>{t('I reached the summit of Mount Kilimanjaro. After the descent, I visited a school and donated some notebooks, ballpoint pens and sanitary pads.')}</p>
        <p>{t('I want to do work that is useful to people, and contribute to a better world in the ways I can.')}</p>
      </div>
      <div className="outside-work-photos">{kilimanjaroPhotos.map(photo => <PhotoViewer key={photo.src} photo={photo} className="outside-work-photo" sizes="(max-width: 800px) calc((100vw - 64px) / 2), (max-width: 1440px) 23vw, 320px" />)}</div>
    </section>
  </div></section>;
}

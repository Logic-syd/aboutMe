'use client';

import { PhotoViewer } from '@/components/photo-viewer';
import { CareerMap } from '@/components/career-map';
import { LifePhotos } from '@/components/life-photos';
import { coursework, education, kilimanjaroPhotos, personalPhotos, profilePhoto } from '@/lib/about';
import { languages } from '@/lib/profile';
import { usePortfolioLanguage } from '@/components/portfolio-language';

export function AboutMe() {
  const { t } = usePortfolioLanguage();
  return <section id="about" className="about-section life-chapter" aria-labelledby="about-title"><div className="shell">
    <div className="life-introduction">
      <div className="life-introduction-copy"><h2 id="about-title">{t('About me')}</h2>
        <p className="life-lead">{t('Germany drew me with its engineering and working culture.')}</p>
        <p>{t('After two years, life here is better than I imagined. I’m building my life and career here for the long term.')}</p>
        <p>{t('Wordweave started with my own language learning. I’m building its web app and browser extension alongside my frontend work on energy platforms.')}</p>
      </div>
      <div className="life-graduation">
        <PhotoViewer photo={personalPhotos[0]} className="life-graduation-main" sizes="(max-width: 800px) min(42vw, 234px), 260px" />
        <PhotoViewer photo={personalPhotos[1]} className="life-graduation-friends" sizes="(max-width: 800px) min(33vw, 182px), 200px" />
        <PhotoViewer photo={profilePhoto} className="life-graduation-office" sizes="(max-width: 800px) min(42vw, 234px), 260px" />
      </div>
      <div className="life-background">
        <div className="life-education"><h3>{t('Education')}</h3><p>{t(education.school)} — {t(education.college)}</p><p>{t(education.degree)}</p>
          <details><summary>{t('Education details')}</summary><p>{t(education.context)}</p><p>{t('Core coursework:')} {coursework.map(t).join(', ')}</p><p>{t('Before university: Hefei No. 1 High School, Anhui, China.')}</p></details>
        </div>
        <div id="languages" className="life-languages"><h3>{t('Languages')}</h3><dl>{languages.map(language => <div key={language.code}><dt>{t(language.name)}</dt><dd>{t(language.level)}</dd></div>)}</dl></div>
      </div>
    </div>
    <LifePhotos />
    <section id="tanzania" className="about-outside-work life-tanzania" aria-labelledby="kilimanjaro-title">
      <div className="outside-work-story">
        <h3 id="kilimanjaro-title">{t('Kilimanjaro')}</h3>
        <p>{t('On Kilimanjaro, I saw how hard the porters and guides work for so little pay. One guide told me AI gave more accurate answers in English than in their own language. I still think about who that leaves out.')}</p>
        <p>{t('After the climb, I visited a school in Tanzania. I’d heard how expensive sanitary pads were locally, so I brought some to donate along with school supplies.')}</p>
      </div>
      <div className="outside-work-photos">{kilimanjaroPhotos.map(photo => <PhotoViewer key={photo.src} photo={photo} sequence={kilimanjaroPhotos} className="outside-work-photo" sizes="(max-width: 800px) calc((100vw - 62px) / 2), (max-width: 1440px) 18vw, 260px" />)}</div>
    </section>
    <section id="experience" className="life-cities" aria-labelledby="life-cities-title"><div className="life-subheading"><h3 id="life-cities-title">{t('Cities I’ve called home')}</h3></div><CareerMap /></section>
  </div></section>;
}

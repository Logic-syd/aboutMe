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
        <p className="life-lead">{t('I love writing code—and understanding how to make it better.')}</p>
        <p>{t('I like digging into how things work, questioning technical choices and refining the details. My own projects give me room to experiment with 3D and AI, and turn what I learn into tools I use.')}</p>
        <p>{t('Germany drew me with its engineering and working culture. After two years, life here is better than I imagined. I’m building my life and career here for the long term.')}</p>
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
      <div className="outside-work-story"><p className="eyebrow">{t('Outside work in Tanzania')}</p><h3 id="kilimanjaro-title">{t('Kilimanjaro, and the days after.')}</h3>
        <p>{t('The climb to Kilimanjaro’s summit was exhausting. It left me with deep respect for the porters and guides who take on such demanding work for so little in return. I came home wanting to find ways to support them.')}</p>
        <p>{t('A local guide told me it was difficult to get accurate answers from AI in their native language; asking in English gave more precise results. That conversation stayed with me. I still wonder whether the AI era could leave Africa further behind if access to useful tools depends on English.')}</p>
        <p>{t('Before travelling, I learned that sanitary pads were expensive locally and that many girls were leaving school. I brought sanitary pads and school supplies to donate, hoping to support their education and future.')}</p>
        <p>{t('I’d like to take part in more charitable and community work. If you have ideas, I’d love to connect and explore what we can do together for a kinder world, where people can thrive alongside one another.')}</p>
      </div>
      <div className="outside-work-photos">{kilimanjaroPhotos.map(photo => <PhotoViewer key={photo.src} photo={photo} className="outside-work-photo" sizes="(max-width: 800px) calc((100vw - 62px) / 2), (max-width: 1440px) 18vw, 260px" />)}</div>
    </section>
    <section id="experience" className="life-cities" aria-labelledby="life-cities-title"><div className="life-subheading"><h3 id="life-cities-title">{t('Cities I’ve called home')}</h3></div><CareerMap /></section>
  </div></section>;
}

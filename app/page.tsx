import Link from 'next/link';
import Image from 'next/image';
import { Allura, Instrument_Sans } from 'next/font/google';
import './reference-home.css';
import { displayImage } from '@/lib/image-assets';
import { displaySerif } from '@/lib/display-font';
import { UniverseArrow } from '@/components/universe-arrow';
import { HomeProjectTown } from '@/components/home-project-town';
import { ProjectLinks } from '@/components/project-links';
import { projects } from '@/lib/projects';
import { additionalTechnologyGroups, featuredTechnologyGroups, languages, profileDescription, siteUrl, technologyGroups } from '@/lib/profile';
import { CareerExperience } from '@/components/career-experience';
import { AboutMe } from '@/components/about-me';
import { Contact, Footer, Header } from '@/components/site';
import { PortfolioLanguageProvider, Text } from '@/components/portfolio-language';
import { PortraitCover } from '@/components/portrait-cover';
import { GalleryViewer } from '@/components/photo-viewer';
import { weaver } from '@/lib/about';
import { SpinningJennyNote } from '@/components/spinning-jenny-note';

const editorialSans = Instrument_Sans({ subsets: ['latin'], variable: '--editorial-sans', display: 'swap' });
const handwritten = Allura({ weight: '400', subsets: ['latin'], variable: '--handwritten', display: 'swap' });

function TechnologyRows({ groups }: { groups: typeof technologyGroups }) {
  return groups.map(group => <div className="skills-group" key={group.label}>
    <h4><Text>{group.label}</Text></h4>
    <ul>{group.skills.map(skill => <li key={skill}><Text>{skill}</Text></li>)}</ul>
    {group.example && <a className="skills-example" href={group.example.href} target="_blank" rel="noopener noreferrer">
      <Text>{group.example.label}</Text><UniverseArrow />
    </a>}
  </div>);
}

const profileSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: siteUrl,
  name: 'Yidan Shao — Senior Frontend Engineer',
  mainEntity: {
    '@type': 'Person',
    '@id': `${siteUrl}/#yidan-shao`,
    name: 'Yidan Shao',
    url: siteUrl,
    jobTitle: 'Senior Frontend Engineer',
    description: profileDescription,
    homeLocation: { '@type': 'City', name: 'Munich, Germany' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Jilin University' },
    sameAs: ['https://linkedin.com/in/yidanshao/', 'https://github.com/Logic-syd'],
    knowsLanguage: languages.map(language => ({ '@type': 'Language', name: language.name, alternateName: language.code })),
    knowsAbout: [...technologyGroups.flatMap(group => group.skills), 'Energy platforms', 'Insurance payments', 'Premium collections', 'Claim payouts', 'Payment reconciliation', 'Education platforms', 'Full-stack development', 'AI applications'],
  },
};

export default function Home() {
  return <PortfolioLanguageProvider><div id="top" className={`pixel-portfolio reference-home ${displaySerif.variable} ${editorialSans.variable} ${handwritten.variable}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema).replace(/</g, '\\u003c') }} />
    <Header sidebar />
    <main id="main">
      <PortraitCover />
      <section id="work" className="shell work-section unified-work" aria-labelledby="work-title">
        <div className="world-heading">
          <h2 id="work-title"><Text>Projects</Text></h2>
          <Link className="town-projects-link" href="/projects"><Text>{`All ${projects.length} projects`}</Text><UniverseArrow /></Link>
        </div>
        <div id="project-explorer">
        <HomeProjectTown>
        {[
          { kind: 'commercial', title: 'Work projects', id: 'work-notebooks' },
          { kind: 'independent', title: 'Personal projects', id: 'personal-notebooks' },
        ].map(group => <section id={group.id} className={`project-card-group project-group-${group.kind}`} aria-labelledby={`${group.id}-title`} key={group.kind}>
        <div className="project-group-heading"><h3 id={`${group.id}-title`}>{group.title}</h3><span>{projects.filter(project => project.kind === group.kind).length} projects</span></div>
        <div className="project-grid">{projects.filter(project => project.kind === group.kind).map(project => <article className="small-project town-project-card" key={project.slug}>
          {project.screenshots?.[0] && <Link className="town-card-preview" href={`/projects#${project.slug}`} aria-label={`View ${project.title} case study`}><Image src={displayImage(project.screenshots[0].src)} alt={project.screenshots[0].alt} width={project.screenshots[0].width} height={project.screenshots[0].height} sizes="auto, (max-width: 650px) 85vw, 350px" /></Link>}
          <p className="eyebrow">{project.organization}</p><h3><Link href={`/projects#${project.slug}`}>{project.title}</Link></h3><p>{project.description}</p>
          {project.status && <span className="small-status">{project.status}</span>}<ul className="tags" aria-label="Technologies">{project.tags.slice(0, 3).map(tag => <li key={tag}>{tag}</li>)}</ul>
          <Link className="text-link" href={`/projects#${project.slug}`}>Read case study</Link><ProjectLinks project={project} />
        </article>)}</div></section>)}
        </HomeProjectTown>
        </div>
        <section id="career-history" className="experience-section professional-work-section work-history" aria-labelledby="career-history-title">
          <div className="work-subheading"><h3 id="career-history-title"><Text>Experience</Text></h3></div>
          <CareerExperience />
        </section>
        <section id="skills" className="skills-section work-skills" aria-labelledby="skills-title">
          <h3 id="skills-title"><Text>Technologies</Text></h3>
          <div className="skills-overview">
            <TechnologyRows groups={featuredTechnologyGroups} />
          </div>
          <details className="skills-more">
            <summary>
              <span className="skills-expand"><Text>View full tech stack</Text></span>
              <span className="skills-collapse"><Text>Show less</Text></span>
              <span aria-hidden="true">↓</span>
            </summary>
            <div className="skills-extra">
              <TechnologyRows groups={additionalTechnologyGroups} />
            </div>
          </details>
          <div className="skills-plate">
            <figure>
              <GalleryViewer photo={weaver} className="skills-painting">
                <Image src={weaver.src} alt="" width={weaver.width} height={weaver.height}
                  sizes="(max-width: 430px) 86vw, (max-width: 800px) 370px, (max-width: 1180px) 28vw, (max-width: 1440px) 32vw, 455px" />
              </GalleryViewer>
              <figcaption><cite><Text>{weaver.caption}</Text></cite><Text>{weaver.detail}</Text></figcaption>
            </figure>
            <SpinningJennyNote buildYear={new Date().getUTCFullYear()} />
          </div>
        </section>
      </section>
      <AboutMe />
      <Contact />
    </main>
    <Footer pixel />
  </div></PortfolioLanguageProvider>;
}

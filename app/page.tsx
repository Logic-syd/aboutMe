import Link from 'next/link';
import Image from 'next/image';
import { Mrs_Saint_Delafield, Instrument_Sans, Instrument_Serif } from 'next/font/google';
import './reference-home.css';
import { displayImage } from '@/lib/image-assets';
import { HomeProjectTown } from '@/components/home-project-town';
import { ProjectLinks } from '@/components/project-links';
import { projects } from '@/lib/projects';
import { languages, profileDescription, siteUrl, technologyGroups } from '@/lib/profile';
import { CareerExperience } from '@/components/career-experience';
import { AboutMe } from '@/components/about-me';
import { Contact, Footer, Header } from '@/components/site';
import { PortfolioLanguageProvider, Text } from '@/components/portfolio-language';
import { PortraitCover } from '@/components/portrait-cover';

const editorialSerif = Instrument_Serif({ weight: '400', subsets: ['latin'], variable: '--editorial-serif', display: 'swap' });
const editorialSans = Instrument_Sans({ subsets: ['latin'], variable: '--editorial-sans', display: 'swap' });
const handwritten = Mrs_Saint_Delafield({ weight: '400', subsets: ['latin'], variable: '--handwritten', display: 'swap' });

const featuredProjects = [
  {
    slug: 'renewable-energy-api', context: 'Energy API platform · NVT / Sungrow',
    title: 'Developer platform for energy APIs',
    reason: 'I lead the React frontend and European delivery, including API access, application management and online debugging.',
  },
  {
    slug: 'ronghe-pay', context: 'Ronghe Pay · Fingard',
    title: 'Insurance payments across banks',
    reason: 'I replaced the PHP-based frontend with Vue 2, then added bank integrations with different response formats and checks for duplicate submissions.',
  },
  {
    slug: 'sports-education', context: 'AI sports assessment · Danzhu',
    title: 'Live feedback for school PE assessment',
    reason: 'I migrated the frontend from jQuery to React and connected camera streams and WebSocket scores to each student’s result.',
  },
  {
    slug: 'wordweave', context: 'Wordweave · Personal project',
    title: 'Language learning with AI',
    reason: 'I’m building a tool I use in my own language learning, combining contextual vocabulary with AI-assisted reading, listening and speaking practice.',
  },
];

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
    knowsAbout: [...technologyGroups.flatMap(group => group.skills), 'Energy platforms', 'Insurance payments', 'Premium collections', 'Claim payouts', 'Payment reconciliation', 'Education platforms', 'Full-stack development', 'AI applications', 'LLM API integration'],
  },
};

export default function Home() {
  return <PortfolioLanguageProvider><div id="top" className={`pixel-portfolio reference-home ${editorialSerif.variable} ${editorialSans.variable} ${handwritten.variable}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema).replace(/</g, '\\u003c') }} />
    <Header sidebar />
    <main id="main">
      <PortraitCover />
      <section id="work" className="shell work-section unified-work" aria-labelledby="work-title">
        <div className="world-heading"><div><p className="world-section-label"><Text>What I make</Text></p><h2 id="work-title"><Text>Projects</Text></h2></div><p><Text>I have over seven years of frontend experience, including large-scale, high-traffic systems. My personal projects now focus on full-stack development and AI applications.</Text></p></div>
        <div id="project-explorer">
        <HomeProjectTown featured={featuredProjects}>
        {[
          { kind: 'commercial', title: 'Work projects', id: 'work-notebooks' },
          { kind: 'independent', title: 'Personal projects', id: 'personal-notebooks' },
        ].map(group => <section id={group.id} className={`project-card-group project-group-${group.kind}`} aria-labelledby={`${group.id}-title`} key={group.kind}>
        <div className="project-group-heading"><h3 id={`${group.id}-title`}>{group.title}</h3><span>{projects.filter(project => project.kind === group.kind).length} projects</span></div>
        <div className="project-grid">{projects.filter(project => project.kind === group.kind).map(project => <article className="small-project town-project-card" key={project.slug}>
          {project.screenshots?.[0] && <Link className="town-card-preview" href={`/projects/${project.slug}`} aria-label={`View ${project.title} case study`}><Image src={displayImage(project.screenshots[0].src)} alt={project.screenshots[0].alt} width={project.screenshots[0].width} height={project.screenshots[0].height} sizes="auto, (max-width: 650px) 85vw, 350px" /></Link>}
          <p className="eyebrow">{project.organization}</p><h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3><p>{project.description}</p>
          {project.status && <span className="small-status">{project.status}</span>}<ul className="tags" aria-label="Technologies">{project.tags.slice(0, 3).map(tag => <li key={tag}>{tag}</li>)}</ul>
          <Link className="text-link" href={`/projects/${project.slug}`}>Read case study</Link><ProjectLinks project={project} />
        </article>)}</div></section>)}
        </HomeProjectTown>
        </div>
        <div className="work-section-links"><a href="#career-history"><Text>Work experience</Text></a><a href="#skills"><Text>Technologies</Text></a></div>
        <section id="career-history" className="experience-section professional-work-section work-history" aria-labelledby="career-history-title">
          <div className="work-subheading"><h3 id="career-history-title"><Text>Experience</Text></h3><p><Text>The teams and products behind the projects.</Text></p></div>
          <CareerExperience />
        </section>
        <section id="skills" className="skills-section work-skills" aria-labelledby="skills-title">
          <h3 id="skills-title"><Text>Technologies</Text></h3>
          <div className="skills-overview">{technologyGroups.map(group => <div className="skills-group" key={group.label}><h4>{<Text>{group.label}</Text>}</h4><ul>{group.skills.map(skill => <li key={skill}>{skill}</li>)}</ul></div>)}</div>
        </section>
      </section>
      <AboutMe />
      <Contact />
    </main>
    <Footer pixel />
  </div></PortfolioLanguageProvider>;
}

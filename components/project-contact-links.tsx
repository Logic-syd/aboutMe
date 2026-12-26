import { CvLink } from './cv-link';
import { usePortfolioLanguage } from './portfolio-language';
import styles from './project-contact-links.module.css';

export function ProjectContactLinks() {
  const { t } = usePortfolioLanguage();
  return <div className={styles.links}>
    <a href="#contact">{t('Connect')}</a>
    <span aria-hidden="true">·</span>
    <CvLink compact />
  </div>;
}

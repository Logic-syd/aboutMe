'use client';

import { useEffect, useRef } from 'react';
import { paintSportsMotion } from '@/lib/sports-motion';
import { usePortfolioLanguage } from '@/components/portfolio-language';

export function SportsProjectPreview() {
  const { t } = usePortfolioLanguage();
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const link = surface.closest('a');
    let frame = 0, visible = false;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    const draw = (time = .65) => paintSportsMotion(surface, time, 3, true, motion.matches, false);
    const play = () => {
      stop();
      draw();
      if (!visible || motion.matches || document.hidden) return;
      const start = performance.now();
      let previous = start;
      const tick = (now: number) => {
        if (now - previous >= 32) { draw(.65 + (now - start) / 1000); previous = now; }
        if (now - start < 3600) frame = requestAnimationFrame(tick);
        else frame = 0;
      };
      frame = requestAnimationFrame(tick);
    };
    const visibility = () => { if (document.hidden) stop(); else play(); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) play(); else stop(); }, { threshold: .2 });
    draw(); observer.observe(surface);
    link?.addEventListener('pointerenter', play);
    link?.addEventListener('focus', play);
    motion.addEventListener('change', play);
    document.addEventListener('visibilitychange', visibility);
    return () => { stop(); observer.disconnect(); link?.removeEventListener('pointerenter', play); link?.removeEventListener('focus', play); motion.removeEventListener('change', play); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  return <div className="sports-project-preview" data-sports-preview>
    <div className="sports-preview-bar"><span><svg viewBox="0 0 32 24" fill="none" aria-hidden="true"><rect x="1" y="4" width="20" height="16" rx="4" stroke="currentColor" strokeWidth="1.5"/><path d="m21 9 9-5v16l-9-5M8 1h7" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><circle cx="11" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/></svg>{t('Camera view')}</span><span className="sports-preview-tracking"><i />{t('Movement tracking')}</span></div>
    <canvas ref={canvas} width={1120} height={570} role="img" aria-label={t('Illustration of three athletes exercising with individual tracking boxes and sample scores.')} />
    <p className="sports-preview-caption">{t('Illustrative preview · Sample data')}</p>
  </div>;
}

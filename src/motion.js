import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function startMotion() {
  const context = gsap.context(() => {
    gsap.utils.toArray('[data-motion-rule]').forEach((rule) => {
      gsap.from(rule, {
        scaleX: 0.12, transformOrigin: 'left', duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: rule, start: 'top 94%', once: true },
      });
    });
  });
  return () => context.revert();
}

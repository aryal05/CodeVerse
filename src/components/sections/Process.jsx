'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Search, Lightbulb, PenTool, Code2, Rocket, Sparkles, ArrowUpRight } from 'lucide-react';

const steps = [
  {
    icon: Search,
    number: '01',
    phase: 'Listen',
    title: 'Discovery',
    description: 'We uncover your goals, users, market, and constraints before defining the real problem to solve.',
    outcome: 'Aligned scope',
  },
  {
    icon: Lightbulb,
    number: '02',
    phase: 'Plan',
    title: 'Strategy',
    description: 'Insights become a focused roadmap with priorities, milestones, and a clear measure of success.',
    outcome: 'Actionable roadmap',
  },
  {
    icon: PenTool,
    number: '03',
    phase: 'Shape',
    title: 'Design',
    description: 'We turn the strategy into intuitive journeys and polished interfaces that feel true to your brand.',
    outcome: 'Validated experience',
  },
  {
    icon: Code2,
    number: '04',
    phase: 'Build',
    title: 'Development',
    description: 'Production-ready code brings the experience to life with performance, security, and scale built in.',
    outcome: 'Quality release',
  },
  {
    icon: Rocket,
    number: '05',
    phase: 'Grow',
    title: 'Launch & Support',
    description: 'We launch carefully, measure the result, and stay close as your product evolves after release.',
    outcome: 'Long-term momentum',
  },
];

export default function Process() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [activeIndex, setActiveIndex] = useState(0);
  const active = steps[activeIndex];
  const ActiveIcon = active.icon;

  useEffect(() => {
    const section = ref.current;
    if (!section) return undefined;
    const cards = section.querySelectorAll('[data-process-index]');
    let frame = 0;
    const update = () => {
      frame = 0;
      const bounds = section.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
      const marker = Math.min(220, window.innerHeight * .35);
      let current = 0;
      cards.forEach((card, index) => {
        if (card.getBoundingClientRect().top <= marker) current = index;
      });
      setActiveIndex((previous) => previous === current ? previous : current);
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={ref} className="process-showcase">
      <div className="process-showcase__glow" aria-hidden="true" />
      <div className="container-custom">
        <div className="process-showcase__header">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45 }}
              className="process-showcase__eyebrow"
            >
              <Sparkles aria-hidden="true" /> Our process
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: 0.08 }}
            >
              From first idea to<br /><em>lasting impact.</em>
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="process-showcase__intro"
          >
            <span>01 / 05</span>
            <p>A transparent, collaborative system that keeps decisions clear and every project moving forward.</p>
          </motion.div>
        </div>

        <div className="process-journey">
          <div className="process-journey__focus" aria-live="polite">
            <div className="process-journey__focus-top"><span>How we work</span><span>{active.number} / 05</span></div>
            <div className="process-journey__focus-body" key={active.number}>
              <span className="process-journey__focus-icon"><ActiveIcon aria-hidden="true" /></span>
              <span className="process-journey__focus-phase">{active.phase} / {active.number}</span>
              <h3>{active.title}</h3>
              <p>{active.description}</p>
              <div className="process-journey__focus-outcome"><span>The result</span><strong>{active.outcome} <ArrowUpRight aria-hidden="true" /></strong></div>
            </div>
            <div className="process-journey__progress" aria-label={`Step ${activeIndex + 1} of ${steps.length}`}>
              {steps.map((step, index) => <span key={step.number} className={index <= activeIndex ? 'is-complete' : ''} />)}
            </div>
          </div>

          <ol className="process-journey__steps">
            {steps.map(({ icon: Icon, ...step }, index) => (
              <li
                key={step.number}
                data-process-index={index}
                data-active={index === activeIndex}
                className="process-journey__step"
                style={{ '--step-top': `${118 + index * 13}px`, zIndex: index + 1 }}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <button type="button" className="process-journey__step-button" onFocus={() => setActiveIndex(index)} onClick={() => setActiveIndex(index)} aria-label={`Show ${step.title} stage`}>
                  <span className="process-journey__step-number">{step.number}</span>
                  <span className="process-journey__step-main"><span className="process-journey__step-phase">{step.phase}</span><strong>{step.title}</strong><span className="process-journey__step-description">{step.description}</span><span className="process-journey__step-outcome">Outcome <b>{step.outcome}</b></span></span>
                  <span className="process-journey__step-icon"><Icon aria-hidden="true" /></span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.75 }}
          className="process-showcase__promise"
        >
          <span>One clear owner</span><i aria-hidden="true" />
          <span>Weekly progress</span><i aria-hidden="true" />
          <span>Support after launch</span>
        </motion.div>
      </div>
    </section>
  );
}

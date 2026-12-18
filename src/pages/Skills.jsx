import { memo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SKILLS } from '../data/skills.js';
import useSkillScroll from '../components/skills/useSkillScroll.js';
import '../components/skills/skills.css';

const number = value => String(value).padStart(2, '0');

// Families of ellipses [centre x, centre y, radii x and y, rotation] for the six dotted marks.
const shapes = [
  t => [0, 0, 47, 20, 140 * (t - 0.5)],
  (t, a) => [21 * Math.cos(a), 9 * Math.sin(a), 38, 34, 0],
  (t, a) => [30 * (2 * t - 1), 10 * Math.cos(a), 19, 27, 85 * (t - 0.5)],
  t => [0, 24 * (2 * t - 1), 46, 11, 180 * (t - 0.5)],
  (t, a) => [14 * Math.sin(a), 0, 40, 14, 270 * (t - 0.5)],
  (t, a) => [20 * Math.cos(a), 15 * Math.sin(a), 36, 17, 60 * (t - 0.5)]
];

const SkillMark = memo(function SkillMark({ index }) {
  return (
    <svg className="skill-mark" viewBox="-72 -55 144 110" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeDasharray="0.1 5" strokeLinecap="round">
      {Array.from({ length: 25 }, (_, i) => {
        const t = i / 24;
        const [x, y, rx, ry, angle] = shapes[index](t, t * Math.PI * 2);
        return <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${angle - 24} ${x} ${y})`} />;
      })}
    </svg>
  );
});

function SkillCard({ category, index, active }) {
  return (
    <article className="skill-card" inert={!active} aria-labelledby={`skill-${index}`}
      style={{ '--candle': `var(--c-${category.color})`, '--angle': `${index * 360 / SKILLS.length}deg` }}>
      <div className="skill-card-head">
        <div>
          <span className="skill-number">{number(index + 1)} / {number(SKILLS.length)}</span>
          <h2 id={`skill-${index}`}>{category.title}</h2>
        </div>
        <SkillMark index={index} />
      </div>
      <ul className="skill-tools" aria-label="Tools">
        {category.tools.map(tool => <li key={tool}>{tool}</li>)}
      </ul>
      <dl className="skill-list">
        {category.skills.map(([name, detail]) => (
          <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>
        ))}
      </dl>
      <div className="skill-evidence">
        <Link to="/projects">{category.proof} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        {category.education && <Link to="/education">{category.education} <ArrowUpRight size={16} aria-hidden="true" /></Link>}
      </div>
    </article>
  );
}

export default function Skills() {
  const root = useRef(null);
  const { current, stacked, goTo } = useSkillScroll(root, SKILLS.length);
  const inIntro = current < 0;

  function moveFocus(event) {
    if (stacked || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next = current + (event.key === 'ArrowLeft' ? -1 : 1);
    const stop = root.current.querySelectorAll('.skill-stop')[next];
    if (!stop) return;
    // Keep focus on a persistent control when the outgoing card becomes inert.
    stop.focus({ preventScroll: true });
    goTo(next);
  }

  return (
    <main id="main-content" className={`skills-page${stacked ? ' is-stacked' : ''}`} ref={root} tabIndex="-1">
      <div className="skills-stage">
        <div className="skills-hero">
          <canvas className="skills-canvas" aria-hidden="true" />
          <div className="skills-layout wrap wrap-wide">
            <div className="skills-copy">
              <h1>Skills<span aria-hidden="true">.</span></h1>
              <p>From training a transformer in PyTorch to shipping a service on Kubernetes.</p>
              <button type="button" className="skills-enter" onClick={() => goTo(0)} inert={!stacked && !inIntro}>
                <span><ArrowDown size={19} aria-hidden="true" /></span>
                Scroll to explore
              </button>
            </div>
            <div className="skills-orb" aria-hidden="true" />
          </div>
        </div>
        <section className="skills-collection" aria-label="Skills by category" onKeyDown={moveFocus}>
          <div className="skills-camera">
            <div className="skills-cylinder">
              {SKILLS.map((category, i) => (
                <SkillCard key={category.title} category={category} index={i} active={stacked || current === i} />
              ))}
            </div>
          </div>
          <div className="skills-controls" inert={inIntro} role="group" aria-label="Choose a skill category">
            <button type="button" className="skill-arrow" aria-label={current === 0 ? 'Back to introduction' : 'Previous category'}
              onClick={() => goTo(current - 1)}><ArrowLeft size={18} aria-hidden="true" /></button>
            {SKILLS.map((category, i) => (
              <button key={category.title} className="skill-stop" type="button" aria-label={category.title}
                aria-current={i === current ? 'step' : undefined}
                style={{ '--candle': `var(--c-${category.color})` }} onClick={() => goTo(i)} />
            ))}
            <button type="button" className="skill-arrow" aria-label="Next category" disabled={current === SKILLS.length - 1}
              onClick={() => goTo(current + 1)}><ArrowRight size={18} aria-hidden="true" /></button>
            <span className="sr-only" role="status">{SKILLS[current]?.title}</span>
          </div>
        </section>
      </div>
    </main>
  );
}

import { lazy, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import RendererBoundary from '../components/RendererBoundary.jsx';
import { paths } from '../data/experience.js';
import useExperienceScrolly from '../useExperienceScrolly.js';
import '../components/experience/experience.css';

const Gravity = lazy(() => import('../components/experience/Gravity.jsx'));

function Role({ role, index, count, onTop }) {
  return (
    <article className="xp-role" tabIndex="-1" style={{ '--xp-color': `var(--c-${role.color})` }}>
      <div className="xp-summary">
        <div className="xp-dates">
          <span>0{index + 1} / 0{count}</span>
          {role.dates}
        </div>
        <h2>{role.title}</h2>
        <p className="xp-position">{role.position}</p>
        {role.organisation && <p className="xp-org">{role.organisation}</p>}
        {role.stat && (
          <p className="xp-stat"><strong>{role.stat[0]}</strong>{role.stat[1]}</p>
        )}
        <ul className="xp-skills" aria-label="Skills and highlights">
          {role.skills.map(skill => <li key={skill}>{skill}</li>)}
        </ul>
      </div>
      <div className="xp-details">
        {role.details.map(([heading, text]) => (
          <div key={heading}>
            <h3>{heading}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
      {index + 1 === count && (
        <button type="button" className="xp-top" onClick={onTop}>
          <ArrowUp aria-hidden="true" /> Back to top
        </button>
      )}
    </article>
  );
}

export default function Experience() {
  const main = useRef(null);
  const [active, setActive] = useState(0);
  const { field, reduced, moveTo } = useExperienceScrolly(main, active);
  const { roles, color } = paths[active];
  const image = `${import.meta.env.BASE_URL}assets/experience-${color}`;
  const poster = (
    <picture>
      <source media="(orientation: portrait)" srcSet={`${image}-portrait.webp`} />
      <img className="xp-poster" src={`${image}.webp`} alt="" />
    </picture>
  );

  function switchPath() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setActive(value => 1 - value);
  }

  return (
    <main ref={main} id="main-content" className="experience" tabIndex="-1" data-reduced={reduced}>
      <div className="xp-field" aria-hidden="true">
        {reduced ? poster : (
          <RendererBoundary fallback={poster}>
            <Gravity field={field} />
          </RendererBoundary>
        )}
      </div>
      <div className="xp-hero">
        {paths.map((path, i) => (
          <div key={path.name} className="xp-intro" inert={active !== i} aria-hidden={active !== i}>
            <h1>{path.name} <em>Experience</em></h1>
            <button type="button" className="xp-switch" onClick={switchPath}
              aria-label={`Switch to ${paths[1 - i].name} Experience`}>
              {i === 1 && <ArrowLeft aria-hidden="true" />}
              {paths[1 - i].name}
              {i === 0 && <ArrowRight aria-hidden="true" />}
            </button>
            <button type="button" className="xp-scroll" onClick={() => moveTo(1)}>
              <ArrowDown aria-hidden="true" /> Scroll to explore
            </button>
          </div>
        ))}
      </div>
      <div className="xp-roles" key={active}>
        {roles.map((role, i) =>
          <Role key={role.title} role={role} index={i} count={roles.length} onTop={() => moveTo(0)} />
        )}
      </div>
    </main>
  );
}

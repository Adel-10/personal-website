import { useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import PlateArt from './PlateArt.jsx';

// Move a full-size copy of the plate from its exact position in the deck.
// The paper and the glass share a transform so the edges stay together.
function animatePlate(dialog, button, pose, returning) {
  const sheet = dialog.querySelector('.project-sheet');
  const face = dialog.querySelector('.plate-copy');
  const paper = dialog.querySelector('.project-paper');
  const shade = dialog.querySelector('.deck-shade');
  const from = button.parentElement.getBoundingClientRect();
  const to = sheet.getBoundingClientRect();
  const x = from.left + from.width / 2 - (to.left + to.width / 2);
  const y = from.top + from.height / 2 - (to.top + to.height / 2);
  const sx = from.width / to.width;
  const sy = from.height / to.height;
  face.style.width = from.width + 'px';
  face.style.height = from.height + 'px';
  face.style.transform = `scale(${1 / sx}, ${1 / sy})`;

  const timing = {
    duration: returning ? 460 : 580,
    direction: returning ? 'reverse' : 'normal',
    easing: returning ? 'cubic-bezier(.68,0,.7,1)' : 'cubic-bezier(.25,.75,.2,1)',
    fill: 'both'
  };
  return [
    sheet.animate([
      { transform: `translate(${x}px, ${y}px) ${pose} scale(${sx}, ${sy})` },
      { transform: 'none' }
    ], timing),
    face.animate([{ opacity: 1 }, { opacity: 1, offset: .48 }, { opacity: 0 }], timing),
    paper.animate([{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], timing),
    shade.animate([{ opacity: 0 }, { opacity: 1 }], timing)
  ];
}

export default function ProjectDialog({ selection, onDismiss, children }) {
  const { project, button, pose } = selection;
  const { Details } = project;
  const dialog = useRef(null);
  const closing = useRef(false);
  const flight = useRef([]);

  useLayoutEffect(() => {
    const node = dialog.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    node.showModal();
    const stop = () => flight.current.forEach(a => a.finish());
    motion.addEventListener('change', stop);
    if (!motion.matches) flight.current = animatePlate(node, button, pose, false);
    return () => {
      motion.removeEventListener('change', stop);
      flight.current.forEach(a => a.cancel());
      node.close();
    };
  }, [button, pose]);

  async function dismiss() {
    if (closing.current) return;
    closing.current = true;
    const node = dialog.current;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Reverse immediately on a second click. Otherwise measure the slot
      // again in case the viewport changed while the visitor was reading.
      if (flight.current.some(a => a.playState === 'running')) {
        flight.current.forEach(a => a.reverse());
      } else {
        flight.current.forEach(a => a.cancel());
        flight.current = animatePlate(node, button, getComputedStyle(button).transform, true);
      }
      await Promise.allSettled(flight.current.map(a => a.finished));
    }
    if (node.isConnected) onDismiss();
  }

  return (
    <dialog ref={dialog} className="project-dialog" aria-labelledby="project-title"
      style={{ '--pc': `var(--c-${project.color})` }}
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="deck-shade" />
      <div className="project-sheet">
        <div className="plate-copy">{children}</div>
        <div className="project-paper">
          <div className="paper-bar">
            <PlateArt kind={project.art} />
            <span>{project.number}</span> {project.title}
            <button type="button" aria-label="Close project" onClick={dismiss}><X aria-hidden="true" /></button>
          </div>
          <div className="paper-body" tabIndex="0" role="region" aria-label="Project details">
            <Details />
          </div>
        </div>
      </div>
    </dialog>
  );
}

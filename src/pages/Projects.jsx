import { useState } from 'react';
import { ArrowUpRight, MousePointer2 } from 'lucide-react';
import PlateArt from '../components/projects/PlateArt.jsx';
import ProjectDialog from '../components/projects/ProjectDialog.jsx';
import RagProject from '../sections/projects/RagProject.jsx';
import FinetuneProject from '../sections/projects/FinetuneProject.jsx';
import ImportsProject from '../sections/projects/ImportsProject.jsx';
import BrieflyProject from '../sections/projects/BrieflyProject.jsx';
import GptProject from '../sections/projects/GptProject.jsx';
import RotaProject from '../sections/projects/RotaProject.jsx';
import AgentProject from '../sections/projects/AgentProject.jsx';
import CiK8sProject from '../sections/projects/CiK8sProject.jsx';
import '../components/projects/projects.css';

const projects = [
  { title: 'Bilingual RAG', color: 'red', art: 'retrieval', Details: RagProject },
  { title: 'Dialect fine-tune', color: 'orange', art: 'dialect', Details: FinetuneProject },
  { title: 'Bahrain imports', color: 'blue', art: 'trade', Details: ImportsProject },
  { title: 'Briefly news app', color: 'yellow', art: 'pages', Details: BrieflyProject },
  { title: 'shakespeare-gpt', color: 'blue', art: 'attention', Details: GptProject },
  { title: 'Hospital rota', color: 'red', art: 'rota', Details: RotaProject },
  { title: 'minimal-agent', color: 'green', art: 'loop', Details: AgentProject },
  { title: 'CI/CD pipeline to Kubernetes', color: 'purple', art: 'pipeline', Details: CiK8sProject }
].map((project, i) => ({ ...project, number: String(i + 1).padStart(2, '0') }));

function PlateFace({ project }) {
  return (
    <span className="plate-face" aria-hidden="true">
      <span className="plate-index">{project.number}<ArrowUpRight /></span>
      <PlateArt kind={project.art} />
      <span className="plate-title">{project.title}</span>
    </span>
  );
}

export default function Projects() {
  const [selection, setSelection] = useState(null);

  function open(project, button) {
    // Save the exact pose, including a lift that might still be in progress.
    setSelection({ project, button, pose: getComputedStyle(button).transform });
  }

  return (
    <main id="main-content" className="projects-page" tabIndex="-1">
      <div className="projects-stage">
        <h1>Projects<span aria-hidden="true">.</span></h1>
        <div className="project-deck" style={{ '--steps': projects.length - 1 }}>
          {projects.map((project, i) => (
            <div key={project.art} className="plate-slot"
              style={{ '--i': i, '--pc': `var(--c-${project.color})` }}>
              <button type="button" className="project-plate" aria-label={project.title}
                aria-haspopup="dialog" data-away={selection?.project === project}
                onClick={event => open(project, event.currentTarget)}>
                <PlateFace project={project} />
              </button>
            </div>
          ))}
        </div>
        <p className="deck-hint"><MousePointer2 aria-hidden="true" />Select a project to explore</p>
      </div>
      {selection && (
        <ProjectDialog selection={selection} onDismiss={() => setSelection(null)}>
          <PlateFace project={selection.project} />
        </ProjectDialog>
      )}
    </main>
  );
}

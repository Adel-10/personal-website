import ProjectSection from '../../components/ProjectSection.jsx';

export default function CiK8sProject() {
  return (
    <ProjectSection id="project-cik8s">
      <h2 id="project-title">ci-k8s — CI/CD pipeline to Kubernetes</h2>
      <div className="links">
        <a href="https://github.com/Adel-10/ci-k8s" target="_blank" rel="noopener noreferrer">github.com/Adel-10/ci-k8s →</a>
      </div>

      <p>
        A Node.js service taken through a full delivery pipeline: Jenkins builds and tags a Docker image by
        git SHA, pushes it to a registry, and rolls it out to a Kubernetes Deployment (2 replicas,
        readiness/liveness probes) behind a Service. Implemented to understand shipping models and
        demonstrated end to end.
      </p>

      <h3>Stack</h3>
      <p>Node.js, Docker, Jenkins, Kubernetes (Deployments, Services, probes).</p>
    </ProjectSection>
  );
}

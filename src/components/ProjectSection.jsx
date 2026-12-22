export default function ProjectSection({ id, children }) {
  return <article className="project" id={id}>{children}</article>;
}

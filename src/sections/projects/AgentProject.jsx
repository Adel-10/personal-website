import ProjectSection from '../../components/ProjectSection.jsx';

export default function AgentProject() {
  return (
    <ProjectSection id="project-agent">
      <h2 id="project-title">minimal-agent — an LLM agent loop with no framework</h2>
      <div className="links">
        <a href="https://github.com/Adel-10/minimal-agent" target="_blank" rel="noopener noreferrer">github.com/Adel-10/minimal-agent →</a>
      </div>

      <p>
        I built this agent in about 230 lines of Python using the <code>anthropic</code> SDK.
        Three runnable stages show how the agent plans, calls tools and reviews its work.
        The agent passes the message history between model calls that use different system prompts.
      </p>

      <p>
        Tools return errors as data, not exceptions, so an error string goes back into the message history
        where the model reads it and retries, which creates a self-healing loop. Reflection is a separate call
        with a clean transcript and the real tool-call log, since a model reviewing its own in-context answer
        approves it out of routine. The tool log lets the reviewer catch the model quietly doing math instead
        of calling the calculator. The calculator itself parses an AST and whitelists arithmetic nodes rather
        than calling <code>eval()</code> on model output.
      </p>

      <h3>Stack</h3>
      <p>Python, Anthropic SDK. Hard caps on turns and reflection rounds keep the loop bounded.</p>
    </ProjectSection>
  );
}

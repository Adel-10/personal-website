import ProjectSection from '../../components/ProjectSection.jsx';

export default function BrieflyProject() {
  return (
    <ProjectSection id="project-briefly">
      <h2 id="project-title">Briefly — private news summaries on your phone</h2>
      <div className="tagline">Undergraduate dissertation · King’s College London</div>

      <div className="bigstats project-features">
        <div className="bigstat">
          <span className="num">MiniLM</span>
          <span className="lbl">encodes each sentence</span>
        </div>
        <div className="bigstat">
          <span className="num">ONNX</span>
          <span className="lbl">runs the model on the phone</span>
        </div>
        <div className="bigstat">
          <span className="num">MMR</span>
          <span className="lbl">filters out repetitive sentences</span>
        </div>
      </div>

      <p>
        I built a React Native news reader that can summarise an article without sending it
        to a remote AI service. Briefly fetches stories from Event Registry via NewsAPI.ai.
        Once the reader taps <strong>Summarise</strong>, the phone does all the inference.
      </p>
      <p>
        I chose an <strong>extractive</strong> approach. A small language model helps pick
        sentences from the article, so readers can trace each line of the summary back
        to the journalist’s original wording.
      </p>

      <h3>From article to summary</h3>
      <ol className="summary-steps">
        <li>
          <strong>Prepare the text</strong>
          I split the article into sentences, filter out weak candidates and keep their original
          positions. A WordPiece-style tokeniser converts the text into model inputs using
          a vocabulary bundled with the app.
        </li>
        <li>
          <strong>Find the main idea</strong>
          A cached ONNX Runtime session runs <code>all-MiniLM-L6-v2</code> on each sentence.
          I score each embedding against the average embedding of the article, with a small
          adjustment for where the sentence appeared.
        </li>
        <li>
          <strong>Choose what to keep</strong>
          The highest-scoring sentences can all cover the same fact. Maximal marginal relevance
          (MMR) favours sentences that add information. A small bonus for neighbouring sentences
          helps keep related thoughts together.
        </li>
        <li>
          <strong>Restore the story</strong>
          I put the selected sentences back in the order the author wrote them. The article
          screen displays the summary with an AI-generated label.
        </li>
      </ol>

      <h3>Inside the app</h3>
      <p>
        I kept news retrieval and summarisation in separate TypeScript services. The app
        stores saved stories and reading preferences, including summary length, in
        AsyncStorage. It also remembers which article the reader last opened.
      </p>
    </ProjectSection>
  );
}

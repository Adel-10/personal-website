import ProjectSection from '../../components/ProjectSection.jsx';

export default function BrieflyProject() {
  return (
    <ProjectSection id="project-briefly">
      <h2 id="project-title">Briefly — private news summaries on your phone</h2>

      <p>
        For my undergraduate dissertation at King’s College London, I built Briefly, a React Native
        news reader that summarises articles without sending them to a remote AI service.
        Briefly fetches stories from Event Registry via NewsAPI.ai.
        Once the reader taps Summarise, the phone does all the inference.
      </p>
      <p>
        I chose an extractive approach. A small language model helps pick
        sentences from the article, so readers can trace each line of the summary back
        to the journalist’s original wording.
      </p>

      <h3>From article to summary</h3>
      <ol className="summary-steps">
        <li>
          <h4>Prepare the text</h4>
          I split the article into sentences, filter out weak candidates and keep their original
          positions. A WordPiece-style tokeniser converts the text into model inputs using
          a vocabulary bundled with the app.
        </li>
        <li>
          <h4>Find the main idea</h4>
          A cached ONNX Runtime session runs <code>all-MiniLM-L6-v2</code> on each sentence.
          I score each embedding against the average embedding of the article, with a small
          adjustment for where the sentence appeared.
        </li>
        <li>
          <h4>Choose what to keep</h4>
          The highest-scoring sentences can all cover the same fact. Maximal marginal relevance
          (MMR) favours sentences that add information. A small bonus for neighbouring sentences
          helps keep related thoughts together.
        </li>
        <li>
          <h4>Restore the story</h4>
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

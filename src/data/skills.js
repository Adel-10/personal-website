// Skill cards in scroll order. Colours are the same candles as the hero and project pages.
export const SKILLS = [
  {
    title: 'Deep learning', color: 'red', proof: 'shakespeare-gpt',
    tools: ['Python', 'PyTorch'],
    skills: [
      ['Transformers from scratch', 'Multi-head causal attention, pre-norm residual blocks and weight tying in raw PyTorch.'],
      ['Training loops', 'AdamW, learning rate warmup and cosine decay, gradient clipping, dropout and early stopping.'],
      ['Training diagnostics', 'Comparing training and validation curves to spot memorisation and test what improves generalisation.']
    ]
  },
  {
    title: 'Retrieval', color: 'orange', proof: 'Bilingual RAG and dialect fine-tune',
    tools: ['sentence-transformers', 'BGE-M3', 'ONNX Runtime'],
    skills: [
      ['Dense retrieval', 'Exact cosine search over 1,133 chunks in a shared English and Arabic embedding space.'],
      ['Section-aware chunking', 'Preserving headings and keeping tables intact when extracting and splitting documents.'],
      ['Contrastive fine-tuning', 'Two phases of cached multiple-negatives ranking loss, duplicate-free batches and checkpoint selection on held-out data.']
    ]
  },
  {
    title: 'LLM systems', color: 'blue', proof: 'Bilingual RAG and minimal-agent',
    tools: ['Anthropic API', 'Azure OpenAI'],
    skills: [
      ['Grounded generation', 'Restricting answers to retrieved passages and mapping numbered citations to official sources.'],
      ['Abstention', 'Combining relevance thresholds, fixed refusal messages and citation checks to catch unsupported answers.'],
      ['Agent loops', 'Planning, calling tools and reviewing results in about 230 lines of Python. Tool errors feed back into the next step.']
    ]
  },
  {
    title: 'Evaluation', color: 'green', proof: 'Project evaluations',
    tools: ['SQL'],
    skills: [
      ['Retrieval and faithfulness', 'Combining retrieval and citation metrics with LLM judgements of faithfulness, split by language and register.'],
      ['Held-out testing', 'Running fresh questions once and reporting the results, including misses and false abstentions.'],
      ['Checking for forgetting', 'Tracking held-out mean reciprocal rank at each checkpoint to catch regressions during fine-tuning.']
    ]
  },
  {
    title: 'Engineering', color: 'purple', proof: 'Bilingual RAG', education: 'Dissertation app',
    tools: ['FastAPI', 'React', 'JavaScript', 'TypeScript', 'Django', 'Node.js'],
    skills: [
      ['Model interfaces', 'FastAPI services, React chat interfaces and on-device inference with React Native and ONNX Runtime.'],
      ['Crawlers and pipelines', 'Manifest-driven crawling, deterministic extraction and reproducible data preparation.'],
      ['Data systems', 'MySQL, SQLite, Cosmos DB and an LLM-assisted converter for importing spreadsheets into SQL.']
    ]
  },
  {
    title: 'Delivery & ops', color: 'yellow', proof: 'ci-k8s',
    tools: ['Docker', 'Kubernetes', 'Jenkins', 'Git'],
    skills: [
      ['Reproducible builds', 'Tagging Docker images with the Git commit SHA to trace each deployment back to its source.'],
      ['Kubernetes deployments', 'Running replicated workloads behind a Service with readiness and liveness probes.'],
      ['CI/CD automation', 'Automating the build, tag, push and rollout steps in a single Jenkins pipeline.']
    ]
  }
];

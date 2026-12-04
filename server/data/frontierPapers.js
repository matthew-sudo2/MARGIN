const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();

export const frontierPapers = [
  {
    id: 'arxiv-2501.12948',
    title: 'DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning',
    authors: 'DeepSeek-AI, Daya Guo, Dejian Yang et al.',
    year: 2025,
    domain: 'LLM Frontier Research',
    abstract:
      'The authors show that reasoning abilities in large language models can be incentivized through pure reinforcement learning without human-labeled reasoning trajectories. The resulting models develop self-reflection, verification, and dynamic strategy adaptation, improving performance on mathematics, coding, and STEM tasks.',
    venue: 'arXiv / cs.CL',
    url: 'https://arxiv.org/abs/2501.12948',
    dateAdded: daysAgo(1),
  },
  {
    id: 'arxiv-2305.18290',
    title: 'Direct Preference Optimization: Your Language Model is Secretly a Reward Model',
    authors: 'Rafael Rafailov, Archit Sharma, Eric Mitchell et al.',
    year: 2023,
    domain: 'LLM Frontier Research',
    abstract:
      'Direct Preference Optimization introduces a new parameterization of the reward model in RLHF that enables extraction of the optimal policy in closed form. The resulting algorithm aligns language models with human preferences using a simple classification loss, without sampling from the model during fine-tuning.',
    venue: 'arXiv / cs.LG',
    url: 'https://arxiv.org/abs/2305.18290',
    dateAdded: daysAgo(2),
  },
  {
    id: 'arxiv-2310.06825',
    title: 'Mistral 7B',
    authors: 'Albert Q. Jiang, Alexandre Sablayrolles, Arthur Mensch et al.',
    year: 2023,
    domain: 'LLM Frontier Research',
    abstract:
      'Mistral 7B is a 7-billion-parameter language model engineered for performance and efficiency. It uses grouped-query attention and sliding window attention, outperforming larger models on several benchmarks while reducing inference cost.',
    venue: 'arXiv / cs.CL',
    url: 'https://arxiv.org/abs/2310.06825',
    dateAdded: daysAgo(3),
  },
  {
    id: 'arxiv-2302.13971',
    title: 'LLaMA: Open and Efficient Foundation Language Models',
    authors: 'Hugo Touvron, Thibaut Lavril, Gautier Izacard et al.',
    year: 2023,
    domain: 'LLM Frontier Research',
    abstract:
      'LLaMA is a collection of foundation language models ranging from 7B to 65B parameters trained on trillions of tokens using publicly available datasets. LLaMA-13B outperforms GPT-3 on most benchmarks, and LLaMA-65B is competitive with larger state-of-the-art models.',
    venue: 'arXiv / cs.CL',
    url: 'https://arxiv.org/abs/2302.13971',
    dateAdded: daysAgo(4),
  },
  {
    id: 'arxiv-2210.03629',
    title: 'ReAct: Synergizing Reasoning and Acting in Language Models',
    authors: 'Shunyu Yao, Jeffrey Zhao, Dian Yu et al.',
    year: 2022,
    domain: 'LLM Frontier Research',
    abstract:
      'ReAct prompts large language models to generate both reasoning traces and task-specific actions in an interleaved manner. This synergy improves interpretability and performance on question answering, fact verification, and interactive decision-making benchmarks.',
    venue: 'arXiv / cs.CL',
    url: 'https://arxiv.org/abs/2210.03629',
    dateAdded: daysAgo(5),
  },
  {
    id: 'arxiv-2203.02155',
    title: 'Training language models to follow instructions with human feedback',
    authors: 'Long Ouyang, Jeff Wu, Xu Jiang et al.',
    year: 2022,
    domain: 'LLM Frontier Research',
    abstract:
      'This work aligns language models with user intent by fine-tuning on human demonstrations and rankings using reinforcement learning from human feedback. The resulting InstructGPT models are preferred over GPT-3 despite having far fewer parameters, with improvements in truthfulness and toxicity.',
    venue: 'arXiv / cs.CL',
    url: 'https://arxiv.org/abs/2203.02155',
    dateAdded: daysAgo(6),
  },
  {
    id: 'arxiv-2201.11903',
    title: 'Chain-of-Thought Prompting Elicits Reasoning in Large Language Models',
    authors: 'Jason Wei, Xuezhi Wang, Dale Schuurmans et al.',
    year: 2022,
    domain: 'LLM Frontier Research',
    abstract:
      'Chain-of-thought prompting provides a few intermediate reasoning demonstrations as exemplars. This simple method substantially improves the ability of sufficiently large language models to perform arithmetic, commonsense, and symbolic reasoning tasks.',
    venue: 'arXiv / cs.CL',
    url: 'https://arxiv.org/abs/2201.11903',
    dateAdded: daysAgo(7),
  },
  {
    id: 'arxiv-2005.11401',
    title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
    authors: 'Patrick Lewis, Ethan Perez, Aleksandra Piktus et al.',
    year: 2020,
    domain: 'LLM Frontier Research',
    abstract:
      'Retrieval-Augmented Generation combines pre-trained parametric memory with a dense vector index of Wikipedia accessed through a neural retriever. RAG models set state-of-the-art results on open-domain question answering and generate more specific, diverse, and factual language.',
    venue: 'arXiv / cs.CL',
    url: 'https://arxiv.org/abs/2005.11401',
    dateAdded: daysAgo(8),
  },
];

export default frontierPapers;

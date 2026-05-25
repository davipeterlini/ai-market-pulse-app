export type ViewType =
  | "dashboard"
  | "insights"
  | "learning"
  | "github"
  | "deep-learning"
  | "research"
  | "docs"
  | "settings";

export interface MarketSentiment {
  score: number;
  reason: string;
}

export interface ModelBenchmark {
  name: string;
  mmlu: number;
  math: number;
  code: number;
  contextWindow: string;
  inputPrice: number;
  outputPrice: number;
}

export interface Repo {
  id: number;
  name: string;
  description: string;
  stars: number;
  language: string;
  tags: string[];
  url: string;
}

export interface Resource {
  id: string;
  title: string;
  abstract: string;
  authors: string;
  date: string;
  type: "paper" | "market-news" | "research-blog";
  url: string;
}

export interface DocsConfig {
  repo: string;
  path: string;
  token?: string;
}

export interface AppState {
  currentView: ViewType;
  marketSentiment: MarketSentiment;
  benchmarkData: ModelBenchmark[];
  insightsResult: string;
  githubRepos: Repo[];
  deepLearningResources: Resource[];
  docsConfig: DocsConfig;
}
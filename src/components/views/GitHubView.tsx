import React, { useState } from "react";
import { Github, Star, ExternalLink, Search } from "lucide-react";
import type { Repo } from "../../types";

const mockRepos: Repo[] = [
  {
    id: 1,
    name: "anthropics/anthropic-cookbook",
    description: "A collection of notebooks and recipes for building with Claude",
    stars: 8500,
    language: "Jupyter Notebook",
    tags: ["claude", "anthropic", "examples"],
    url: "https://github.com/anthropics/anthropic-cookbook",
  },
  {
    id: 2,
    name: "openai/openai-cookbook",
    description: "Examples and guides for building with OpenAI API",
    stars: 12000,
    language: "Python",
    tags: ["openai", "gpt", "tutorials"],
    url: "https://github.com/openai/openai-cookbook",
  },
  {
    id: 3,
    name: "langchain-ai/langchain",
    description: "Building applications with LLMs through composability",
    stars: 45000,
    language: "Python",
    tags: ["langchain", "agents", "llm"],
    url: "https://github.com/langchain-ai/langchain",
  },
  {
    id: 4,
    name: "mistralai/mistral-finetune",
    description: "Fine-tuning utilities for Mistral models",
    stars: 3200,
    language: "Python",
    tags: ["mistral", "fine-tuning", "llm"],
    url: "https://github.com/mistralai/mistral-finetune",
  },
  {
    id: 5,
    name: "meta-llama/llama-repository",
    description: "Meta's Llama model collection and resources",
    stars: 28000,
    language: "Python",
    tags: ["llama", "meta", "open-source"],
    url: "https://github.com/meta-llama/llama-repository",
  },
  {
    id: 6,
    name: "stanfordnlp/multimodel-toolkit",
    description: "Tools for multi-modal AI research",
    stars: 1800,
    language: "Python",
    tags: ["multimodal", "research", "stanford"],
    url: "https://github.com/stanfordnlp/multimodel-toolkit",
  },
];

const languages = ["All", "Python", "TypeScript", "JavaScript", "Jupyter Notebook"];
const licenses = ["All", "MIT", "Apache 2.0", "GPL 3.0"];

export const GitHubView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("All");
  const [selectedLicense, setSelectedLicense] = useState("All");

  const filteredRepos = mockRepos.filter((repo) => {
    const matchesSearch =
      repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      repo.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLanguage =
      selectedLanguage === "All" || repo.language === selectedLanguage;
    return matchesSearch && matchesLanguage;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-heading text-white">GitHub Explorer</h2>
        <p className="text-slate-400 text-sm mt-1">AI-powered repository discovery</p>
      </div>

      {/* Search and Filters */}
      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search repositories..."
              className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
          </div>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors cursor-pointer"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
          <select
            value={selectedLicense}
            onChange={(e) => setSelectedLicense(e.target.value)}
            className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors cursor-pointer"
          >
            {licenses.map((lic) => (
              <option key={lic} value={lic}>
                {lic}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Repository Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredRepos.map((repo) => (
          <a
            key={repo.id}
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card p-5 hover:bg-white/[0.05] transition-all duration-200 group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Github size={18} className="text-slate-400" />
                <span className="font-medium text-white group-hover:text-blue-400 transition-colors">
                  {repo.name}
                </span>
              </div>
              <ExternalLink
                size={16}
                className="text-slate-500 group-hover:text-blue-400 transition-colors"
              />
            </div>
            <p className="text-sm text-slate-400 mb-4 leading-relaxed">{repo.description}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Star size={14} />
                <span>{repo.stars.toLocaleString()}</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-xs ${
                  repo.language === "Python"
                    ? "bg-blue-500/20 text-blue-400"
                    : repo.language === "TypeScript"
                      ? "bg-violet-500/20 text-violet-400"
                      : "bg-emerald-500/20 text-emerald-400"
                }`}
              >
                {repo.language}
              </span>
              <div className="flex gap-1.5">
                {repo.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded bg-slate-700/50 text-slate-400 text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
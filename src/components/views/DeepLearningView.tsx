import React, { useState } from "react";
import { Brain, FileText, Newspaper, Rss } from "lucide-react";
import type { Resource } from "../../types";

type FilterType = "all" | "paper" | "market-news" | "research-blog";

const mockResources: Resource[] = [
  {
    id: "1",
    title: "Scaling Laws for Neural Language Models",
    abstract: "We study empirical scaling laws for language model performance on the cross-entropy loss. The loss scales as a power-law with model size, dataset size, and the amount of compute used for training.",
    authors: "Jared Kaplan et al., Google Brain",
    date: "2024-01-15",
    type: "paper",
    url: "https://arxiv.org/abs/2001.08361",
  },
  {
    id: "2",
    title: "AI Market Update: Q1 2024",
    abstract: "Enterprise AI spending reaches $45B in Q1 2024, with generative AI projects leading growth. OpenAI maintains market leadership while Anthropic shows strongest growth trajectory.",
    authors: "McKinsey Digital",
    date: "2024-02-01",
    type: "market-news",
    url: "#",
  },
  {
    id: "3",
    title: "Understanding Transformer Architecture",
    abstract: "A comprehensive guide to understanding how transformers work, from self-attention mechanisms to positional encodings and beyond.",
    authors: "AI Explained Blog",
    date: "2024-03-10",
    type: "research-blog",
    url: "#",
  },
  {
    id: "4",
    title: "Constitutional AI: Harmlessness from AI Feedback",
    abstract: "We propose a method for training a harmless AI assistant through self-improvement, where the model generates responses and critiques those responses based on a set of principles.",
    authors: "Anthropic Research",
    date: "2024-01-20",
    type: "paper",
    url: "https://arxiv.org/abs/2212.08073",
  },
  {
    id: "5",
    title: "GPT-5 Release Speculation",
    abstract: "Industry analysts predict GPT-5 launch in late 2024 with significant improvements in reasoning and multimodal capabilities.",
    authors: "Tech Insider",
    date: "2024-03-15",
    type: "market-news",
    url: "#",
  },
  {
    id: "6",
    title: "Efficient Fine-tuning Techniques",
    abstract: "A survey of parameter-efficient fine-tuning methods including LoRA, QLoRA, and adapter methods for customizing large language models.",
    authors: "Hugging Face Blog",
    date: "2024-02-28",
    type: "research-blog",
    url: "#",
  },
];

const filterTabs: { id: FilterType; label: string; icon: React.ElementType }[] = [
  { id: "all", label: "All", icon: Brain },
  { id: "paper", label: "Papers", icon: FileText },
  { id: "market-news", label: "Market News", icon: Newspaper },
  { id: "research-blog", label: "Research Blog", icon: Rss },
];

export const DeepLearningView: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const filteredResources =
    activeFilter === "all"
      ? mockResources
      : mockResources.filter((r) => r.type === activeFilter);

  const getTypeBadgeColor = (type: Resource["type"]) => {
    switch (type) {
      case "paper":
        return "bg-blue-500/20 text-blue-400";
      case "market-news":
        return "bg-emerald-500/20 text-emerald-400";
      case "research-blog":
        return "bg-violet-500/20 text-violet-400";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-heading text-white">Deep Learning</h2>
        <p className="text-slate-400 text-sm mt-1">Research papers, market news, and technical blogs</p>
      </div>

      {/* Filter Tabs */}
      <div className="glass-card p-1 inline-flex">
        {filterTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeFilter === tab.id
                  ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white"
                  : "text-slate-400 hover:bg-slate-700/50 hover:text-white"
              }`}
            >
              <Icon size={16} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredResources.map((resource) => (
          <div key={resource.id} className="glass-card p-5 hover:bg-white/[0.05] transition-all duration-200">
            <div className="flex items-start justify-between mb-3">
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-medium ${getTypeBadgeColor(
                  resource.type
                )}`}
              >
                {resource.type === "market-news"
                  ? "Market News"
                  : resource.type === "research-blog"
                    ? "Research Blog"
                    : "Paper"}
              </span>
              <span className="text-xs text-slate-500">{resource.date}</span>
            </div>
            <h3 className="font-semibold text-white mb-2 font-heading">{resource.title}</h3>
            <p className="text-sm text-slate-400 mb-3 leading-relaxed line-clamp-2">
              {resource.abstract}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{resource.authors}</span>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                Read more
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
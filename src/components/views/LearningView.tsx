import React, { useState } from "react";
import { BookOpen, ExternalLink } from "lucide-react";

const keywords = [
  { text: "AI Agents", weight: 1.5 },
  { text: "LLM", weight: 1.3 },
  { text: "RAG", weight: 1.2 },
  { text: "Fine-tuning", weight: 1.1 },
  { text: "Multimodal", weight: 1.0 },
  { text: "Context Window", weight: 0.9 },
  { text: "Function Calling", weight: 0.85 },
  { text: "AI Safety", weight: 0.8 },
  { text: "Embedding", weight: 0.75 },
  { text: "Vector DB", weight: 0.7 },
  { text: "Prompt Engineering", weight: 0.65 },
  { text: "Chain of Thought", weight: 0.6 },
  { text: "Agents", weight: 0.55 },
  { text: "Tool Use", weight: 0.5 },
  { text: "Reasoning", weight: 0.45 },
];

const resources = [
  {
    title: "Attention Is All You Need",
    type: "Paper",
    description: "The foundational transformer paper that revolutionized NLP",
    url: "https://arxiv.org/abs/1706.03762",
  },
  {
    title: "Practical Deep Learning for Coders",
    type: "Course",
    description: "Fast.ai's comprehensive course on modern deep learning",
    url: "https://course.fast.ai/",
  },
  {
    title: "LangChain Documentation",
    type: "Tutorial",
    description: "Build LLM applications with LangChain framework",
    url: "https://docs.langchain.com/",
  },
  {
    title: "RLHF: Reinforcement Learning from Human Feedback",
    type: "Paper",
    description: "Understanding how RLHF shapes AI behavior",
    url: "https://arxiv.org/abs/2203.02155",
  },
  {
    title: "Building Systems with GPT-4",
    type: "Guide",
    description: "OpenAI's guide to building production AI systems",
    url: "https://platform.openai.com/docs/guides/prompt-engineering",
  },
  {
    title: "Hugging Face Course",
    type: "Course",
    description: "Learn transformers and fine-tuning with Hugging Face",
    url: "https://huggingface.co/course",
  },
];

export const LearningView: React.FC = () => {
  const [hoveredKeyword, setHoveredKeyword] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-heading text-white">Learning Center</h2>
        <p className="text-slate-400 text-sm mt-1">Trending topics and curated resources</p>
      </div>

      {/* Keyword Cloud */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold font-heading text-white mb-6">Trending AI Keywords</h3>
        <div className="flex flex-wrap gap-3 justify-center">
          {keywords.map((kw, idx) => (
            <span
              key={idx}
              onMouseEnter={() => setHoveredKeyword(kw.text)}
              onMouseLeave={() => setHoveredKeyword(null)}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-violet-500/10 border border-slate-600/30 text-slate-300 hover:border-blue-500/50 hover:text-white transition-all duration-200 cursor-default"
              style={{
                fontSize: `${Math.max(0.75, Math.min(1.25, kw.weight))}rem`,
              }}
            >
              {kw.text}
            </span>
          ))}
        </div>
        {hoveredKeyword && (
          <p className="text-center text-sm text-slate-400 mt-4">
            Relevance score: {(keywords.find((k) => k.text === hoveredKeyword)?.weight || 1) * 100}%
          </p>
        )}
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {resources.map((resource, idx) => (
          <a
            key={idx}
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card p-5 hover:bg-white/[0.05] transition-all duration-200 group"
          >
            <div className="flex items-start justify-between mb-3">
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                  resource.type === "Paper"
                    ? "bg-blue-500/20 text-blue-400"
                    : resource.type === "Course"
                      ? "bg-violet-500/20 text-violet-400"
                      : "bg-emerald-500/20 text-emerald-400"
                }`}
              >
                {resource.type}
              </span>
              <ExternalLink
                size={16}
                className="text-slate-500 group-hover:text-blue-400 transition-colors"
              />
            </div>
            <h4 className="font-semibold text-white mb-2 font-heading group-hover:text-blue-400 transition-colors">
              {resource.title}
            </h4>
            <p className="text-sm text-slate-400 leading-relaxed">{resource.description}</p>
          </a>
        ))}
      </div>

      {/* Quick Links */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="text-blue-400" size={20} />
          <h3 className="text-lg font-semibold font-heading text-white">Quick Learning Paths</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {["Getting Started with LLMs", "Building RAG Systems", "AI Agent Architecture"].map(
            (path, idx) => (
              <button
                key={idx}
                className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 text-left hover:border-blue-500/30 hover:bg-slate-800/80 transition-all duration-200"
              >
                <span className="text-sm text-slate-400">Path {idx + 1}</span>
                <p className="font-medium text-white mt-1">{path}</p>
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
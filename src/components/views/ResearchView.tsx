import React, { useState } from "react";
import { Search, FileText, Book, ExternalLink } from "lucide-react";

const quickQueries = [
  "LLM fine-tuning best practices",
  "RAG implementation guide",
  "AI agent architecture patterns",
  "Context window limits comparison",
];

const mockResults = {
  executiveSummary:
    "Fine-tuning LLMs requires careful consideration of dataset quality, training parameters, and evaluation metrics. Modern approaches like LoRA and QLoRA have democratized fine-tuning for resource-constrained environments.",
  technicalDeepDive:
    "Key considerations for LLM fine-tuning:\n\n1. **Data Preparation**: Clean, diverse datasets with proper formatting (chat template) are essential. Quality over quantity - 1K well-annotated samples outperform 100K noisy ones.\n\n2. **Hyperparameter Selection**: Learning rate typically 1e-4 to 5e-5 with warmup. Epochs 1-3 max to avoid catastrophic forgetting. Batch size dependent on available memory.\n\n3. **Evaluation**: Use held-out validation set. Metrics include BLEU, ROUGE for generation tasks, and accuracy for classification.\n\n4. **Advanced Techniques**: LoRA reduces trainable parameters by 100x with minimal performance loss. QLoRA enables 4-bit quantization with near-fulletuning performance.",
  keyPapers: [
    { title: "LoRA: Low-Rank Adaptation", citation: "Hu et al. 2021" },
    { title: "QLoRA: Quantized LLMs", citation: "Dettmers et al. 2023" },
    { title: "Instruction Tuning", citation: "Wei et al. 2022" },
  ],
};

export const ResearchView: React.FC = () => {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSearching(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-heading text-white">Research</h2>
        <p className="text-slate-400 text-sm mt-1">Technical search with structured results</p>
      </div>

      {/* Search Bar */}
      <div className="glass-card p-6">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search technical topics..."
              className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={isSearching}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isSearching ? "Searching..." : "Search"}
          </button>
        </div>

        {/* Quick Query Chips */}
        <div className="flex flex-wrap gap-2 mt-4">
          {quickQueries.map((q) => (
            <button
              key={q}
              onClick={() => setQuery(q)}
              className="px-3 py-1.5 rounded-lg bg-slate-700/50 text-slate-400 text-sm hover:bg-slate-700 hover:text-white transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Executive Summary */}
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="text-lg font-semibold font-heading text-white mb-4">Executive Summary</h3>
          <p className="text-slate-300 leading-relaxed mb-6">{mockResults.executiveSummary}</p>

          <h4 className="text-md font-semibold text-white mb-3">Technical Deep Dive</h4>
          <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">
            {mockResults.technicalDeepDive}
          </div>
        </div>

        {/* Key Papers Sidebar */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Book className="text-blue-400" size={18} />
            <h3 className="text-lg font-semibold font-heading text-white">Key Papers</h3>
          </div>
          <div className="space-y-4">
            {mockResults.keyPapers.map((paper, idx) => (
              <a
                key={idx}
                href="#"
                className="block p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/30 transition-colors group"
              >
                <div className="flex items-start justify-between">
                  <FileText size={16} className="text-slate-400 mt-0.5" />
                  <ExternalLink
                    size={14}
                    className="text-slate-500 group-hover:text-blue-400 transition-colors"
                  />
                </div>
                <h4 className="font-medium text-white text-sm mt-2 group-hover:text-blue-400 transition-colors">
                  {paper.title}
                </h4>
                <span className="text-xs text-slate-500 mt-1 block">{paper.citation}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
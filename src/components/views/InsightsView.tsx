import React, { useState } from "react";
import { Send, DollarSign, Cpu, Target } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";

type LensType = "Economic" | "Technical" | "Strategic";

const mockReport = `## Market Analysis: AI Agents

### Executive Summary
The AI agent market is experiencing unprecedented growth, with enterprise adoption accelerating across all sectors. Key players are investing heavily in autonomous systems capable of multi-step reasoning and action execution.

### Key Findings

**Economic Impact**
- Global AI agent market valued at $5.4B in 2024, projected to reach $21B by 2028
- Enterprise customers report 40% reduction in operational costs after implementing AI agents
- New job categories emerging: Agent Orchestration Engineers, AI Ethics Auditors

**Technical Landscape**
- Context window competition intensifying: Gemini 1.5 Pro leads with 1M token context
- Multi-modal capabilities becoming standard across major providers
- Tool-use and function calling APIs maturing rapidly

**Strategic Considerations**
- Vertical-specific agents gaining traction in healthcare, finance, and legal sectors
- Regulatory frameworks evolving to address autonomous decision-making
- Integration with existing enterprise systems remains primary adoption barrier

### Recommendations
1. Pilot programs in customer service and data analysis workflows
2. Invest in agent orchestration infrastructure
3. Establish internal AI governance policies`;

export const InsightsView: React.FC = () => {
  const [topic, setTopic] = useState("");
  const [lens, setLens] = useState<LensType>("Economic");
  const [isGenerating, setIsGenerating] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleGenerate = async () => {
    if (!topic.trim()) {
      showToast("Please enter a topic", "warning");
      return;
    }
    setIsGenerating(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setReport(mockReport);
    setIsGenerating(false);
    showToast("Analysis complete!", "success");
  };

  const lensOptions: { id: LensType; icon: React.ElementType; label: string }[] = [
    { id: "Economic", icon: DollarSign, label: "Economic" },
    { id: "Technical", icon: Cpu, label: "Technical" },
    { id: "Strategic", icon: Target, label: "Strategic" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-heading text-white">AI Insights</h2>
        <p className="text-slate-400 text-sm mt-1">Generate market analysis with AI-powered insights</p>
      </div>

      {/* Input Section */}
      <div className="glass-card p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Topic for Analysis
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., AI Agents in Enterprise, LLM Pricing Trends..."
              className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Analysis Lens</label>
            <div className="flex gap-3">
              {lensOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.id}
                    onClick={() => setLens(option.id)}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all duration-200 ${
                      lens === option.id
                        ? "bg-gradient-to-r from-blue-600 to-violet-600 border-transparent text-white"
                        : "bg-slate-800/50 border-slate-700/50 text-slate-400 hover:bg-slate-700/50 hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                    <span className="font-medium">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Send size={18} />
                <span>Generate Analysis</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Report Display */}
      {report && (
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold font-heading text-white mb-4">Analysis Report</h3>
          <div className="prose prose-invert prose-slate max-w-none">
            <div className="text-slate-300 whitespace-pre-wrap leading-relaxed">{report}</div>
          </div>
        </div>
      )}
    </div>
  );
};
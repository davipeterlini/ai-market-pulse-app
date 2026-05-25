import React, { useState } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { ModelBenchmark, MarketSentiment } from "../../types";

const mockBenchmarkData: ModelBenchmark[] = [
  { name: "Gemini 1.5 Pro", mmlu: 89.4, math: 87.2, code: 91.1, contextWindow: "1M tokens", inputPrice: 1.25, outputPrice: 5.0 },
  { name: "GPT-4o", mmlu: 88.7, math: 85.4, code: 90.8, contextWindow: "128K tokens", inputPrice: 2.5, outputPrice: 10.0 },
  { name: "Claude 3.5", mmlu: 88.9, math: 88.1, code: 92.3, contextWindow: "200K tokens", inputPrice: 3.0, outputPrice: 15.0 },
  { name: "Llama 3.1", mmlu: 86.2, math: 83.5, code: 86.9, contextWindow: "128K tokens", inputPrice: 0.65, outputPrice: 2.75 },
  { name: "Mistral", mmlu: 84.8, math: 81.2, code: 84.5, contextWindow: "32K tokens", inputPrice: 0.25, outputPrice: 0.75 },
];

const mockSentiment: MarketSentiment = {
  score: 78,
  reason: "Strong enterprise adoption of AI agents, with 68% of Fortune 500 companies piloting multi-agent systems. Regulatory frameworks maturing in EU and US, reducing investment uncertainty."
};

const radarData = mockBenchmarkData.map((m) => ({
  model: m.name.split(" ")[0],
  MMLU: m.mmlu,
  Math: m.math,
  Code: m.code,
}));

const priceData = mockBenchmarkData.map((m) => ({
  model: m.name.split(" ")[0],
  Input: m.inputPrice,
  Output: m.outputPrice,
}));

export const DashboardView: React.FC = () => {
  const [sentiment] = useState<MarketSentiment>(mockSentiment);
  const [benchmarks] = useState<ModelBenchmark[]>(mockBenchmarkData);

  const getSentimentIcon = (score: number) => {
    if (score >= 70) return <TrendingUp className="w-5 h-5 text-green-400" />;
    if (score >= 40) return <Minus className="w-5 h-5 text-yellow-400" />;
    return <TrendingDown className="w-5 h-5 text-red-400" />;
  };

  const getSentimentColor = (score: number) => {
    if (score >= 70) return "from-green-500/20 to-emerald-500/20 border-green-500/30";
    if (score >= 40) return "from-yellow-500/20 to-orange-500/20 border-yellow-500/30";
    return "from-red-500/20 to-pink-500/20 border-red-500/30";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold font-heading text-white">Market Overview</h2>
        <p className="text-slate-400 text-sm mt-1">Real-time AI industry intelligence</p>
      </div>

      {/* Market Sentiment Gauge */}
      <div className={`glass-card p-6 bg-gradient-to-br ${getSentimentColor(sentiment.score)}`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Market Sentiment</h3>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-5xl font-bold font-heading text-white">{sentiment.score}</span>
              <span className="text-2xl font-bold text-slate-400">/100</span>
              {getSentimentIcon(sentiment.score)}
            </div>
          </div>
          <div className="max-w-md">
            <p className="text-slate-300 text-sm leading-relaxed">{sentiment.reason}</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold font-heading text-white mb-4">Model Performance Comparison</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="model" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#64748b" }} />
                <Radar name="MMLU" dataKey="MMLU" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                <Radar name="Math" dataKey="Math" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                <Radar name="Code" dataKey="Code" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.3} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-xs text-slate-400">MMLU</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-violet-500" />
              <span className="text-xs text-slate-400">Math</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-cyan-500" />
              <span className="text-xs text-slate-400">Code</span>
            </div>
          </div>
        </div>

        {/* Price Chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold font-heading text-white mb-4">Pricing per 1M Tokens</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priceData} layout="vertical">
                <XAxis type="number" tick={{ fill: "#64748b" }} />
                <YAxis dataKey="model" type="category" tick={{ fill: "#94a3b8", fontSize: 12 }} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                  formatter={(value: number) => `$${value}`}
                />
                <Bar dataKey="Input" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Input" />
                <Bar dataKey="Output" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="Output" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Benchmark Table */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold font-heading text-white mb-4">AI Model Benchmarks</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-slate-400 border-b border-slate-700/50">
                <th className="pb-3 font-medium">Model</th>
                <th className="pb-3 font-medium text-center">MMLU</th>
                <th className="pb-3 font-medium text-center">Math</th>
                <th className="pb-3 font-medium text-center">Code</th>
                <th className="pb-3 font-medium text-center">Context Window</th>
                <th className="pb-3 font-medium text-right">Input / Output</th>
              </tr>
            </thead>
            <tbody>
              {benchmarks.map((model, idx) => (
                <tr key={idx} className="border-b border-slate-700/30 hover:bg-white/[0.02]">
                  <td className="py-3 text-white font-medium">{model.name}</td>
                  <td className="py-3 text-center text-slate-300">{model.mmlu}</td>
                  <td className="py-3 text-center text-slate-300">{model.math}</td>
                  <td className="py-3 text-center text-slate-300">{model.code}</td>
                  <td className="py-3 text-center text-slate-400 text-sm">{model.contextWindow}</td>
                  <td className="py-3 text-right text-slate-400 text-sm">
                    ${model.inputPrice} / ${model.outputPrice}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
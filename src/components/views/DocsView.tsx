import React, { useState } from "react";
import { Folder, File, Github, Eye, EyeOff, Lock } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";

export const DocsView: React.FC = () => {
  const [repoInput, setRepoInput] = useState("");
  const [token, setToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [currentPath, setCurrentPath] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  const mockFolders = [
    { name: "src", type: "folder" },
    { name: "docs", type: "folder" },
    { name: "README.md", type: "file" },
    { name: "LICENSE", type: "file" },
  ];

  const mockFiles: Record<string, string[]> = {
    "": ["src", "docs", "README.md", "LICENSE"],
    "src": ["index.tsx", "App.tsx", "types.ts"],
    "docs": ["installation.md", "usage.md", "api.md"],
  };

  const handleBrowse = async () => {
    if (!repoInput.trim()) {
      showToast("Please enter owner/repo", "warning");
      return;
    }
    if (!/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+$/.test(repoInput)) {
      showToast("Invalid format. Use owner/repo", "error");
      return;
    }
    setIsLoading(true);
    setCurrentPath("");
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsLoading(false);
    showToast("Repository loaded!", "success");
  };

  const handleNavigate = (item: string) => {
    const newPath = currentPath ? `${currentPath}/${item}` : item;
    if (mockFiles[newPath]) {
      setCurrentPath(newPath);
    }
  };

  const handleBack = () => {
    const parts = currentPath.split("/");
    parts.pop();
    setCurrentPath(parts.join("/"));
  };

  const handleFileClick = (file: string) => {
    showToast(`Opening ${file}...`, "info");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-heading text-white">GitHub Docs</h2>
        <p className="text-slate-400 text-sm mt-1">Browse repository documentation</p>
      </div>

      {/* Repository Input */}
      <div className="glass-card p-6">
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Repository (owner/repo)
            </label>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Github className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  value={repoInput}
                  onChange={(e) => setRepoInput(e.target.value)}
                  placeholder="e.g., facebook/react"
                  className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
              <button
                onClick={handleBrowse}
                disabled={isLoading}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isLoading ? "Loading..." : "Browse"}
              </button>
            </div>
          </div>

          {/* Token Input */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              <Lock size={14} className="inline mr-1" />
              Personal Access Token (for private repos)
            </label>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <input
                  type={showToken ? "text" : "password"}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="ghp_..."
                  className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
              <button
                onClick={() => setShowToken(!showToken)}
                className="px-4 py-3 bg-slate-700/50 rounded-xl text-slate-400 hover:text-white transition-colors"
              >
                {showToken ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* File Browser */}
      <div className="glass-card p-6 min-h-[400px]">
        {currentPath && (
          <button
            onClick={handleBack}
            className="mb-4 px-3 py-1.5 rounded-lg bg-slate-700/50 text-slate-400 hover:text-white transition-colors text-sm"
          >
            Back
          </button>
        )}

        <div className="text-sm text-slate-400 mb-4">
          {repoInput || "No repository selected"} {currentPath && `/ ${currentPath}`}
        </div>

        <div className="space-y-1">
          {mockFolders.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleNavigate(item.name)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-700/50 transition-colors text-left group"
            >
              {item.type === "folder" ? (
                <Folder size={18} className="text-blue-400" />
              ) : (
                <File size={18} className="text-slate-400" />
              )}
              <span className="text-white group-hover:text-blue-400 transition-colors">
                {item.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
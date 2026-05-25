import React from "react";
import {
  LayoutDashboard,
  Lightbulb,
  GraduationCap,
  Github,
  Brain,
  Search,
  FileText,
  Settings,
} from "lucide-react";
import type { ViewType } from "../../types";

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const navItems: { id: ViewType; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "insights", label: "Insights", icon: Lightbulb },
  { id: "learning", label: "Learning", icon: GraduationCap },
  { id: "github", label: "GitHub", icon: Github },
  { id: "deep-learning", label: "Deep Learning", icon: Brain },
  { id: "research", label: "Research", icon: Search },
  { id: "docs", label: "Docs", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  return (
    <aside className="w-16 md:w-56 bg-slate-800/30 border-r border-slate-700/30 flex flex-col flex-shrink-0 backdrop-blur-xl">
      <div className="p-4 border-b border-slate-700/30">
        <span className="hidden md:block font-bold font-heading text-white text-lg">
          AI Market Pulse
        </span>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                currentView === item.id
                  ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-500/20"
                  : "text-slate-400 hover:bg-slate-700/50 hover:text-white"
              }`}
            >
              <Icon size={18} className={currentView === item.id ? "text-white" : ""} />
              <span className="hidden md:block">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
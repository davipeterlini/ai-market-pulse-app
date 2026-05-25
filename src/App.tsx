import React, { useState, lazy, Suspense } from "react";
import { Header } from "./components/layout/Header";
import { Sidebar } from "./components/layout/Sidebar";
import { LoginScreen } from "./components/auth/LoginScreen";
import { useAuth } from "./contexts/AuthContext";
import type { ViewType } from "./types";

const DashboardView = lazy(() =>
  import("./components/views/DashboardView").then((m) => ({ default: m.DashboardView }))
);
const InsightsView = lazy(() =>
  import("./components/views/InsightsView").then((m) => ({ default: m.InsightsView }))
);
const LearningView = lazy(() =>
  import("./components/views/LearningView").then((m) => ({ default: m.LearningView }))
);
const GitHubView = lazy(() =>
  import("./components/views/GitHubView").then((m) => ({ default: m.GitHubView }))
);
const DeepLearningView = lazy(() =>
  import("./components/views/DeepLearningView").then((m) => ({ default: m.DeepLearningView }))
);
const ResearchView = lazy(() =>
  import("./components/views/ResearchView").then((m) => ({ default: m.ResearchView }))
);
const DocsView = lazy(() =>
  import("./components/views/DocsView").then((m) => ({ default: m.DocsView }))
);
const SettingsView = lazy(() =>
  import("./components/views/SettingsView").then((m) => ({ default: m.SettingsView }))
);

const App: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState<ViewType>("dashboard");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <div className="flex h-screen bg-slate-900 text-white overflow-hidden">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-full">
                <div className="animate-pulse text-slate-400">Loading...</div>
              </div>
            }
          >
            {currentView === "dashboard" && <DashboardView />}
            {currentView === "insights" && <InsightsView />}
            {currentView === "learning" && <LearningView />}
            {currentView === "github" && <GitHubView />}
            {currentView === "deep-learning" && <DeepLearningView />}
            {currentView === "research" && <ResearchView />}
            {currentView === "docs" && <DocsView />}
            {currentView === "settings" && <SettingsView />}
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default App;
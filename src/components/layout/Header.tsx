import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Activity } from "lucide-react";

export const Header: React.FC = () => {
  const { user, signOut } = useAuth();

  return (
    <header className="h-14 bg-slate-800/50 border-b border-slate-700/50 flex items-center px-6 justify-between flex-shrink-0 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
          <Activity className="w-4 h-4 text-white" />
        </div>
        <h1 className="text-lg font-semibold font-heading text-white">AI Market Pulse</h1>
      </div>
      {user && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            {user.avatar && (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full border border-slate-600"
              />
            )}
            <span className="text-sm text-slate-400 hidden sm:block">{user.email}</span>
          </div>
          <button
            onClick={signOut}
            className="text-sm text-slate-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-slate-700/50 transition-colors"
          >
            Sair
          </button>
        </div>
      )}
    </header>
  );
};
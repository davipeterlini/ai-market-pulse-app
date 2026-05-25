import React from "react";
import { useAuth } from "../../contexts/AuthContext";

export const SettingsView: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-heading text-white">Settings</h2>
        <p className="text-slate-400 text-sm mt-1">Manage your preferences</p>
      </div>

      {/* Profile Section */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold font-heading text-white mb-4">Profile</h3>
        {user && (
          <div className="flex items-center gap-4">
            {user.avatar && (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-16 h-16 rounded-full border-2 border-slate-600"
              />
            )}
            <div>
              <p className="text-white font-medium">{user.name}</p>
              <p className="text-slate-400 text-sm">{user.email}</p>
              <p className="text-slate-500 text-xs mt-1">ID: {user.id}</p>
            </div>
          </div>
        )}
      </div>

      {/* Preferences */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold font-heading text-white mb-4">Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-slate-700/50">
            <div>
              <p className="text-white">Dark Mode</p>
              <p className="text-slate-400 text-sm">Use dark theme</p>
            </div>
            <div className="w-12 h-6 rounded-full bg-blue-600 relative">
              <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white transition-transform" />
            </div>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-slate-700/50">
            <div>
              <p className="text-white">Notifications</p>
              <p className="text-slate-400 text-sm">Receive email updates</p>
            </div>
            <div className="w-12 h-6 rounded-full bg-slate-600 relative">
              <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold font-heading text-white mb-4">About</h3>
        <div className="space-y-2 text-sm">
          <p className="text-slate-400">
            <span className="text-slate-300">Version:</span> 0.1.0
          </p>
          <p className="text-slate-400">
            <span className="text-slate-300">Build:</span> 2024.03.15
          </p>
          <p className="text-slate-400">
            <span className="text-slate-300">Environment:</span> production
          </p>
        </div>
      </div>
    </div>
  );
};
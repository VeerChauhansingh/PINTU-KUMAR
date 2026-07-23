import React from 'react';
import {
  Bell,
  Mic,
  Plus,
  RefreshCw,
  Wifi,
  WifiOff,
  Calendar as CalendarIcon,
  Bot,
  LayoutGrid,
  CheckCircle2,
  Clock,
  History,
  AlertTriangle,
} from 'lucide-react';
import { SyncStatus } from '../types';

interface NavbarProps {
  activeTab: 'dashboard' | 'calendar' | 'assistant' | 'widgets' | 'history';
  setActiveTab: (tab: 'dashboard' | 'calendar' | 'assistant' | 'widgets' | 'history') => void;
  syncStatus: SyncStatus;
  onSync: () => void;
  onOpenVoiceModal: () => void;
  onOpenNewReminderModal: () => void;
  missedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  syncStatus,
  onSync,
  onOpenVoiceModal,
  onOpenNewReminderModal,
  missedCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Bell className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold tracking-tight text-white">Smart AI Reminders</h1>
                <span className="px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                  AI Powered
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Voice & Natural Language Intelligent Alert Platform
              </p>
            </div>
          </div>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Reminders</span>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'calendar'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Calendar</span>
            </button>

            <button
              onClick={() => setActiveTab('assistant')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'assistant'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Bot className="w-4 h-4 text-emerald-400" />
              <span>AI Assistant</span>
            </button>

            <button
              onClick={() => setActiveTab('widgets')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'widgets'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Widgets</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`relative flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              <span>History</span>
              {missedCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 text-[10px] font-bold bg-amber-500 text-slate-900 rounded-full animate-bounce">
                  {missedCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Sync Button */}
            <button
              onClick={onSync}
              title={syncStatus.statusText}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors border border-slate-700"
            >
              {syncStatus.isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
              )}
              <RefreshCw className="w-3 h-3 text-slate-400 hover:rotate-180 transition-transform duration-500" />
              <span className="hidden lg:inline">{syncStatus.isOnline ? 'Cloud Synced' : 'Offline'}</span>
            </button>

            {/* Natural Voice Button */}
            <button
              onClick={onOpenVoiceModal}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-md shadow-purple-900/30 transition-all transform active:scale-95"
            >
              <Mic className="w-4 h-4 text-white animate-pulse" />
              <span className="font-semibold">Voice Add</span>
            </button>

            {/* New Reminder Button */}
            <button
              onClick={onOpenNewReminderModal}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-900/30 transition-all transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Reminder</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center space-y-1 py-1 px-2 rounded-md ${
              activeTab === 'dashboard' ? 'text-indigo-400 font-bold' : 'text-slate-400'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Tasks</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex flex-col items-center space-y-1 py-1 px-2 rounded-md ${
              activeTab === 'calendar' ? 'text-indigo-400 font-bold' : 'text-slate-400'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Calendar</span>
          </button>

          <button
            onClick={() => setActiveTab('assistant')}
            className={`flex flex-col items-center space-y-1 py-1 px-2 rounded-md ${
              activeTab === 'assistant' ? 'text-indigo-400 font-bold' : 'text-slate-400'
            }`}
          >
            <Bot className="w-4 h-4 text-emerald-400" />
            <span>AI Bot</span>
          </button>

          <button
            onClick={() => setActiveTab('widgets')}
            className={`flex flex-col items-center space-y-1 py-1 px-2 rounded-md ${
              activeTab === 'widgets' ? 'text-indigo-400 font-bold' : 'text-slate-400'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Widgets</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center space-y-1 py-1 px-2 rounded-md ${
              activeTab === 'history' ? 'text-indigo-400 font-bold' : 'text-slate-400'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Logs</span>
          </button>
        </div>
      </div>
    </header>
  );
};

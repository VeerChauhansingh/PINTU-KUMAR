import React, { useState } from 'react';
import {
  LayoutGrid,
  Clock,
  Mic,
  AlertTriangle,
  CheckCircle2,
  Bell,
  Sparkles,
  Smartphone,
  Plus,
  Sliders,
  Check,
} from 'lucide-react';
import { Reminder, WidgetConfig } from '../types';
import { getStoredWidgets, saveStoredWidgets } from '../utils/storage';

interface WidgetsPanelProps {
  reminders: Reminder[];
  onOpenVoiceModal: () => void;
  onOpenNewReminderModal: () => void;
}

export const WidgetsPanel: React.FC<WidgetsPanelProps> = ({
  reminders,
  onOpenVoiceModal,
  onOpenNewReminderModal,
}) => {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(() => getStoredWidgets());

  const handleToggleWidget = (id: string) => {
    const updated = widgets.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w));
    setWidgets(updated);
    saveStoredWidgets(updated);
  };

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const todayReminders = reminders.filter((r) => r.date === todayStr && !r.completed);
  const overdueReminders = reminders.filter(
    (r) => !r.completed && new Date(`${r.date}T${r.time}`) < now
  );

  const sortedUpcoming = [...reminders]
    .filter((r) => !r.completed && new Date(`${r.date}T${r.time}`) >= now)
    .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());

  const nextAlarm = sortedUpcoming[0];

  // Category counts
  const categoryCounts: Record<string, number> = {};
  reminders.forEach((r) => {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <span>Home Screen Reminder Widgets</span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-500/20 text-purple-300 rounded-full border border-purple-500/30">
                Interactive Preview
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Customize widgets for your phone or desktop home screen.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Smartphone className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-300 font-medium">Mobile & Desktop Sync Enabled</span>
        </div>
      </div>

      {/* Widget Customizer Toggle Row */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white">
        <div className="flex items-center space-x-2 pb-3 border-b border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-400">
          <Sliders className="w-4 h-4 text-indigo-400" />
          <span>Enable / Disable Active Home Screen Widgets</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-3">
          {widgets.map((w) => (
            <button
              key={w.id}
              onClick={() => handleToggleWidget(w.id)}
              className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all flex items-center justify-between ${
                w.enabled
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                  : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}
            >
              <span className="truncate">{w.title}</span>
              {w.enabled && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 ml-1" />}
            </button>
          ))}
        </div>
      </div>

      {/* Live Widget Previews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Widget 1: Today's Overview */}
        {widgets.find((w) => w.type === 'today_overview')?.enabled && (
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/40 rounded-3xl p-5 shadow-2xl text-white relative overflow-hidden group">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  Today's Reminders
                </span>
              </div>
              <span className="text-xs font-black bg-indigo-500/30 px-2 py-0.5 rounded-full border border-indigo-500/40">
                {todayReminders.length} Pending
              </span>
            </div>

            {todayReminders.length > 0 ? (
              <div className="space-y-2 my-3">
                {todayReminders.slice(0, 3).map((r) => (
                  <div
                    key={r.id}
                    className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs flex items-center justify-between"
                  >
                    <span className="font-semibold text-slate-200 truncate pr-2">{r.title}</span>
                    <span className="text-[10px] text-indigo-300 font-mono bg-indigo-500/10 px-1.5 py-0.5 rounded shrink-0">
                      {r.time}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                All done for today! 🎉
              </div>
            )}

            <p className="text-[10px] text-slate-500 text-right mt-2">Widget Size: Medium 2x2</p>
          </div>
        )}

        {/* Widget 2: Quick Voice Add Widget */}
        {widgets.find((w) => w.type === 'quick_voice')?.enabled && (
          <div className="bg-gradient-to-br from-purple-950 via-slate-900 to-slate-950 border border-purple-500/40 rounded-3xl p-5 shadow-2xl text-white flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center space-x-1">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Voice AI Assistant</span>
              </span>
              <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30">
                1-Tap Mic
              </span>
            </div>

            <div className="my-4 text-center">
              <p className="text-xs text-slate-300 mb-3">
                Speak naturally to add any date, time, meeting or EMI reminder.
              </p>
              <button
                onClick={onOpenVoiceModal}
                className="mx-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xs shadow-xl shadow-purple-950/50 flex items-center space-x-2 transform active:scale-95 transition-all"
              >
                <Mic className="w-4 h-4 animate-pulse" />
                <span>Tap to Speak Voice Reminder</span>
              </button>
            </div>

            <p className="text-[10px] text-slate-500 text-right">Widget Size: Small 2x1</p>
          </div>
        )}

        {/* Widget 3: Next Alarm Countdown */}
        {widgets.find((w) => w.type === 'next_alarm')?.enabled && (
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-emerald-500/40 rounded-3xl p-5 shadow-2xl text-white">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-1">
                <Bell className="w-4 h-4" />
                <span>Next Upcoming Alarm</span>
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                Active Ringer
              </span>
            </div>

            {nextAlarm ? (
              <div className="my-3 space-y-2">
                <h4 className="text-sm font-extrabold text-white leading-snug">{nextAlarm.title}</h4>
                <div className="flex items-center space-x-2 text-xs text-slate-300">
                  <span className="bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/30">
                    {nextAlarm.date} @ {nextAlarm.time}
                  </span>
                  <span className="text-slate-400">({nextAlarm.category})</span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                No upcoming alarms scheduled.
              </div>
            )}

            <p className="text-[10px] text-slate-500 text-right mt-2">Widget Size: Medium 2x2</p>
          </div>
        )}

        {/* Widget 4: Overdue Task Counter */}
        {widgets.find((w) => w.type === 'overdue_counter')?.enabled && (
          <div className="bg-gradient-to-br from-amber-950/80 via-slate-900 to-slate-950 border border-amber-500/40 rounded-3xl p-5 shadow-2xl text-white flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center space-x-1">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Overdue Tasks</span>
              </span>
              <span className="text-xs font-black bg-amber-500/30 px-2 py-0.5 rounded-full text-amber-200 border border-amber-500/40">
                {overdueReminders.length} Missed
              </span>
            </div>

            <div className="my-4 text-center">
              <span className="text-4xl font-black text-amber-400">{overdueReminders.length}</span>
              <p className="text-xs text-slate-300 mt-1">Pending items past scheduled time</p>
            </div>

            <p className="text-[10px] text-slate-500 text-right">Widget Size: Small 2x1</p>
          </div>
        )}

        {/* Widget 5: Category Breakdown */}
        {widgets.find((w) => w.type === 'category_breakdown')?.enabled && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl text-white col-span-1 md:col-span-2 lg:col-span-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-3">
              Categories Distribution
            </span>

            <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin">
              {Object.entries(categoryCounts).map(([cat, count]) => (
                <div key={cat} className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">{cat}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${Math.min(100, (count / reminders.length) * 100)}%` }}
                      />
                    </div>
                    <span className="font-bold text-slate-200 w-4 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-[10px] text-slate-500 text-right mt-3">Widget Size: Large 4x2</p>
          </div>
        )}
      </div>
    </div>
  );
};

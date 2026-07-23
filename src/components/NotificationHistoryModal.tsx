import React, { useState } from 'react';
import {
  History,
  Trash2,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Moon,
  Bell,
  X,
} from 'lucide-react';
import { NotificationLog } from '../types';
import { getNotificationLogs } from '../utils/storage';

interface NotificationHistoryModalProps {
  onClearHistory: () => void;
}

export const NotificationHistoryModal: React.FC<NotificationHistoryModalProps> = ({
  onClearHistory,
}) => {
  const [logs, setLogs] = useState<NotificationLog[]>(() => getNotificationLogs());
  const [filterType, setFilterType] = useState<string>('all');

  const filteredLogs = logs.filter((log) => {
    if (filterType === 'all') return true;
    return log.eventType === filterType;
  });

  const handleClear = () => {
    localStorage.removeItem('smart_ai_reminder_logs_v1');
    setLogs([]);
    onClearHistory();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <span>Notification Alert History</span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-300 rounded-full border border-amber-500/30">
                Audit Trail
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Complete history log of all alarm triggers, snoozed events, missed alerts & completions.
            </p>
          </div>
        </div>

        {logs.length > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-900/40 text-slate-300 hover:text-rose-300 border border-slate-700 text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History Log</span>
          </button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex items-center space-x-2 text-xs">
        {['all', 'triggered', 'snoozed', 'completed', 'missed'].map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-3 py-1.5 rounded-xl capitalize font-semibold transition-colors ${
              filterType === type
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* History Log List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl text-white space-y-3">
        {filteredLogs.length > 0 ? (
          <div className="space-y-3">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl text-xs flex items-start justify-between gap-3 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-start space-x-3">
                  <div className="mt-0.5">
                    {log.eventType === 'triggered' && (
                      <Bell className="w-4 h-4 text-indigo-400" />
                    )}
                    {log.eventType === 'snoozed' && (
                      <Moon className="w-4 h-4 text-blue-400" />
                    )}
                    {log.eventType === 'completed' && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    )}
                    {log.eventType === 'missed' && (
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-200">{log.title}</span>
                      <span className="px-2 py-0.2 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300">
                        {log.category}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 mt-1">
                      Event: <span className="capitalize font-semibold text-slate-300">{log.eventType}</span>
                      {log.note ? ` • ${log.note}` : ''}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 shrink-0 text-right">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  <div className="text-[9px]">{new Date(log.timestamp).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500 space-y-2">
            <History className="w-8 h-8 mx-auto text-slate-600" />
            <p className="text-xs">No notification event logs recorded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

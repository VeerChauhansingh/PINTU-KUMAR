import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Calendar,
  Clock,
  Repeat,
  User,
  MapPin,
  DollarSign,
  Volume2,
  ExternalLink,
  MoreVertical,
  Edit2,
  Trash2,
  Moon,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { Reminder, SnoozeDuration } from '../types';
import { playNotificationSound } from '../utils/audio';
import { getGoogleCalendarUrl, downloadIcsFile } from '../utils/calendar';

interface ReminderCardProps {
  reminder: Reminder;
  onToggleComplete: (id: string) => void;
  onEdit: (reminder: Reminder) => void;
  onDelete: (id: string) => void;
  onSnooze: (id: string, minutes: SnoozeDuration) => void;
  onTestAlarm: (reminder: Reminder) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Birthday: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  Anniversary: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  Meeting: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  Medicine: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  EMI: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'Loan EMI': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'Insurance Renewal': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  'GST Return': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  'ITR Filing': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  'Rent Collection': 'bg-teal-500/20 text-teal-300 border-teal-500/30',
  'Customer Follow-up': 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  'Business Task': 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

export const ReminderCard: React.FC<ReminderCardProps> = ({
  reminder,
  onToggleComplete,
  onEdit,
  onDelete,
  onSnooze,
  onTestAlarm,
}) => {
  const [showSnoozeMenu, setShowSnoozeMenu] = useState(false);

  const categoryStyle =
    CATEGORY_COLORS[reminder.category] || 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';

  const isOverdue =
    !reminder.completed &&
    new Date(`${reminder.date}T${reminder.time}`) < new Date();

  return (
    <div
      className={`relative rounded-2xl border transition-all p-4 sm:p-5 shadow-lg ${
        reminder.completed
          ? 'bg-slate-900/60 border-slate-800/80 opacity-75'
          : isOverdue
          ? 'bg-slate-900 border-amber-500/40 shadow-amber-950/20'
          : 'bg-slate-900 border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Top Bar: Category Pill, Status Badges & Quick Action Controls */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${categoryStyle}`}
          >
            {reminder.category}
          </span>

          {reminder.completed && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Completed</span>
            </span>
          )}

          {isOverdue && !reminder.completed && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center space-x-1 animate-pulse">
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              <span>Overdue</span>
            </span>
          )}

          {reminder.snoozedUntil && new Date(reminder.snoozedUntil) > new Date() && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center space-x-1">
              <Moon className="w-3 h-3 text-blue-400" />
              <span>Snoozed</span>
            </span>
          )}
        </div>

        {/* Action icons dropdown / buttons */}
        <div className="flex items-center space-x-1 text-slate-400">
          <button
            onClick={() => onTestAlarm(reminder)}
            title="Test Trigger Alarm"
            className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-indigo-400 transition-colors"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          {/* Snooze Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowSnoozeMenu(!showSnoozeMenu)}
              title="Snooze Reminder"
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-blue-400 transition-colors"
            >
              <Moon className="w-4 h-4" />
            </button>

            {showSnoozeMenu && (
              <div className="absolute right-0 top-8 z-20 w-36 bg-slate-950 border border-slate-800 rounded-xl shadow-xl p-1.5 text-xs text-slate-200">
                <p className="px-2 py-1 text-[10px] font-semibold text-slate-500 uppercase">
                  Snooze For
                </p>
                {[5, 10, 15, 30, 60].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => {
                      onSnooze(reminder.id, mins as SnoozeDuration);
                      setShowSnoozeMenu(false);
                    }}
                    className="w-full text-left px-2 py-1 rounded hover:bg-slate-800 hover:text-white"
                  >
                    {mins} Minutes
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => onEdit(reminder)}
            title="Edit Reminder"
            className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDelete(reminder.id)}
            title="Delete Reminder"
            className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-rose-400 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Checkbox + Task Title */}
      <div className="flex items-start space-x-3 my-2">
        <button
          onClick={() => onToggleComplete(reminder.id)}
          className="mt-0.5 text-slate-400 hover:text-emerald-400 transition-colors"
        >
          {reminder.completed ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
          ) : (
            <Circle className="w-6 h-6 text-slate-500 hover:text-emerald-400 shrink-0" />
          )}
        </button>

        <div className="flex-1">
          <h3
            className={`text-base font-bold leading-snug text-white ${
              reminder.completed ? 'line-through text-slate-400' : ''
            }`}
          >
            {reminder.title}
          </h3>

          {/* Date, Time & Recurrence Info Row */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
            <span className="flex items-center space-x-1 font-medium text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>{reminder.date}</span>
            </span>

            <span className="flex items-center space-x-1 font-medium text-slate-300">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>{reminder.time}</span>
            </span>

            {reminder.recurrence !== 'none' && (
              <span className="flex items-center space-x-1 text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20 capitalize">
                <Repeat className="w-3 h-3 text-purple-400" />
                <span>{reminder.recurrenceDetail || reminder.recurrence}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Metadata Detail Badges */}
      {(reminder.person || reminder.place || reminder.amount || reminder.notes) && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {reminder.person && (
            <div className="flex items-center space-x-1.5 text-slate-300">
              <User className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-slate-400">Person:</span>
              <span className="font-semibold text-slate-200 truncate">{reminder.person}</span>
            </div>
          )}

          {reminder.place && (
            <div className="flex items-center space-x-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="text-slate-400">Location:</span>
              <span className="font-semibold text-slate-200 truncate">{reminder.place}</span>
            </div>
          )}

          {reminder.amount && (
            <div className="flex items-center space-x-1.5 text-emerald-300 font-bold">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="text-slate-400 font-normal">Amount:</span>
              <span>₹{reminder.amount.toLocaleString()}</span>
            </div>
          )}

          {reminder.notes && (
            <div className="col-span-1 sm:col-span-2 flex items-start space-x-1.5 text-slate-400 text-[11px] bg-slate-950/60 p-2 rounded-lg border border-slate-800">
              <FileText className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
              <span className="line-clamp-2">{reminder.notes}</span>
            </div>
          )}
        </div>
      )}

      {/* Footer: Calendar Sync Export Links */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
        <span className="text-slate-500 capitalize">Sound: {reminder.sound.replace('_', ' ')}</span>

        <div className="flex items-center space-x-3">
          <a
            href={getGoogleCalendarUrl(reminder)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Google Calendar Sync</span>
          </a>

          <button
            onClick={() => downloadIcsFile(reminder)}
            className="text-slate-400 hover:text-slate-200 underline"
          >
            Export .ics
          </button>
        </div>
      </div>
    </div>
  );
};

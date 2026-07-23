import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Plus,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Reminder, SnoozeDuration } from '../types';
import { ReminderCard } from './ReminderCard';

interface CalendarViewProps {
  reminders: Reminder[];
  onToggleComplete: (id: string) => void;
  onEdit: (reminder: Reminder) => void;
  onDelete: (id: string) => void;
  onSnooze: (id: string, minutes: SnoozeDuration) => void;
  onTestAlarm: (reminder: Reminder) => void;
  onOpenNewReminderModal: (dateString?: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  reminders,
  onToggleComplete,
  onEdit,
  onDelete,
  onSnooze,
  onTestAlarm,
  onOpenNewReminderModal,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDateStr(today.toISOString().split('T')[0]);
  };

  // Days matrix for current month
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay(); // 0 = Sun, 1 = Mon...

    const prevMonthLastDay = new Date(year, month, 0).getDate();

    const days: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];

    // Padding for previous month
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const pDay = prevMonthLastDay - i;
      const prevDate = new Date(year, month - 1, pDay);
      const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
      const dateStr = `${prevDate.getFullYear()}-${pad(prevDate.getMonth() + 1)}-${pad(pDay)}`;
      days.push({ dateStr, dayNum: pDay, isCurrentMonth: false });
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
      const dateStr = `${year}-${pad(month + 1)}-${pad(d)}`;
      days.push({ dateStr, dayNum: d, isCurrentMonth: true });
    }

    // Padding for next month to complete 35 or 42 grid cells
    const remaining = (7 - (days.length % 7)) % 7;
    for (let n = 1; n <= remaining; n++) {
      const nextDate = new Date(year, month + 1, n);
      const pad = (num: number) => (num < 10 ? '0' + num : '' + num);
      const dateStr = `${nextDate.getFullYear()}-${pad(nextDate.getMonth() + 1)}-${pad(n)}`;
      days.push({ dateStr, dayNum: n, isCurrentMonth: false });
    }

    return days;
  }, [year, month]);

  // Group reminders by date string (YYYY-MM-DD)
  const remindersByDate = useMemo(() => {
    const map: Record<string, Reminder[]> = {};
    reminders.forEach((r) => {
      if (!map[r.date]) map[r.date] = [];
      map[r.date].push(r);
    });
    return map;
  }, [reminders]);

  // Agenda for selected date
  const selectedDateAgenda = useMemo(() => {
    return (remindersByDate[selectedDateStr] || []).sort(
      (a, b) => a.time.localeCompare(b.time)
    );
  }, [remindersByDate, selectedDateStr]);

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Month Calendar Grid (8 cols) */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-white space-y-4">
        {/* Calendar Header Controls */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <CalendarIcon className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">{monthName}</h2>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleToday}
              className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors"
            >
              Today
            </button>
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Row */}
        <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-400 uppercase tracking-wider py-1">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Calendar Day Cells Matrix */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((dayItem, idx) => {
            const dayReminders = remindersByDate[dayItem.dateStr] || [];
            const isSelected = selectedDateStr === dayItem.dateStr;
            const isToday = dayItem.dateStr === new Date().toISOString().split('T')[0];

            return (
              <button
                key={idx}
                onClick={() => setSelectedDateStr(dayItem.dateStr)}
                className={`min-h-[64px] p-1.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'bg-indigo-600/30 border-indigo-500 ring-2 ring-indigo-500/40 text-white'
                    : isToday
                    ? 'bg-slate-800/90 border-slate-600 text-white'
                    : dayItem.isCurrentMonth
                    ? 'bg-slate-950 border-slate-800/80 hover:bg-slate-800 text-slate-300'
                    : 'bg-slate-950/40 border-slate-900 text-slate-600 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-bold ${
                      isToday
                        ? 'w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]'
                        : ''
                    }`}
                  >
                    {dayItem.dayNum}
                  </span>

                  {dayReminders.length > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-500/30 text-indigo-300 border border-indigo-500/40">
                      {dayReminders.length}
                    </span>
                  )}
                </div>

                {/* Reminder Event Badges Preview */}
                <div className="space-y-0.5 overflow-hidden">
                  {dayReminders.slice(0, 2).map((r) => (
                    <div
                      key={r.id}
                      className={`text-[9px] truncate px-1 rounded ${
                        r.completed
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-900'
                          : 'bg-indigo-950 text-indigo-200 border border-indigo-800'
                      }`}
                    >
                      {r.time} {r.title}
                    </div>
                  ))}
                  {dayReminders.length > 2 && (
                    <div className="text-[9px] text-slate-400 font-semibold pl-1">
                      +{dayReminders.length - 2} more
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Agenda Panel (5 cols) */}
      <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-white space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">Daily Agenda</h3>
            <p className="text-xs text-slate-400">{selectedDateStr}</p>
          </div>

          <button
            onClick={() => onOpenNewReminderModal(selectedDateStr)}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add For Date</span>
          </button>
        </div>

        {/* Agenda Cards */}
        {selectedDateAgenda.length > 0 ? (
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {selectedDateAgenda.map((reminder) => (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
                onSnooze={onSnooze}
                onTestAlarm={onTestAlarm}
              />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500 space-y-3">
            <Clock className="w-10 h-10 mx-auto text-slate-600" />
            <p className="text-xs">No reminders scheduled for {selectedDateStr}.</p>
            <button
              onClick={() => onOpenNewReminderModal(selectedDateStr)}
              className="text-xs text-indigo-400 font-semibold hover:underline"
            >
              + Add a new reminder for this date
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

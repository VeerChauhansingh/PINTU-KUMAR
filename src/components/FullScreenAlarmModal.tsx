import React, { useEffect } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Volume2,
  VolumeX,
  User,
  MapPin,
  DollarSign,
  AlertOctagon,
  Sparkles,
} from 'lucide-react';
import { Reminder, SnoozeDuration } from '../types';
import { activeAlarmRinger, speakReminderTitle } from '../utils/audio';

interface FullScreenAlarmModalProps {
  activeReminder: Reminder | null;
  onSnooze: (reminderId: string, minutes: SnoozeDuration) => void;
  onMarkDone: (reminderId: string) => void;
  onClose: () => void;
}

const SNOOZE_OPTIONS: SnoozeDuration[] = [5, 10, 15, 30, 60];

export const FullScreenAlarmModal: React.FC<FullScreenAlarmModalProps> = ({
  activeReminder,
  onSnooze,
  onMarkDone,
  onClose,
}) => {
  useEffect(() => {
    if (activeReminder) {
      // Start continuous alarm ringer
      activeAlarmRinger.start(
        activeReminder.sound,
        activeReminder.title,
        activeReminder.vibration
      );
    }
    return () => {
      activeAlarmRinger.stop();
    };
  }, [activeReminder]);

  if (!activeReminder) return null;

  const handleSnooze = (minutes: SnoozeDuration) => {
    activeAlarmRinger.stop();
    onSnooze(activeReminder.id, minutes);
    onClose();
  };

  const handleMarkDone = () => {
    activeAlarmRinger.stop();
    onMarkDone(activeReminder.id);
    onClose();
  };

  const handleSpeakAloud = () => {
    speakReminderTitle(`Reminder Alert: ${activeReminder.title}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md animate-fade-in text-white overflow-hidden">
      {/* Background Pulse Rings */}
      <div className="absolute w-[500px] h-[500px] bg-rose-600/10 rounded-full animate-ping pointer-events-none" />
      <div className="absolute w-[300px] h-[300px] bg-indigo-600/20 rounded-full animate-pulse pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full bg-slate-900 border border-rose-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-6">
        {/* Pulsing Bell Icon Header */}
        <div className="relative mx-auto w-24 h-24 rounded-full bg-gradient-to-tr from-rose-600 via-purple-600 to-indigo-600 flex items-center justify-center shadow-xl shadow-rose-900/40 animate-bounce">
          <Bell className="w-12 h-12 text-white animate-wiggle" />
          <span className="absolute -top-1 -right-1 flex h-5 w-5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-5 w-5 bg-rose-500"></span>
          </span>
        </div>

        {/* Alarm Banner Title */}
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-rose-500/20 text-rose-300 border border-rose-500/30">
            {activeReminder.category} Alert
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 leading-tight">
            {activeReminder.title}
          </h2>
          <p className="text-xs text-slate-400 mt-1 flex items-center justify-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>Scheduled for {activeReminder.time} ({activeReminder.date})</span>
          </p>
        </div>

        {/* Extra Metadata Details */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 text-xs space-y-2 text-left">
          {activeReminder.person && (
            <div className="flex items-center space-x-2 text-slate-300">
              <User className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-semibold text-slate-400">Person:</span>
              <span className="text-slate-100 font-medium">{activeReminder.person}</span>
            </div>
          )}

          {activeReminder.place && (
            <div className="flex items-center space-x-2 text-slate-300">
              <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="font-semibold text-slate-400">Location:</span>
              <span className="text-slate-100 font-medium">{activeReminder.place}</span>
            </div>
          )}

          {activeReminder.amount && (
            <div className="flex items-center space-x-2 text-slate-300">
              <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold text-slate-400">Amount Due:</span>
              <span className="text-emerald-300 font-bold text-sm">₹{activeReminder.amount}</span>
            </div>
          )}

          {activeReminder.accountNumber && (
            <div className="flex items-center space-x-2 text-slate-300">
              <AlertOctagon className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="font-semibold text-slate-400">Account / Policy #:</span>
              <span className="text-indigo-200 font-mono">{activeReminder.accountNumber}</span>
            </div>
          )}

          {activeReminder.notes && (
            <div className="pt-2 border-t border-slate-800 text-slate-400">
              <span className="font-semibold text-slate-300">Notes: </span>
              {activeReminder.notes}
            </div>
          )}
        </div>

        {/* Voice Read Aloud Shortcut */}
        <button
          onClick={handleSpeakAloud}
          className="flex items-center justify-center space-x-2 mx-auto px-4 py-1.5 rounded-full bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-xs border border-purple-500/30 transition-colors"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Read Reminder Aloud</span>
        </button>

        {/* Mark Done Primary Button */}
        <div>
          <button
            onClick={handleMarkDone}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-lg shadow-xl shadow-emerald-950/50 flex items-center justify-center space-x-2 transform active:scale-98 transition-all"
          >
            <CheckCircle2 className="w-6 h-6" />
            <span>Mark as Completed</span>
          </button>
        </div>

        {/* Snooze Options Grid */}
        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Snooze Alarm For
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {SNOOZE_OPTIONS.map((mins) => (
              <button
                key={mins}
                onClick={() => handleSnooze(mins)}
                className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs border border-slate-700 transition-colors"
              >
                {mins} m
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  X,
  Bell,
  Volume2,
  VolumeX,
  Calendar,
  Clock,
  Repeat,
  User,
  MapPin,
  DollarSign,
  FileText,
  CreditCard,
  Sparkles,
  Check,
} from 'lucide-react';
import {
  Reminder,
  ReminderCategory,
  RecurrenceType,
  NotificationSound,
} from '../types';
import { playNotificationSound } from '../utils/audio';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (reminder: Partial<Reminder>) => void;
  initialData?: Partial<Reminder> | null;
}

const ALL_CATEGORIES: ReminderCategory[] = [
  'Date',
  'Time',
  'Date & Time',
  'Daily',
  'Weekly',
  'Monthly',
  'Yearly',
  'Birthday',
  'Anniversary',
  'Meeting',
  'Medicine',
  'EMI',
  'Loan EMI',
  'Insurance Renewal',
  'Property Registry',
  'Mutation',
  'Rent Collection',
  'GST Return',
  'ITR Filing',
  'Customer Follow-up',
  'Business Task',
];

const NOTIFICATION_SOUNDS: { value: NotificationSound; label: string }[] = [
  { value: 'digital_beep', label: 'Digital Beep' },
  { value: 'gentle_chime', label: 'Gentle Chime' },
  { value: 'classic_bell', label: 'Classic Bell' },
  { value: 'loud_siren', label: 'Loud Siren Alert' },
  { value: 'zen_bowl', label: 'Zen Singing Bowl' },
  { value: 'voice_announcement', label: 'Voice Assistant Announcement' },
];

export const ReminderModal: React.FC<ReminderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReminderCategory>('Date & Time');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:00');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [recurrenceDetail, setRecurrenceDetail] = useState('');

  // Custom Extra fields
  const [person, setPerson] = useState('');
  const [place, setPlace] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [accountNumber, setAccountNumber] = useState('');
  const [notes, setNotes] = useState('');

  // Notification / Alarm controls
  const [sound, setSound] = useState<NotificationSound>('gentle_chime');
  const [vibration, setVibration] = useState(true);
  const [pushNotification, setPushNotification] = useState(true);
  const [fullScreenAlarm, setFullScreenAlarm] = useState(true);
  const [repeatUntilCompleted, setRepeatUntilCompleted] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setCategory(initialData.category || 'Date & Time');
      setDate(initialData.date || new Date().toISOString().split('T')[0]);
      setTime(initialData.time || '09:00');
      setRecurrence(initialData.recurrence || 'none');
      setRecurrenceDetail(initialData.recurrenceDetail || '');
      setPerson(initialData.person || '');
      setPlace(initialData.place || '');
      setAmount(initialData.amount ? String(initialData.amount) : '');
      setAccountNumber(initialData.accountNumber || '');
      setNotes(initialData.notes || '');
      setSound(initialData.sound || 'gentle_chime');
      setVibration(initialData.vibration ?? true);
      setPushNotification(initialData.pushNotification ?? true);
      setFullScreenAlarm(initialData.fullScreenAlarm ?? true);
      setRepeatUntilCompleted(initialData.repeatUntilCompleted ?? false);
    } else {
      // Default reset
      setTitle('');
      setCategory('Date & Time');
      setDate(new Date().toISOString().split('T')[0]);
      setTime('09:00');
      setRecurrence('none');
      setRecurrenceDetail('');
      setPerson('');
      setPlace('');
      setAmount('');
      setAccountNumber('');
      setNotes('');
      setSound('gentle_chime');
      setVibration(true);
      setPushNotification(true);
      setFullScreenAlarm(true);
      setRepeatUntilCompleted(false);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: initialData?.id,
      title,
      category,
      date,
      time,
      recurrence,
      recurrenceDetail,
      person: person.trim() || undefined,
      place: place.trim() || undefined,
      amount: amount ? Number(amount) : undefined,
      accountNumber: accountNumber.trim() || undefined,
      notes: notes.trim() || undefined,
      sound,
      vibration,
      pushNotification,
      fullScreenAlarm,
      repeatUntilCompleted,
    });

    onClose();
  };

  const handleTestSound = () => {
    playNotificationSound(sound, title || 'Test Reminder Alert');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full my-8 p-6 shadow-2xl text-white relative">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {initialData?.id ? 'Edit Reminder' : 'Create New Reminder'}
              </h2>
              <p className="text-xs text-slate-400">Configure custom alert parameters and category rules</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="py-4 space-y-4 text-xs sm:text-sm">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Reminder Task Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Call Ravi regarding GST Return / Pay Home Loan EMI"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Category Selection Grid */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Category Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 max-h-40 overflow-y-auto p-2 bg-slate-950 border border-slate-800 rounded-xl scrollbar-thin">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    // auto set recurrence defaults based on category
                    if (['Daily', 'Medicine'].includes(cat)) setRecurrence('daily');
                    else if (['Weekly'].includes(cat)) setRecurrence('weekly');
                    else if (['Monthly', 'EMI', 'Loan EMI', 'Rent Collection', 'GST Return'].includes(cat)) setRecurrence('monthly');
                    else if (['Yearly', 'Birthday', 'Anniversary', 'Insurance Renewal', 'ITR Filing'].includes(cat)) setRecurrence('yearly');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors flex items-center justify-between ${
                    category === cat
                      ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{cat}</span>
                  {category === cat && <Check className="w-3 h-3 text-white shrink-0 ml-1" />}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>Trigger Date</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Trigger Time (24h)</span>
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Recurrence Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1">
                <Repeat className="w-3.5 h-3.5 text-purple-400" />
                <span>Recurrence Repeat Rule</span>
              </label>
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="none">One Time Only</option>
                <option value="daily">Daily Repeat</option>
                <option value="weekly">Weekly Repeat</option>
                <option value="monthly">Monthly Repeat</option>
                <option value="yearly">Yearly Repeat</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Repeat Rule Note (Optional)
              </label>
              <input
                type="text"
                value={recurrenceDetail}
                onChange={(e) => setRecurrenceDetail(e.target.value)}
                placeholder="e.g. Every Monday, 5th of month"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Category-Specific Dynamic Fields */}
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Category Metadata Details
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1 flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>Person / Client / Tenant Name</span>
                </label>
                <input
                  type="text"
                  value={person}
                  onChange={(e) => setPerson(e.target.value)}
                  placeholder="e.g. Ravi, Mr. Verma, ICICI Lombard"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1 flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  <span>Place / Location / Meeting Link</span>
                </label>
                <input
                  type="text"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder="e.g. Conference Room B / Zoom link"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1 flex items-center space-x-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Amount (₹) (EMI / Rent / Tax)</span>
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 18500"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1 flex items-center space-x-1">
                  <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Account / Loan / Policy Number</span>
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="e.g. POL-992019 / A/C 40221"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 flex items-center space-x-1">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>Additional Notes & Instructions</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Important documents to carry, medicine dosage instructions, or links..."
                className="w-full h-16 bg-slate-900 border border-slate-800 rounded-lg p-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
              />
            </div>
          </div>

          {/* Sound & Notification Features */}
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Sound & Alarm Alert Configuration
              </span>

              <button
                type="button"
                onClick={handleTestSound}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 text-xs border border-indigo-500/40 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Test Sound</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Custom Notification Sound
                </label>
                <select
                  value={sound}
                  onChange={(e) => setSound(e.target.value as NotificationSound)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {NOTIFICATION_SOUNDS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Toggles */}
              <div className="space-y-2 pt-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fullScreenAlarm}
                    onChange={(e) => setFullScreenAlarm(e.target.checked)}
                    className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
                  />
                  <span className="text-xs text-slate-300 font-medium">
                    Full Screen Alarm Window
                  </span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={repeatUntilCompleted}
                    onChange={(e) => setRepeatUntilCompleted(e.target.checked)}
                    className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
                  />
                  <span className="text-xs text-slate-300 font-medium">
                    Repeat Alarm Until Completed
                  </span>
                </label>

                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={vibration}
                      onChange={(e) => setVibration(e.target.checked)}
                      className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
                    />
                    <span className="text-xs text-slate-300">Vibration</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pushNotification}
                      onChange={(e) => setPushNotification(e.target.checked)}
                      className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
                    />
                    <span className="text-xs text-slate-300">Push Notification</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center space-x-2 px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/30 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>{initialData?.id ? 'Save Changes' : 'Save Reminder'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

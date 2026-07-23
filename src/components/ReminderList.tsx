import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Sparkles,
  Inbox,
} from 'lucide-react';
import { Reminder, ReminderCategory, SnoozeDuration } from '../types';
import { ReminderCard } from './ReminderCard';

interface ReminderListProps {
  reminders: Reminder[];
  onToggleComplete: (id: string) => void;
  onEdit: (reminder: Reminder) => void;
  onDelete: (id: string) => void;
  onSnooze: (id: string, minutes: SnoozeDuration) => void;
  onTestAlarm: (reminder: Reminder) => void;
  onOpenNewReminderModal: () => void;
  onOpenVoiceModal: () => void;
}

export const ReminderList: React.FC<ReminderListProps> = ({
  reminders,
  onToggleComplete,
  onEdit,
  onDelete,
  onSnooze,
  onTestAlarm,
  onOpenNewReminderModal,
  onOpenVoiceModal,
}) => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'overdue' | 'completed' | 'all'>('upcoming');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Statistics calculation
  const stats = useMemo(() => {
    const now = new Date();
    const overdue = reminders.filter(
      (r) => !r.completed && new Date(`${r.date}T${r.time}`) < now
    );
    const upcoming = reminders.filter(
      (r) => !r.completed && new Date(`${r.date}T${r.time}`) >= now
    );
    const completed = reminders.filter((r) => r.completed);

    return {
      total: reminders.length,
      upcoming: upcoming.length,
      overdue: overdue.length,
      completed: completed.length,
    };
  }, [reminders]);

  // Unique categories in stored reminders
  const availableCategories = useMemo(() => {
    const set = new Set(reminders.map((r) => r.category));
    return Array.from(set);
  }, [reminders]);

  // Filtered list
  const filteredReminders = useMemo(() => {
    const now = new Date();

    return reminders.filter((r) => {
      // Tab filter
      if (activeTab === 'upcoming' && (r.completed || new Date(`${r.date}T${r.time}`) < now)) {
        return false;
      }
      if (activeTab === 'overdue' && (r.completed || new Date(`${r.date}T${r.time}`) >= now)) {
        return false;
      }
      if (activeTab === 'completed' && !r.completed) {
        return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && r.category !== selectedCategory) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = r.title.toLowerCase().includes(q);
        const matchCategory = r.category.toLowerCase().includes(q);
        const matchPerson = r.person?.toLowerCase().includes(q);
        const matchPlace = r.place?.toLowerCase().includes(q);
        const matchNotes = r.notes?.toLowerCase().includes(q);
        if (!matchTitle && !matchCategory && !matchPerson && !matchPlace && !matchNotes) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      // Sort upcoming by earliest date/time
      return new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime();
    });
  }, [reminders, activeTab, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Overview Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTab === 'upcoming'
              ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300 ring-2 ring-indigo-500/30'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <Clock className="w-5 h-5 text-indigo-400" />
            <span className="text-xl font-black text-white">{stats.upcoming}</span>
          </div>
          <p className="text-xs font-semibold mt-2">Upcoming Tasks</p>
        </button>

        <button
          onClick={() => setActiveTab('overdue')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTab === 'overdue'
              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 ring-2 ring-amber-500/30'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span className="text-xl font-black text-white">{stats.overdue}</span>
          </div>
          <p className="text-xs font-semibold mt-2">Overdue / Missed</p>
        </button>

        <button
          onClick={() => setActiveTab('completed')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTab === 'completed'
              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 ring-2 ring-emerald-500/30'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="text-xl font-black text-white">{stats.completed}</span>
          </div>
          <p className="text-xs font-semibold mt-2">Completed Tasks</p>
        </button>

        <button
          onClick={() => setActiveTab('all')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTab === 'all'
              ? 'bg-slate-800 border-slate-700 text-slate-100 ring-2 ring-slate-600/30'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <Calendar className="w-5 h-5 text-purple-400" />
            <span className="text-xl font-black text-white">{stats.total}</span>
          </div>
          <p className="text-xs font-semibold mt-2">All Reminders</p>
        </button>
      </div>

      {/* Filter Toolbar: Search Bar & Category Pills */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reminders, person, place..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Category Dropdown Filter */}
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-auto"
            >
              <option value="all">All Categories ({stats.total})</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Chip Carousel */}
        {availableCategories.length > 0 && (
          <div className="flex items-center space-x-2 overflow-x-auto pt-2 scrollbar-none text-xs">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded-full font-medium whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Reminder Cards List */}
      {filteredReminders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReminders.map((reminder) => (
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
        /* Empty State */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
            <Inbox className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-lg font-bold text-slate-200">No Reminders Found</h3>
            <p className="text-xs text-slate-400 mt-1">
              {searchQuery || selectedCategory !== 'all'
                ? 'Try adjusting your search criteria or category filter.'
                : activeTab === 'overdue'
                ? 'Great job! You have no overdue or missed reminders.'
                : 'Create your first reminder manually or speak naturally with AI voice.'}
            </p>
          </div>

          <div className="flex items-center justify-center space-x-3 pt-2">
            <button
              onClick={onOpenVoiceModal}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold rounded-xl shadow-md hover:from-purple-500 hover:to-pink-500 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Voice Add</span>
            </button>

            <button
              onClick={onOpenNewReminderModal}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>New Reminder</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ReminderList } from './components/ReminderList';
import { CalendarView } from './components/CalendarView';
import { AiAssistantTab } from './components/AiAssistantTab';
import { WidgetsPanel } from './components/WidgetsPanel';
import { NotificationHistoryModal } from './components/NotificationHistoryModal';
import { VoiceModal } from './components/VoiceModal';
import { ReminderModal } from './components/ReminderModal';
import { FullScreenAlarmModal } from './components/FullScreenAlarmModal';
import {
  Reminder,
  SyncStatus,
  VoiceParseResponse,
  SnoozeDuration,
  ReminderCategory,
  RecurrenceType,
} from './types';
import {
  getStoredReminders,
  saveStoredReminders,
  getSyncStatus,
  performCloudSync,
  addNotificationLog,
  getNotificationLogs,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'assistant' | 'widgets' | 'history'>('dashboard');

  const [reminders, setReminders] = useState<Reminder[]>(() => getStoredReminders());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => getSyncStatus());

  // Modals state
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Partial<Reminder> | null>(null);

  // Active full screen alarm state
  const [activeAlarmReminder, setActiveAlarmReminder] = useState<Reminder | null>(null);

  // Sync state across window changes
  useEffect(() => {
    saveStoredReminders(reminders);
  }, [reminders]);

  // Request Web Notification permission on initial load
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
  }, []);

  // Background Alarm Checking Interval Loop (runs every 15 seconds)
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentDateStr = now.toISOString().split('T')[0];
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${currentHours}:${currentMinutes}`;

      reminders.forEach((r) => {
        if (r.completed) return;

        // Check if snoozed time reached
        let isSnoozeDue = false;
        if (r.snoozedUntil) {
          const snoozeDate = new Date(r.snoozedUntil);
          if (now >= snoozeDate) {
            isSnoozeDue = true;
          }
        }

        const isTimeDue = r.date === currentDateStr && r.time === currentTimeStr;

        if ((isTimeDue || isSnoozeDue) && !activeAlarmReminder) {
          // Trigger alarm!
          setActiveAlarmReminder(r);

          // Clear snooze once triggered
          if (r.snoozedUntil) {
            setReminders((prev) =>
              prev.map((item) => (item.id === r.id ? { ...item, snoozedUntil: undefined } : item))
            );
          }

          // Log notification event
          addNotificationLog({
            reminderId: r.id,
            title: r.title,
            category: r.category,
            eventType: 'triggered',
            note: `Alarm fired at ${currentTimeStr}`,
          });

          // Dispatch Browser Push Notification if enabled
          if (r.pushNotification && 'Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(`[Reminder] ${r.title}`, {
                body: `${r.category} • ${r.time}\n${r.notes || ''}`,
                icon: '/favicon.ico',
              });
            } catch (e) {
              console.warn('Browser notification error', e);
            }
          }
        }
      });
    };

    const intervalId = setInterval(checkReminders, 15000);
    return () => clearInterval(intervalId);
  }, [reminders, activeAlarmReminder]);

  // Manual Cloud Sync action
  const handleCloudSync = async () => {
    const updatedStatus = await performCloudSync();
    setSyncStatus(updatedStatus);
  };

  // Toggle complete / uncomplete
  const handleToggleComplete = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const nextCompleted = !r.completed;
          addNotificationLog({
            reminderId: r.id,
            title: r.title,
            category: r.category,
            eventType: nextCompleted ? 'completed' : 'triggered',
            note: nextCompleted ? 'Marked as completed' : 'Re-opened task',
          });
          return {
            ...r,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
            snoozedUntil: undefined,
          };
        }
        return r;
      })
    );
  };

  // Delete reminder
  const handleDeleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  // Snooze action
  const handleSnoozeReminder = (id: string, minutes: SnoozeDuration) => {
    const snoozedUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    setReminders((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          addNotificationLog({
            reminderId: r.id,
            title: r.title,
            category: r.category,
            eventType: 'snoozed',
            note: `Snoozed for ${minutes} minutes`,
          });
          return { ...r, snoozedUntil };
        }
        return r;
      })
    );
  };

  // Test alarm sound trigger
  const handleTestAlarm = (reminder: Reminder) => {
    setActiveAlarmReminder(reminder);
  };

  // Save manual reminder (create or update)
  const handleSaveReminder = (reminderData: Partial<Reminder>) => {
    if (reminderData.id) {
      // Update existing
      setReminders((prev) =>
        prev.map((r) =>
          r.id === reminderData.id
            ? { ...r, ...(reminderData as Reminder), updatedAt: new Date().toISOString() }
            : r
        )
      );
    } else {
      // Create new
      const newReminder: Reminder = {
        id: 'rem-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
        title: reminderData.title || 'Untitled Reminder',
        category: (reminderData.category as ReminderCategory) || 'Date & Time',
        date: reminderData.date || new Date().toISOString().split('T')[0],
        time: reminderData.time || '09:00',
        recurrence: (reminderData.recurrence as RecurrenceType) || 'none',
        recurrenceDetail: reminderData.recurrenceDetail,
        person: reminderData.person,
        place: reminderData.place,
        amount: reminderData.amount,
        accountNumber: reminderData.accountNumber,
        notes: reminderData.notes,
        sound: reminderData.sound || 'gentle_chime',
        vibration: reminderData.vibration ?? true,
        pushNotification: reminderData.pushNotification ?? true,
        fullScreenAlarm: reminderData.fullScreenAlarm ?? true,
        repeatUntilCompleted: reminderData.repeatUntilCompleted ?? false,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setReminders((prev) => [newReminder, ...prev]);

      addNotificationLog({
        reminderId: newReminder.id,
        title: newReminder.title,
        category: newReminder.category,
        eventType: 'triggered',
        note: 'New reminder created',
      });
    }
  };

  // Save AI voice extracted payload
  const handleSaveExtractedReminder = (extracted: VoiceParseResponse) => {
    const newReminder: Reminder = {
      id: 'rem-voice-' + Date.now(),
      title: extracted.task || 'Voice Reminder',
      category: (extracted.category as ReminderCategory) || 'Date & Time',
      date: extracted.date || new Date().toISOString().split('T')[0],
      time: extracted.time || '09:00',
      recurrence: (extracted.recurrence as RecurrenceType) || 'none',
      recurrenceDetail: extracted.recurrenceDetail,
      person: extracted.person,
      place: extracted.place,
      amount: extracted.amount ? Number(extracted.amount) : undefined,
      notes: extracted.notes,
      sound: 'voice_announcement',
      vibration: true,
      pushNotification: true,
      fullScreenAlarm: true,
      repeatUntilCompleted: false,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setReminders((prev) => [newReminder, ...prev]);

    addNotificationLog({
      reminderId: newReminder.id,
      title: newReminder.title,
      category: newReminder.category,
      eventType: 'triggered',
      note: 'Created via AI Voice extraction',
    });
  };

  // Open creation modal with preset date option
  const handleOpenNewReminderForDate = (dateStr?: string) => {
    setEditingReminder({
      date: dateStr || new Date().toISOString().split('T')[0],
      time: '09:00',
    });
    setIsReminderModalOpen(true);
  };

  const missedCount = reminders.filter(
    (r) => !r.completed && new Date(`${r.date}T${r.time}`) < new Date()
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* Top Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        syncStatus={syncStatus}
        onSync={handleCloudSync}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        onOpenNewReminderModal={() => {
          setEditingReminder(null);
          setIsReminderModalOpen(true);
        }}
        missedCount={missedCount}
      />

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <ReminderList
            reminders={reminders}
            onToggleComplete={handleToggleComplete}
            onEdit={(r) => {
              setEditingReminder(r);
              setIsReminderModalOpen(true);
            }}
            onDelete={handleDeleteReminder}
            onSnooze={handleSnoozeReminder}
            onTestAlarm={handleTestAlarm}
            onOpenNewReminderModal={() => {
              setEditingReminder(null);
              setIsReminderModalOpen(true);
            }}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            reminders={reminders}
            onToggleComplete={handleToggleComplete}
            onEdit={(r) => {
              setEditingReminder(r);
              setIsReminderModalOpen(true);
            }}
            onDelete={handleDeleteReminder}
            onSnooze={handleSnoozeReminder}
            onTestAlarm={handleTestAlarm}
            onOpenNewReminderModal={handleOpenNewReminderForDate}
          />
        )}

        {activeTab === 'assistant' && <AiAssistantTab reminders={reminders} />}

        {activeTab === 'widgets' && (
          <WidgetsPanel
            reminders={reminders}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
            onOpenNewReminderModal={() => {
              setEditingReminder(null);
              setIsReminderModalOpen(true);
            }}
          />
        )}

        {activeTab === 'history' && (
          <NotificationHistoryModal onClearHistory={() => setReminders([...reminders])} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <p>Smart AI Reminder System • Built with Gemini AI & Web Audio Synthesizer</p>
      </footer>

      {/* Voice Assistant Modal */}
      <VoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSaveExtractedReminder={handleSaveExtractedReminder}
      />

      {/* Create / Edit Reminder Modal */}
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
        onSave={handleSaveReminder}
        initialData={editingReminder}
      />

      {/* Full Screen Alarm Trigger Overlay */}
      <FullScreenAlarmModal
        activeReminder={activeAlarmReminder}
        onSnooze={handleSnoozeReminder}
        onMarkDone={handleToggleComplete}
        onClose={() => setActiveAlarmReminder(null)}
      />
    </div>
  );
}

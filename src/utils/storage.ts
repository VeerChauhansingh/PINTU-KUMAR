import { Reminder, NotificationLog, SyncStatus, WidgetConfig } from '../types';

const STORAGE_KEY_REMINDERS = 'smart_ai_reminders_v1';
const STORAGE_KEY_LOGS = 'smart_ai_reminder_logs_v1';
const STORAGE_KEY_SYNC = 'smart_ai_reminder_sync_v1';
const STORAGE_KEY_WIDGETS = 'smart_ai_reminder_widgets_v1';

// Initial preloaded realistic sample data
const INITIAL_REMINDERS: Reminder[] = [
  {
    id: 'rem-1',
    title: 'Call Ravi regarding GST Tax Return Filing',
    category: 'GST Return',
    date: new Date(Date.now() + 1000 * 60 * 30).toISOString().split('T')[0], // Today in 30 mins
    time: new Date(Date.now() + 1000 * 60 * 30).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
    recurrence: 'monthly',
    recurrenceDetail: '15th of every month',
    person: 'Ravi (CA)',
    place: 'CA Office / Call',
    amount: 12500,
    notes: 'Verify GSTR-3B input tax credits and filed invoices.',
    sound: 'gentle_chime',
    vibration: true,
    pushNotification: true,
    fullScreenAlarm: true,
    repeatUntilCompleted: true,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'rem-2',
    title: 'Home Loan EMI Auto-Debit',
    category: 'Loan EMI',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString().split('T')[0], // 2 days from now
    time: '09:00',
    recurrence: 'monthly',
    recurrenceDetail: '5th of every month',
    person: 'HDFC Bank',
    amount: 28400,
    accountNumber: 'LN-882019442',
    notes: 'Keep account balance above ₹30,000 to prevent ECS bounce fee.',
    sound: 'classic_bell',
    vibration: true,
    pushNotification: true,
    fullScreenAlarm: true,
    repeatUntilCompleted: false,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'rem-3',
    title: 'Weekly Core Engineering & Strategy Sync',
    category: 'Meeting',
    date: new Date().toISOString().split('T')[0],
    time: '11:00',
    recurrence: 'weekly',
    recurrenceDetail: 'Every Monday',
    person: 'Ankit, Priya, Ravi',
    place: 'Google Meet / Conference Room B',
    notes: 'Review Q3 roadmap and AI voice integration progress.',
    sound: 'digital_beep',
    vibration: true,
    pushNotification: true,
    fullScreenAlarm: false,
    repeatUntilCompleted: false,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'rem-4',
    title: 'Take Daily Blood Pressure Medicine (Telmisartan 40mg)',
    category: 'Medicine',
    date: new Date().toISOString().split('T')[0],
    time: '08:30',
    recurrence: 'daily',
    recurrenceDetail: 'Daily at 8:30 AM',
    notes: 'Take with warm water after light breakfast.',
    sound: 'voice_announcement',
    vibration: true,
    pushNotification: true,
    fullScreenAlarm: true,
    repeatUntilCompleted: true,
    completed: true,
    completedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'rem-5',
    title: 'Priya Birthday Celebration & Gift Delivery',
    category: 'Birthday',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString().split('T')[0],
    time: '00:00',
    recurrence: 'yearly',
    recurrenceDetail: 'Every year on this date',
    person: 'Priya',
    place: 'Home / Venue',
    notes: 'Order chocolate cake and send customized surprise flowers.',
    sound: 'gentle_chime',
    vibration: true,
    pushNotification: true,
    fullScreenAlarm: false,
    repeatUntilCompleted: false,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'rem-6',
    title: 'Collect Flat 302 Monthly Rent',
    category: 'Rent Collection',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 1).toISOString().split('T')[0],
    time: '10:00',
    recurrence: 'monthly',
    recurrenceDetail: '1st of every month',
    person: 'Mr. Verma (Tenant)',
    amount: 24000,
    notes: 'Send UPI QR link and issue official digital receipt.',
    sound: 'classic_bell',
    vibration: true,
    pushNotification: true,
    fullScreenAlarm: false,
    repeatUntilCompleted: false,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'rem-7',
    title: 'Car Health & Comprehensive Insurance Renewal',
    category: 'Insurance Renewal',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString().split('T')[0], // Yesterday (Overdue)
    time: '17:00',
    recurrence: 'yearly',
    recurrenceDetail: 'Yearly renewal',
    person: 'ICICI Lombard',
    accountNumber: 'POL-IC-9938102',
    amount: 14200,
    notes: 'Inspect NCB (No Claim Bonus) percentage discount before online payment.',
    sound: 'loud_siren',
    vibration: true,
    pushNotification: true,
    fullScreenAlarm: true,
    repeatUntilCompleted: true,
    completed: false,
    missed: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

const INITIAL_WIDGETS: WidgetConfig[] = [
  { id: 'w-1', title: 'Today\'s Reminders', type: 'today_overview', enabled: true },
  { id: 'w-2', title: 'Quick Voice Add', type: 'quick_voice', enabled: true },
  { id: 'w-3', title: 'Next Upcoming Alarm', type: 'next_alarm', enabled: true },
  { id: 'w-4', title: 'Overdue Task Counter', type: 'overdue_counter', enabled: true },
  { id: 'w-5', title: 'Categories Breakdown', type: 'category_breakdown', enabled: true },
];

/**
 * Load all reminders from LocalStorage
 */
export function getStoredReminders(): Reminder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REMINDERS);
    if (!raw) {
      saveStoredReminders(INITIAL_REMINDERS);
      return INITIAL_REMINDERS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse stored reminders', e);
    return INITIAL_REMINDERS;
  }
}

/**
 * Save reminders to LocalStorage
 */
export function saveStoredReminders(reminders: Reminder[]) {
  try {
    localStorage.setItem(STORAGE_KEY_REMINDERS, JSON.stringify(reminders));
    incrementPendingSync();
  } catch (e) {
    console.error('Failed to save reminders', e);
  }
}

/**
 * Get notification log history
 */
export function getNotificationLogs(): NotificationLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOGS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Add an event log entry
 */
export function addNotificationLog(log: Omit<NotificationLog, 'id' | 'timestamp'>) {
  const logs = getNotificationLogs();
  const newEntry: NotificationLog = {
    ...log,
    id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
    timestamp: new Date().toISOString(),
  };
  const updated = [newEntry, ...logs].slice(0, 100); // keep last 100
  try {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to write log', e);
  }
}

/**
 * Widget configurations
 */
export function getStoredWidgets(): WidgetConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WIDGETS);
    return raw ? JSON.parse(raw) : INITIAL_WIDGETS;
  } catch (e) {
    return INITIAL_WIDGETS;
  }
}

export function saveStoredWidgets(widgets: WidgetConfig[]) {
  try {
    localStorage.setItem(STORAGE_KEY_WIDGETS, JSON.stringify(widgets));
  } catch (e) {
    console.error('Failed to save widgets', e);
  }
}

/**
 * Cloud Sync State helper
 */
export function getSyncStatus(): SyncStatus {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SYNC);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      };
    }
  } catch (e) {}

  return {
    lastSynced: new Date().toISOString(),
    pendingChanges: 0,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    statusText: 'All changes synced to cloud',
  };
}

function incrementPendingSync() {
  const current = getSyncStatus();
  const updated: SyncStatus = {
    ...current,
    pendingChanges: current.pendingChanges + 1,
    statusText: `${current.pendingChanges + 1} pending change(s) stored locally`,
  };
  localStorage.setItem(STORAGE_KEY_SYNC, JSON.stringify(updated));
}

export function performCloudSync(): Promise<SyncStatus> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const isOnline = navigator.onLine;
      const status: SyncStatus = {
        lastSynced: new Date().toISOString(),
        pendingChanges: 0,
        isOnline,
        statusText: isOnline ? 'Successfully synced with Cloud storage' : 'Offline mode - saved locally in browser',
      };
      localStorage.setItem(STORAGE_KEY_SYNC, JSON.stringify(status));
      resolve(status);
    }, 800);
  });
}

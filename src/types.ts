export type ReminderCategory =
  | 'Date'
  | 'Time'
  | 'Date & Time'
  | 'Daily'
  | 'Weekly'
  | 'Monthly'
  | 'Yearly'
  | 'Birthday'
  | 'Anniversary'
  | 'Meeting'
  | 'Medicine'
  | 'EMI'
  | 'Loan EMI'
  | 'Insurance Renewal'
  | 'Property Registry'
  | 'Mutation'
  | 'Rent Collection'
  | 'GST Return'
  | 'ITR Filing'
  | 'Customer Follow-up'
  | 'Business Task';

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export type SnoozeDuration = 5 | 10 | 15 | 30 | 60;

export type NotificationSound =
  | 'digital_beep'
  | 'gentle_chime'
  | 'classic_bell'
  | 'loud_siren'
  | 'zen_bowl'
  | 'voice_announcement';

export interface Reminder {
  id: string;
  title: string;
  category: ReminderCategory;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm 24-hour
  recurrence: RecurrenceType;
  recurrenceDetail?: string; // e.g. "Every Monday at 8 AM", "5th of every month"
  
  // Custom extra fields based on category
  person?: string; // Ravi, Client name, Tenant
  place?: string; // Meeting venue, Zoom link, Office
  amount?: number; // EMI amount, Rent, GST tax amount
  accountNumber?: string; // Loan A/C #, Policy #
  notes?: string;
  
  // Alert settings
  sound: NotificationSound;
  vibration: boolean;
  pushNotification: boolean;
  fullScreenAlarm: boolean;
  repeatUntilCompleted: boolean;
  
  // Status tracking
  completed: boolean;
  completedAt?: string;
  snoozedUntil?: string; // ISO string
  missed?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationLog {
  id: string;
  reminderId: string;
  title: string;
  category: ReminderCategory;
  eventType: 'triggered' | 'snoozed' | 'completed' | 'missed';
  timestamp: string;
  note?: string;
}

export interface VoiceParseResponse {
  task: string;
  category: ReminderCategory;
  date: string;
  time: string;
  recurrence: RecurrenceType;
  recurrenceDetail?: string;
  person?: string;
  place?: string;
  notes?: string;
  amount?: string;
}

export interface SyncStatus {
  lastSynced: string | null;
  pendingChanges: number;
  isOnline: boolean;
  statusText: string;
}

export interface WidgetConfig {
  id: string;
  title: string;
  type: 'today_overview' | 'quick_voice' | 'next_alarm' | 'overdue_counter' | 'category_breakdown';
  enabled: boolean;
}

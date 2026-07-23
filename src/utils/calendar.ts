import { Reminder } from '../types';

/**
 * Format YYYY-MM-DD and HH:mm into Google Calendar ISO string (YYYYMMDDTHHmm00Z)
 */
function formatGoogleCalendarDate(dateStr: string, timeStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);

  const dt = new Date(year, month - 1, day, hour || 9, minute || 0);
  const pad = (n: number) => (n < 10 ? '0' + n : '' + n);

  // UTC formatting
  const yearUTC = dt.getUTCFullYear();
  const monthUTC = pad(dt.getUTCMonth() + 1);
  const dayUTC = pad(dt.getUTCDate());
  const hourUTC = pad(dt.getUTCHours());
  const minUTC = pad(dt.getUTCMinutes());

  return `${yearUTC}${monthUTC}${dayUTC}T${hourUTC}${minUTC}00Z`;
}

/**
 * Generate a direct Google Calendar web link for 1-click add
 */
export function getGoogleCalendarUrl(reminder: Reminder): string {
  const startIso = formatGoogleCalendarDate(reminder.date, reminder.time);
  
  // 30 minute duration default
  const [year, month, day] = reminder.date.split('-').map(Number);
  const [hour, minute] = reminder.time.split(':').map(Number);
  const endDt = new Date(year, month - 1, day, (hour || 9), (minute || 0) + 30);
  const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
  const endIso = `${endDt.getUTCFullYear()}${pad(endDt.getUTCMonth() + 1)}${pad(endDt.getUTCDate())}T${pad(endDt.getUTCHours())}${pad(endDt.getUTCMinutes())}00Z`;

  const titleEncoded = encodeURIComponent(`[Reminder] ${reminder.title}`);
  
  let detailsText = `Category: ${reminder.category}\n`;
  if (reminder.person) detailsText += `Person: ${reminder.person}\n`;
  if (reminder.amount) detailsText += `Amount: ₹${reminder.amount}\n`;
  if (reminder.accountNumber) detailsText += `A/C or Policy #: ${reminder.accountNumber}\n`;
  if (reminder.notes) detailsText += `Notes: ${reminder.notes}\n`;
  detailsText += `Created via Smart AI Reminder System`;

  const detailsEncoded = encodeURIComponent(detailsText);
  const locationEncoded = encodeURIComponent(reminder.place || '');

  let recurrenceRule = '';
  if (reminder.recurrence === 'daily') recurrenceRule = '&recur=RRULE:FREQ=DAILY';
  else if (reminder.recurrence === 'weekly') recurrenceRule = '&recur=RRULE:FREQ=WEEKLY';
  else if (reminder.recurrence === 'monthly') recurrenceRule = '&recur=RRULE:FREQ=MONTHLY';
  else if (reminder.recurrence === 'yearly') recurrenceRule = '&recur=RRULE:FREQ=YEARLY';

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${titleEncoded}&dates=${startIso}/${endIso}&details=${detailsEncoded}&location=${locationEncoded}${recurrenceRule}`;
}

/**
 * Generate and trigger download of standard iCalendar (.ics) file
 */
export function downloadIcsFile(reminder: Reminder) {
  const startIso = formatGoogleCalendarDate(reminder.date, reminder.time);
  
  let rrule = '';
  if (reminder.recurrence === 'daily') rrule = 'RRULE:FREQ=DAILY\n';
  else if (reminder.recurrence === 'weekly') rrule = 'RRULE:FREQ=WEEKLY\n';
  else if (reminder.recurrence === 'monthly') rrule = 'RRULE:FREQ=MONTHLY\n';
  else if (reminder.recurrence === 'yearly') rrule = 'RRULE:FREQ=YEARLY\n';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Smart AI Reminder System//EN',
    'BEGIN:VEVENT',
    `UID:${reminder.id}@smart-ai-reminder`,
    `DTSTAMP:${startIso}`,
    `DTSTART:${startIso}`,
    `SUMMARY:${reminder.title}`,
    `DESCRIPTION:${reminder.category} - ${reminder.notes || ''}`,
    `LOCATION:${reminder.place || ''}`,
    rrule,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean).join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${reminder.title.replace(/[^a-z0-9]/gi, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

import { sendMeasurement } from './measurement';

export const contactEvents = ['cv', 'email', 'linkedin', 'github'] as const;
export type ContactEvent = typeof contactEvents[number];
export type Activity = { event: ContactEvent } | { event: 'project'; slug: string };

export function recordActivity(activity: Activity) {
  sendMeasurement('/api/activity', activity);
}

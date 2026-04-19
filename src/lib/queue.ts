import { Queue } from 'bullmq';
import { redis } from './redis';

// Only use queues for background tasks like emails, notifications, and retries.
// DO NOT use for real-time features.

export const emailQueue = new Queue('email-queue', { connection: redis });
export const notificationQueue = new Queue('notification-queue', { connection: redis });
export const retryQueue = new Queue('retry-queue', { connection: redis });

export async function addEmailJob(name: string, data: any) {
  return emailQueue.add(name, data);
}

export async function addNotificationJob(name: string, data: any) {
  return notificationQueue.add(name, data);
}

export async function addRetryJob(name: string, data: any) {
  return retryQueue.add(name, data);
}

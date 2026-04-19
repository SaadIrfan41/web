import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables for the standalone worker process
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const connection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

// DO NOT run this inside Next.js API routes.
// This should be run as a separate Node.js process: `pnpm tsx src/workers/queue-worker.ts`

const emailWorker = new Worker(
  'email-queue',
  async (job: Job) => {
    console.log(`Processing email job ${job.id}:`, job.data);
    // Add email sending logic here
  },
  { connection }
);

const notificationWorker = new Worker(
  'notification-queue',
  async (job: Job) => {
    console.log(`Processing notification job ${job.id}:`, job.data);
    // Add web push notification logic here
  },
  { connection }
);

const retryWorker = new Worker(
  'retry-queue',
  async (job: Job) => {
    console.log(`Processing retry job ${job.id}:`, job.data);
    // Add retry logic here
  },
  { connection }
);

console.log('👷 BullMQ Workers started successfully on REDIS_URL:', REDIS_URL);

emailWorker.on('completed', (job) => console.log(`Email job ${job.id} completed`));
emailWorker.on('failed', (job, err) => console.error(`Email job ${job?.id} failed:`, err));

notificationWorker.on('completed', (job) => console.log(`Notification job ${job.id} completed`));
notificationWorker.on('failed', (job, err) => console.error(`Notification job ${job?.id} failed:`, err));

retryWorker.on('completed', (job) => console.log(`Retry job ${job.id} completed`));
retryWorker.on('failed', (job, err) => console.error(`Retry job ${job?.id} failed:`, err));

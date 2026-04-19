import { Redis as UpstashRedis } from '@upstash/redis';
import Redis from 'ioredis';

// Upstash REST client (Edge compatible, best for Rate Limiting & simple cache)
export const redisRest = new UpstashRedis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
});

// TCP Redis client for BullMQ and WebSocket Pub/Sub
// BullMQ requires a standard Redis TCP connection.
export const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

export const redis = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

// A separate connection is needed for Redis Pub/Sub subscriptions
export const redisSubscriber = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

import { Ratelimit } from '@upstash/ratelimit';
import { redisRest } from './redis';

// Create a new ratelimiter that allows 5 login requests per 1 minute
export const loginRateLimiter = new Ratelimit({
  redis: redisRest,
  limiter: Ratelimit.slidingWindow(5, '1 m'),
  analytics: true,
  prefix: '@upstash/ratelimit/login',
});

// Create a new ratelimiter that allows 3 order creations per 1 minute per user/ip
export const orderRateLimiter = new Ratelimit({
  redis: redisRest,
  limiter: Ratelimit.slidingWindow(3, '1 m'),
  analytics: true,
  prefix: '@upstash/ratelimit/order',
});

/**
 * Helper function to verify rate limits.
 * @param limiter The Ratelimit instance to use
 * @param identifier Unique identifier for the user (IP address, user ID, etc.)
 * @returns Rate limit status
 * @throws Error if rate limit is exceeded
 */
export async function checkRateLimit(
  limiter: Ratelimit,
  identifier: string
) {
  const { success, limit, remaining, reset } = await limiter.limit(identifier);
  
  if (!success) {
    const error: any = new Error('Rate limit exceeded. Please try again later.');
    error.status = 429;
    throw error;
  }
  
  return { success, limit, remaining, reset };
}

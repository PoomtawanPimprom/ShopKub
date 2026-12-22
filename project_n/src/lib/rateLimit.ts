/** Above this many keys, expired counts are cleaned up. */
const MAX_TRACKED_KEYS = 10_000;

/**
 * Counts attempts per key and refuses more than `max` of them within a window.
 * The counts live in the memory of one server process: with several processes
 * each counts for itself, and a restart clears them.
 */
export function createRateLimiter(max: number, windowMs: number) {
  const attempts = new Map<number | string, { count: number; resetAt: number }>();

  return {
    /** Counts an attempt and tells whether it may go ahead. */
    allow(key: number | string): boolean {
      const now = Date.now();
      if (attempts.size >= MAX_TRACKED_KEYS) {
        attempts.forEach(({ resetAt }, trackedKey) => {
          if (resetAt <= now) attempts.delete(trackedKey);
        });
      }

      const current = attempts.get(key);
      if (!current || current.resetAt <= now) {
        attempts.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      if (current.count >= max) return false;
      current.count++;
      return true;
    },
    reset(key: number | string) {
      attempts.delete(key);
    },
  };
}

import { describe, expect, it } from 'vitest';
import { retryWithBackoff } from '../src/utils/retry.js';

describe('retryWithBackoff', () => {
  it('retries until the operation succeeds', async () => {
    let attempts = 0;
    const result = await retryWithBackoff(async () => {
      attempts += 1;
      if (attempts < 3) {
        throw new Error('temporary failure');
      }
      return 'ok';
    }, 4);

    expect(result).toBe('ok');
    expect(attempts).toBe(3);
  });
});

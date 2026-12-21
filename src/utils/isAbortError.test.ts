import { isAbortError } from './isAbortError.ts';

describe('isAbortError', () => {
  it('returns true for objects with name "AbortError"', () => {
    const error = new Error('Aborted');
    error.name = 'AbortError';
    expect(isAbortError(error)).toBe(true);
    expect(isAbortError({ name: 'AbortError' })).toBe(true);
  });

  it('returns false for regular errors and non-abort values', () => {
    expect(isAbortError(new Error('Network failure'))).toBe(false);
    expect(isAbortError(null)).toBe(false);
    expect(isAbortError('AbortError')).toBe(false);
    expect(isAbortError({})).toBe(false);
  });
});

import { toExpiryEpoch } from './getAuthHeader';

describe(toExpiryEpoch.name, () => {
  const now = 1_800_000_000;

  it('keeps an absolute epoch as is', () => {
    expect(toExpiryEpoch(now + 3600, now)).toBe(now + 3600);
  });

  it('turns a lifetime in seconds into an epoch', () => {
    expect(toExpiryEpoch(3600, now)).toBe(now + 3600);
  });

  it.each([undefined, null, 'soon', 0, -5, NaN])('treats %p as already expired', (value) => {
    expect(toExpiryEpoch(value, now)).toBe(0);
  });
});

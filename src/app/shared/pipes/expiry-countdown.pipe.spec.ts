import { ExpiryCountdownPipe } from './expiry-countdown.pipe';

describe('ExpiryCountdownPipe', () => {
  const pipe = new ExpiryCountdownPipe();

  it('returns Closed for past dates', () => {
    expect(pipe.transform('2020-01-01T00:00:00Z')).toBe('Closed');
  });

  it('returns days for future dates', () => {
    const future = new Date();
    future.setDate(future.getDate() + 5);
    expect(pipe.transform(future.toISOString())).toContain('Expires in');
  });

  it('returns hours when less than one day remains', () => {
    const future = new Date(Date.now() + 2 * 60 * 60 * 1000);
    expect(pipe.transform(future.toISOString())).toMatch(/Expires in \d+h/);
  });

  it('returns Closed for invalid dates', () => {
    expect(pipe.transform('invalid')).toBe('Closed');
    expect(pipe.transform(null)).toBe('Closed');
  });
});

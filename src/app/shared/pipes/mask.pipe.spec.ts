import { MaskPipe } from './mask.pipe';

describe('MaskPipe', () => {
  const pipe = new MaskPipe();

  it('masks email addresses', () => {
    expect(pipe.transform('alex.smith1@example.com')).toBe('al***@example.com');
  });

  it('masks phone numbers', () => {
    expect(pipe.transform('+91-9876543210')).toContain('***');
  });

  it('masks long non-email strings with digits', () => {
    expect(pipe.transform('user-identifier-9988776655')).toContain('***');
  });

  it('returns dash for empty values', () => {
    expect(pipe.transform('')).toBe('—');
  });

  it('masks short generic strings', () => {
    expect(pipe.transform('abcd')).toBe('****');
  });

  it('masks longer generic strings', () => {
    expect(pipe.transform('abcdefgh')).toBe('ab***gh');
  });

  it('returns dash for nullish values', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });

  it('returns email without domain unchanged', () => {
    expect(pipe.transform('bad@')).toBe('bad@');
  });

  it('masks email local part', () => {
    expect(pipe.transform('longlocal@example.com')).toBe('lo***@example.com');
  });

  it('masks four-character strings', () => {
    expect(pipe.transform('abcd')).toBe('****');
  });

  it('masks five-digit strings with generic pattern', () => {
    expect(pipe.transform('12345')).toBe('12***45');
  });

  it('masks single-character local email', () => {
    expect(pipe.transform('a@example.com')).toBe('a***@example.com');
  });
});

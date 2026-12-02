import { describe, it, expect } from 'vitest';
import { dayHeading, daysUntilLabel, formatLabel, isGroupFormat } from '@/utils/sessionTime';

describe('sessionTime', () => {
  const now = new Date(2026, 9, 14, 12, 0, 0).getTime();

  it('dayHeading says Today and Tomorrow, otherwise weekday and date', () => {
    expect(dayHeading(new Date(2026, 9, 14, 18, 0).toISOString(), now)).toBe('Today');
    expect(dayHeading(new Date(2026, 9, 15, 9, 0).toISOString(), now)).toBe('Tomorrow');
    expect(dayHeading(new Date(2026, 9, 26, 9, 0).toISOString(), now)).toBe('Mon, Oct 26');
  });

  it('daysUntilLabel counts whole days and never says 0', () => {
    expect(daysUntilLabel(new Date(now + 12.5 * 86400000).toISOString(), now)).toBe('in 12 days');
    expect(daysUntilLabel(new Date(now + 30 * 3600000).toISOString(), now)).toBe('in 1 day');
  });

  it('formatLabel and isGroupFormat cover all three formats', () => {
    expect(formatLabel('ONE_TO_ONE')).toBe('1-to-1');
    expect(formatLabel('ONE_TO_FIVE', 4)).toBe('1-to-5 group · 4 enrolled');
    expect(formatLabel(null)).toBeNull();
    expect(isGroupFormat('ONE_TO_THREE')).toBe(true);
    expect(isGroupFormat('ONE_TO_ONE')).toBe(false);
  });
});

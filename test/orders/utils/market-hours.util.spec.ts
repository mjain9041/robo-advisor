import { getNextMarketOpenDate, formatExecutionTime } from '../../../src/orders/utils/market-hours.util';

describe('MarketHoursUtil', () => {
  describe('getNextMarketOpenDate', () => {
    it('should return current date if within market hours on weekday', () => {
      const monday = new Date('2024-01-15T10:00:00Z'); // Monday 10 AM
      const result = getNextMarketOpenDate(monday);
      expect(result.getDay()).toBe(1); // Monday
    });

    it('should move to Monday if given Sunday', () => {
      const sunday = new Date('2024-01-14T10:00:00Z'); // Sunday
      const result = getNextMarketOpenDate(sunday);
      expect(result.getDay()).toBe(1); // Monday
    });

    it('should move to Monday if given Saturday', () => {
      const saturday = new Date('2024-01-13T10:00:00Z'); // Saturday
      const result = getNextMarketOpenDate(saturday);
      expect(result.getDay()).toBe(1); // Monday
    });
  });

  describe('formatExecutionTime', () => {
    it('should format date as ISO string', () => {
      const date = new Date('2024-01-15T10:00:00Z');
      const result = formatExecutionTime(date);
      expect(result).toBe(date.toISOString());
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });
});


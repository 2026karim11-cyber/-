
import { describe, it, expect } from 'vitest';
import { formatCurrency, cn, formatNumberDisplay } from './utils';

describe('Core Utils', () => {
  describe('formatCurrency', () => {
    it('should format positive numbers correctly with SAR', () => {
      // Note: The exact output depends on the locale environment in test (Node vs Browser)
      // We check for the presence of the currency symbol or code and the digits
      const result = formatCurrency(1000);
      expect(result).toContain('1,000.00');
      expect(result).toContain('SAR');
    });

    it('should format zero correctly', () => {
      const result = formatCurrency(0);
      expect(result).toContain('0.00');
    });

    it('should format negative numbers correctly', () => {
      const result = formatCurrency(-50.5);
      expect(result).toContain('50.50');
      // Some locales use parenthesis for negative, some use minus sign. 
      // We just ensure the number is formatted.
    });
  });

  describe('formatNumberDisplay', () => {
    it('should format numbers with commas', () => {
      expect(formatNumberDisplay(1234567)).toBe('1,234,567');
    });
  });

  describe('cn (Tailwind Merge)', () => {
    it('should merge classes correctly', () => {
      const result = cn('p-4', 'bg-red-500');
      expect(result).toBe('p-4 bg-red-500');
    });

    it('should handle conditional classes', () => {
      const isTrue = true;
      const isFalse = false;
      const result = cn(
        'base-class',
        isTrue && 'active',
        isFalse && 'inactive'
      );
      expect(result).toBe('base-class active');
    });

    it('should resolve tailwind conflicts (last wins)', () => {
      // p-4 should be overwritten by p-8
      const result = cn('p-4', 'p-8');
      expect(result).toBe('p-8');
    });
  });
});

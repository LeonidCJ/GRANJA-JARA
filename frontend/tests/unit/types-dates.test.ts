import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  formatPEN,
  formatRelativeTime,
  getPeruDateIso,
  getPeruTodayIso,
  getPreviousMonthPrefix,
  getShortDisplayName,
} from '@/lib/types';

afterEach(() => {
  vi.useRealTimers();
});

describe('types & date helpers (America/Lima)', () => {
  describe('getPeruDateIso', () => {
    it('returns the previous calendar day during 00:00–04:59 UTC', () => {
      expect(getPeruDateIso(new Date('2027-01-01T00:00:00Z'))).toBe('2026-12-31');
      expect(getPeruDateIso(new Date('2027-01-01T04:59:59Z'))).toBe('2026-12-31');
      expect(getPeruDateIso(new Date('2026-03-01T03:15:00Z'))).toBe('2026-02-28');
    });

    it('returns the same calendar day at or after 05:00 UTC', () => {
      expect(getPeruDateIso(new Date('2027-01-01T05:00:00Z'))).toBe('2027-01-01');
      expect(getPeruDateIso(new Date('2026-03-01T14:30:00Z'))).toBe('2026-03-01');
      expect(getPeruDateIso(new Date('2026-11-30T23:59:59Z'))).toBe('2026-11-30');
    });
  });

  describe('getPeruTodayIso', () => {
    it('formats 2027-01-01T03:30:00Z as 2026-12-31 in America/Lima', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2027-01-01T03:30:00Z'));
      expect(getPeruTodayIso()).toBe('2026-12-31');
    });
  });

  describe('getPreviousMonthPrefix', () => {
    it('handles year rollover and standard month boundaries', () => {
      expect(getPreviousMonthPrefix('2027-01-01')).toBe('2026-12');
      expect(getPreviousMonthPrefix('2026-03-10')).toBe('2026-02');
      expect(getPreviousMonthPrefix('2026-11-30')).toBe('2026-10');
    });

    it('falls back safely when input is malformed', () => {
      expect(getPreviousMonthPrefix('invalid-date')).toBe('invalid');
    });
  });

  describe('formatPEN', () => {
    it('returns "A cotizar" for null, undefined, or NaN', () => {
      expect(formatPEN(null)).toBe('A cotizar');
      expect(formatPEN(undefined)).toBe('A cotizar');
      expect(formatPEN(Number.NaN)).toBe('A cotizar');
    });

    it('formats positive and zero amounts in Peruvian soles with 2 decimals', () => {
      expect(formatPEN(0)).toBe('S/ 0.00');
      expect(formatPEN(25)).toBe('S/ 25.00');
      expect(formatPEN(1234.5)).toMatch(/^S\/ 1[,\s]?234\.50$/);
    });
  });

  describe('getShortDisplayName', () => {
    it('prioritizes nickname, then first name word, then email prefix, then default', () => {
      expect(
        getShortDisplayName({ nickname: '  Lucho  ', full_name: 'Luis Jara' }, 'luis@example.com')
      ).toBe('Lucho');
      expect(
        getShortDisplayName({ nickname: '   ', full_name: 'Janine Jara Pérez' }, 'j@example.com')
      ).toBe('Janine');
      expect(getShortDisplayName({ full_name: '' }, 'cliente@example.com')).toBe('cliente');
      expect(getShortDisplayName(null, null)).toBe('Mi cuenta');
    });
  });

  describe('formatRelativeTime', () => {
    it('formats recent intervals relative to current time', () => {
      vi.useFakeTimers();
      const base = new Date('2026-12-30T15:00:00Z');
      vi.setSystemTime(base);

      expect(formatRelativeTime('2026-12-30T14:59:40Z')).toBe('Ahora');
      expect(formatRelativeTime('2026-12-30T15:01:00Z')).toBe('Ahora');
      expect(formatRelativeTime('2026-12-30T14:45:00Z')).toBe('Hace 15 min');
      expect(formatRelativeTime('2026-12-30T12:00:00Z')).toBe('Hace 3 h');
      expect(formatRelativeTime('2026-12-29T12:00:00Z')).toBe('Ayer');

      const older = formatRelativeTime('2026-12-20T12:00:00Z');
      expect(older).toContain('20');
    });
  });
});

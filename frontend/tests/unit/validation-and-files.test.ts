import { describe, expect, it } from 'vitest';
import {
  validateDeliveryAddress,
  validateEmail,
  validateFullName,
  validatePhone,
} from '@/lib/form-validation';
import { classifyPeruCoordinates } from '@/lib/geo-delivery';
import {
  assertValidVoucherPath,
  isValidUuid,
  purgeLegacyAuthStorage,
  validateImageMagicBytes,
} from '@/lib/supabase';
import { toSafeLocalImageUrl } from '@/lib/types';

function makeFile(bytes: number[], name = 'test.bin', type = 'application/octet-stream'): File {
  return new File([new Uint8Array(bytes)], name, { type });
}

function makeFtypBytes(brand: string): number[] {
  const b = Array.from(brand).map((ch) => ch.charCodeAt(0));
  return [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, ...b, 0x00, 0x00, 0x00, 0x00];
}

describe('validation, file magic bytes, geo & legacy storage purge', () => {
  describe('validateImageMagicBytes', () => {
    it('accepts valid JPEG, 8-byte PNG, WebP, and HEIC/MIF1 signatures', async () => {
      await expect(
        validateImageMagicBytes(makeFile([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10], 'a.jpg'))
      ).resolves.toBe('image/jpeg');

      await expect(
        validateImageMagicBytes(
          makeFile([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00], 'a.png')
        )
      ).resolves.toBe('image/png');

      await expect(
        validateImageMagicBytes(
          makeFile([0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50], 'a.webp')
        )
      ).resolves.toBe('image/webp');

      await expect(
        validateImageMagicBytes(makeFile(makeFtypBytes('heic'), 'a.heic'))
      ).resolves.toBe('image/heic');

      await expect(
        validateImageMagicBytes(makeFile(makeFtypBytes('mif1'), 'a.heif'))
      ).resolves.toBe('image/heic');
    });

    it('rejects truncated 4-byte PNG signature', async () => {
      await expect(
        validateImageMagicBytes(makeFile([0x89, 0x50, 0x4e, 0x47], 'truncated.png'))
      ).rejects.toThrow(/JPG, PNG, WebP o HEIC/i);
    });

    it('rejects MP4, MOV, and M4A containers disguised as images', async () => {
      for (const brand of ['isom', 'mp42', 'qt  ', 'M4A ']) {
        await expect(
          validateImageMagicBytes(makeFile(makeFtypBytes(brand), `fake-${brand.trim()}.heic`))
        ).rejects.toThrow(/JPG, PNG, WebP o HEIC/i);
      }
    });

    it('rejects 0-byte files and files exceeding 5 MB', async () => {
      await expect(validateImageMagicBytes(makeFile([], 'empty.jpg'))).rejects.toThrow(
        /vacío/i
      );

      const oversized = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'huge.jpg', {
        type: 'image/jpeg',
      });
      await expect(validateImageMagicBytes(oversized)).rejects.toThrow(/5 MB/i);
    });
  });

  describe('isValidUuid & assertValidVoucherPath', () => {
    const validUuid = '11111111-1111-4111-8111-111111111111';

    it('validates canonical UUID strings', () => {
      expect(isValidUuid(validUuid)).toBe(true);
      expect(isValidUuid(validUuid.toUpperCase())).toBe(true);
      expect(isValidUuid('not-a-uuid')).toBe(false);
      expect(isValidUuid('')).toBe(false);
      expect(isValidUuid(null)).toBe(false);
    });

    it('accepts safe voucher paths and rejects traversal/malformed paths', () => {
      expect(assertValidVoucherPath(`${validUuid}/voucher-1700000000.jpg`)).toBe(
        `${validUuid}/voucher-1700000000.jpg`
      );
      expect(() => assertValidVoucherPath(`${validUuid}/../secret.jpg`)).toThrow();
      expect(() => assertValidVoucherPath(`${validUuid}//voucher.jpg`)).toThrow();
      expect(() => assertValidVoucherPath(`${validUuid}\\voucher.jpg`)).toThrow();
      expect(() => assertValidVoucherPath('other-folder/voucher.jpg')).toThrow();
      expect(() => assertValidVoucherPath('')).toThrow();
    });
  });

  describe('toSafeLocalImageUrl', () => {
    it('allows clean /images/ paths and rejects external or traversal URLs', () => {
      expect(toSafeLocalImageUrl('/images/logo-granja-jara.png')).toBe(
        '/images/logo-granja-jara.png'
      );
      expect(toSafeLocalImageUrl('https://evil.example/a.png')).toBeNull();
      expect(toSafeLocalImageUrl('/images/../secret.png')).toBeNull();
      expect(toSafeLocalImageUrl('/images//a.png')).toBeNull();
      expect(toSafeLocalImageUrl('/images\\a.png')).toBeNull();
      expect(toSafeLocalImageUrl('javascript:alert(1)')).toBeNull();
      expect(toSafeLocalImageUrl(null)).toBeNull();
    });
  });

  describe('form-validation helpers', () => {
    it('validates full name, phone, email, and delivery address rules', () => {
      expect(validateFullName('')).toBeTruthy();
      expect(validateFullName('A')).toBeTruthy();
      expect(validateFullName('Ana Jara')).toBeNull();

      expect(validatePhone('')).toBeTruthy();
      expect(validatePhone('92831')).toBeTruthy();
      expect(validatePhone('928 311 309')).toBeNull();

      expect(validateEmail('')).toBeTruthy();
      expect(validateEmail('correo-invalido')).toBeTruthy();
      expect(validateEmail('cliente@ejemplo.pe')).toBeNull();

      expect(validateDeliveryAddress('', 'ESTABLECIMIENTO')).toBeNull();
      expect(validateDeliveryAddress('', 'ETSA')).toBeTruthy();
      expect(validateDeliveryAddress('ab', 'FRAMEL')).toBeTruthy();
      expect(validateDeliveryAddress('Chachapoyas — ETSA', 'ETSA')).toBeNull();
    });
  });

  describe('classifyPeruCoordinates', () => {
    it('classifies Jumbilla, Amazonas, Lima, and outside regions accurately', () => {
      expect(classifyPeruCoordinates(-5.9019, -77.7989).suggestedMethod).toBe(
        'ESTABLECIMIENTO'
      );
      expect(classifyPeruCoordinates(-6.2317, -77.869).suggestedMethod).toBe('ETSA');
      expect(classifyPeruCoordinates(-12.0464, -77.0428).suggestedMethod).toBe('FRAMEL');
      expect(classifyPeruCoordinates(-13.5319, -71.9675).suggestedMethod).toBeNull();
    });
  });

  describe('purgeLegacyAuthStorage', () => {
    it('removes the 4 legacy auth keys while preserving gj_cart_v1 and pending profile', () => {
      window.localStorage.setItem('gj_admin_session_v1', 'legacy-admin');
      window.localStorage.setItem('gj_customer_session_v1', 'legacy-customer');
      window.localStorage.setItem('gj_mfa_device_token_v1', 'legacy-mfa');
      window.localStorage.setItem('gj_my_orders_v1', 'legacy-orders');
      window.localStorage.setItem('gj_cart_v1', '[{"key":"brahma"}]');
      window.localStorage.setItem('gj_pending_customer_profile_v1', '{"full_name":"Test"}');

      purgeLegacyAuthStorage();

      expect(window.localStorage.getItem('gj_admin_session_v1')).toBeNull();
      expect(window.localStorage.getItem('gj_customer_session_v1')).toBeNull();
      expect(window.localStorage.getItem('gj_mfa_device_token_v1')).toBeNull();
      expect(window.localStorage.getItem('gj_my_orders_v1')).toBeNull();
      expect(window.localStorage.getItem('gj_cart_v1')).toBe('[{"key":"brahma"}]');
      expect(window.localStorage.getItem('gj_pending_customer_profile_v1')).toBe(
        '{"full_name":"Test"}'
      );
    });
  });
});

import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { CartProvider, useCart } from '@/lib/cart-context';
import type { ReactNode } from 'react';

const wrapper = ({ children }: { children: ReactNode }) => (
  <CartProvider>{children}</CartProvider>
);

describe('CartProvider / useCart', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('transitions hydrated from false to true after mount animation frame', async () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    const origRaf = window.requestAnimationFrame;
    window.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    }) as typeof window.requestAnimationFrame;

    try {
      const { result } = renderHook(() => useCart(), { wrapper });
      expect(result.current.hydrated).toBe(false);

      act(() => {
        for (const cb of rafCallbacks) cb(0);
      });

      expect(result.current.hydrated).toBe(true);
    } finally {
      window.requestAnimationFrame = origRaf;
    }
  });

  it('stores Brahma variants under distinct keys (productId::variant)', async () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.addItem({
        productId: 'brahma',
        name: 'Brahma',
        variantLabel: 'Armiñado negro',
        unitLabel: 'ave',
        unitPrice: null,
        quantity: 2,
        image: '/images/brahma.jpg',
        disponibilidad: 'DISPONIBLE',
      });
      result.current.addItem({
        productId: 'brahma',
        name: 'Brahma',
        variantLabel: 'Perdiz dorado',
        unitLabel: 'ave',
        unitPrice: null,
        quantity: 1,
        image: '/images/brahma.jpg',
        disponibilidad: 'DISPONIBLE',
      });
    });

    expect(result.current.items).toHaveLength(2);
    expect(result.current.items[0].key).toBe('brahma::Armiñado negro');
    expect(result.current.items[1].key).toBe('brahma::Perdiz dorado');
    expect(result.current.totalItems).toBe(3);
  });

  it('enforces the maximum quantity cap of 300 on addItem and updateQuantity', async () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.addItem({
        productId: 'huevos-consumo',
        name: 'Huevos de consumo',
        unitLabel: 'jaba',
        unitPrice: 20,
        quantity: 250,
        image: null,
        disponibilidad: 'DISPONIBLE',
      });
      result.current.addItem({
        productId: 'huevos-consumo',
        name: 'Huevos de consumo',
        unitLabel: 'jaba',
        unitPrice: 20,
        quantity: 120,
        image: null,
        disponibilidad: 'DISPONIBLE',
      });
    });

    expect(result.current.items[0].quantity).toBe(300);

    act(() => {
      result.current.updateQuantity('huevos-consumo', 999);
    });
    expect(result.current.items[0].quantity).toBe(300);

    act(() => {
      result.current.updateQuantity('huevos-consumo', 0);
    });
    expect(result.current.items).toHaveLength(0);
  });

  it('distinguishes fixed carts from mixed/quoted carts', async () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.addItem({
        productId: 'huevos-fertiles',
        name: 'Huevos fértiles',
        unitLabel: 'unidad',
        unitPrice: 10,
        quantity: 3,
        image: null,
        disponibilidad: 'DISPONIBLE',
      });
    });

    expect(result.current.hasQuotedItems).toBe(false);
    expect(result.current.estimatedTotal).toBe(30);

    act(() => {
      result.current.addItem({
        productId: 'orpington',
        name: 'Orpington',
        unitLabel: 'ave',
        unitPrice: null,
        quantity: 1,
        image: null,
        disponibilidad: 'BAJO_PEDIDO',
      });
    });

    expect(result.current.hasQuotedItems).toBe(true);
    expect(result.current.estimatedTotal).toBeNull();
  });

  it('syncCatalog updates prices and AGOTADO availability and flags hasUnavailableItems', async () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.addItem({
        productId: 'silkie',
        name: 'Silkie',
        unitLabel: 'ave',
        unitPrice: 80,
        quantity: 2,
        image: null,
        disponibilidad: 'DISPONIBLE',
      });
    });

    expect(result.current.hasUnavailableItems).toBe(false);
    expect(result.current.estimatedTotal).toBe(160);

    act(() => {
      result.current.syncCatalog({
        silkie: { unitPrice: 95, disponibilidad: 'AGOTADO' },
      });
    });

    expect(result.current.items[0].unitPrice).toBe(95);
    expect(result.current.items[0].disponibilidad).toBe('AGOTADO');
    expect(result.current.hasUnavailableItems).toBe(true);
    expect(result.current.estimatedTotal).toBe(190);
  });

  it('rejects addItem when disponibilidad is AGOTADO', async () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.addItem({
        productId: 'cochinchino',
        name: 'Cochinchino',
        unitLabel: 'ave',
        unitPrice: 120,
        quantity: 1,
        image: null,
        disponibilidad: 'AGOTADO',
      });
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.totalItems).toBe(0);
  });

  it('recovers gracefully from corrupted localStorage content', async () => {
    window.localStorage.setItem('gj_cart_v1', '{not valid json');

    const { result } = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    expect(result.current.items).toEqual([]);
    expect(result.current.totalItems).toBe(0);
    expect(result.current.estimatedTotal).toBeNull();
  });
});

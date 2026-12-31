import { expect, test } from '@playwright/test';

test.describe('Granja Jara E2E smoke suite', () => {
  test('1. /catalogo -> add product -> CartDrawer -> /checkout (hydrated & empty states)', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // Block all external Supabase REST calls (products, business_settings, etc.)
    // so CI with a non-resolving dummy NEXT_PUBLIC_SUPABASE_URL stays deterministic
    await page.route('**/rest/v1/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      })
    );

    // Check empty /checkout state first
    await page.goto('/checkout');
    await expect(page.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible();

    // Navigate to /catalogo and add a product
    await page.goto('/catalogo');
    const addButton = page
      .getByRole('button', { name: /Agregar al carrito|Agregar para cotizar/i })
      .first();
    await expect(addButton).toBeVisible();
    await addButton.click();

    // Open CartDrawer from the just-added button
    const openCartButton = page.getByRole('button', { name: /Agregado · Ver pedido/i }).first();
    await expect(openCartButton).toBeVisible();
    await openCartButton.click();

    const drawer = page.getByRole('dialog', { name: 'Carrito de compras' });
    await expect(drawer).toBeVisible();

    // Proceed to /checkout from drawer
    const checkoutLink = drawer.getByRole('link', {
      name: /Ir a pagar|Ir a solicitar cotización/i,
    });
    await expect(checkoutLink).toBeVisible();
    await checkoutLink.click();

    await expect(page).toHaveURL(/\/checkout$/);
    await expect(
      page.getByRole('heading', { name: /Finalizar pedido y pago|Solicitar cotización/i })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Tu carrito está vacío' })).toHaveCount(0);

    expect(
      consoleErrors.filter((e) => !e.includes('favicon')),
      `Unexpected console errors: ${consoleErrors.join('; ')}`
    ).toEqual([]);
  });

  test('2. GET /admin without cookie returns 307 to /admin/login without AdminApp or "Primera vez"', async ({
    request,
    page,
  }) => {
    const directRes = await request.get('/admin', { maxRedirects: 0 });
    expect(directRes.status()).toBe(307);
    expect(directRes.headers()['location']).toMatch(/\/admin\/login$/);
    expect(directRes.headers()['cache-control']).toContain('no-store');

    const bodyText = await directRes.text();
    expect(bodyText).not.toContain('AdminApp');

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole('heading', { name: 'Bienvenido' })).toBeVisible();
    await expect(page.getByText(/Primera vez/i)).toHaveCount(0);
    await expect(page.getByLabel(/Correo electrónico/i)).toBeVisible();

    // Seed legacy auth keys + valid cart, reload /admin/login, verify legacy keys are purged while cart stays intact
    await page.evaluate(() => {
      window.localStorage.setItem('gj_admin_session_v1', '{"access_token":"legacy"}');
      window.localStorage.setItem('gj_customer_session_v1', '{"access_token":"legacy"}');
      window.localStorage.setItem('gj_mfa_device_token_v1', 'legacy-device');
      window.localStorage.setItem('gj_cart_v1', '[{"productId":"huevos-fertiles","quantity":2}]');
    });
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Bienvenido' })).toBeVisible();
    const storageCheck = await page.evaluate(() => ({
      adminLegacy: window.localStorage.getItem('gj_admin_session_v1'),
      customerLegacy: window.localStorage.getItem('gj_customer_session_v1'),
      mfaLegacy: window.localStorage.getItem('gj_mfa_device_token_v1'),
      cart: window.localStorage.getItem('gj_cart_v1'),
      cookies: document.cookie,
    }));
    expect(storageCheck.adminLegacy).toBeNull();
    expect(storageCheck.customerLegacy).toBeNull();
    expect(storageCheck.mfaLegacy).toBeNull();
    expect(storageCheck.cart).toContain('huevos-fertiles');
    expect(storageCheck.cookies).not.toContain('access_token');
    expect(storageCheck.cookies).not.toContain('refresh_token');
    expect(storageCheck.cookies).not.toContain('gj_admin_session');
    expect(storageCheck.cookies).not.toContain('gj_customer_session');
  });

  test('3. /pedido/GJ-999?token=... strips token to hash, sets privacy headers, and shows controlled not-found', async ({
    page,
  }) => {
    const fakeToken = '11111111-1111-4111-8111-111111111111';

    await page.route('**/rest/v1/orders*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      })
    );
    await page.route('**/rest/v1/business_settings*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      })
    );

    const response = await page.goto(`/pedido/GJ-999?token=${fakeToken}`);
    expect(response).not.toBeNull();
    const headers = response!.headers();
    expect(headers['referrer-policy']).toBe('no-referrer');
    expect(headers['x-robots-tag']).toBe('noindex, nofollow, noarchive');

    await expect(page.getByRole('heading', { name: 'Pedido no encontrado' })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/pedido/GJ-999#token=${fakeToken}$`));
    expect(new URL(page.url()).searchParams.has('token')).toBe(false);
  });

  test('4. /manifest.webmanifest is valid without /admin and /checkout sets Permissions-Policy & strict CSP', async ({
    request,
  }) => {
    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifestText = await manifestRes.text();
    expect(manifestText).not.toContain('/admin');

    const manifest = JSON.parse(manifestText) as {
      name?: string;
      start_url?: string;
      icons?: unknown[];
      shortcuts?: Array<{ url?: string }>;
    };
    expect(manifest.name).toContain('Granja Jara');
    expect(manifest.start_url).toBe('/');
    expect(Array.isArray(manifest.icons) && manifest.icons.length > 0).toBe(true);
    expect((manifest.shortcuts ?? []).some((s) => s.url?.includes('/admin'))).toBe(false);

    const checkoutRes = await request.get('/checkout');
    expect(checkoutRes.status()).toBe(200);
    const headers = checkoutRes.headers();
    expect(headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=(self)');
    expect(headers['content-security-policy']).toBeTruthy();
    expect(headers['content-security-policy']).not.toContain('*.supabase.co');
  });
});

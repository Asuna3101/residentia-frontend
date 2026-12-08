// e2e/auth.spec.js — Módulo 1: Autenticación
// Aplica la política de fluctuación documentada en el Tema Individual 2 (0.9.6):
//   1. Nunca waitForTimeout para sincronizar — solo aserciones web-first con auto-espera.
//   2. Datos únicos por corrida (Date.now()) — evita estado residual entre ejecuciones.
//   3. Ninguna dependencia de servicios externos reales — el token de invitación se lee
//      del backend (/dev/test-helpers), no del proveedor de email real.
//   4. Cada test usa su propio browser context (aislamiento de sesión gratis en Playwright).
const { test, expect } = require('@playwright/test');

const API_URL = process.env.API_URL || 'http://localhost:4000';
const SUPER_ADMIN = { correo: 'admin@residentia.pe', password: 'Admin1234' };

async function login(page, correo, password) {
  await page.goto('/login');
  await page.fill('[data-testid="login-email"]', correo);
  await page.fill('[data-testid="login-password"]', password);
  await page.click('[data-testid="login-submit"]');
}

test.describe('Autenticación — login y sesión', () => {
  test('login exitoso redirige al perfil', async ({ page }) => {
    await login(page, SUPER_ADMIN.correo, SUPER_ADMIN.password);
    await expect(page).toHaveURL(/\/profile/, { timeout: 10_000 });
    await expect(page.locator('[data-testid="profile-card"]')).toBeVisible();
  });

  test('contraseña incorrecta muestra error y no navega', async ({ page }) => {
    await login(page, SUPER_ADMIN.correo, 'contraseña-incorrecta');
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('correo inexistente muestra error genérico', async ({ page }) => {
    await login(page, `noexiste.${Date.now()}@example.com`, 'Test12345');
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('cerrar sesión regresa a login', async ({ page }) => {
    await login(page, SUPER_ADMIN.correo, SUPER_ADMIN.password);
    await expect(page).toHaveURL(/\/profile/, { timeout: 10_000 });

    page.once('dialog', (dialog) => dialog.accept());
    await page.click('button:has-text("Cerrar sesión")');
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });
  });
});

test.describe('Autenticación — alta por invitación (HU-03)', () => {
  test('activar cuenta desde invitación y loguearse con ella', async ({ page, request }) => {
    const correo = `e2e_${Date.now()}@example.com`; // dato único por corrida

    await login(page, SUPER_ADMIN.correo, SUPER_ADMIN.password);
    await expect(page).toHaveURL(/\/profile/, { timeout: 10_000 });

    // Enviar invitación como super_admin
    await page.goto('/invite');
    await page.fill('[data-testid="invite-email"]', correo);
    await page.click('[data-testid="invite-submit"]');
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();

    // El token se lee directo del backend: en E2E nunca se depende del proveedor de
    // email real (dev/flaky-demo solo loguean en consola), ver 0.9.6 §6.4 y §8.
    const tokenResponse = await request.get(
      `${API_URL}/dev/test-helpers/invitations/latest?correo=${encodeURIComponent(correo)}`
    );
    expect(tokenResponse.ok()).toBeTruthy();
    const { token } = await tokenResponse.json();
    expect(token).toBeTruthy();

    // Cerrar sesión del super_admin antes de activar la cuenta nueva
    page.once('dialog', (dialog) => dialog.accept());
    await page.click('button:has-text("Cerrar sesión")');
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });

    // Activar la cuenta con el token
    await page.goto(`/invitation?token=${token}`);
    await page.fill('[data-testid="invitation-nombre"]', 'E2E');
    await page.fill('[data-testid="invitation-apellido"]', 'Tester');
    await page.fill('[data-testid="invitation-password"]', 'Test12345');
    await page.fill('[data-testid="invitation-password-confirm"]', 'Test12345');
    await page.click('[data-testid="invitation-submit"]');
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });

    // Loguearse con la cuenta recién creada
    await login(page, correo, 'Test12345');
    await expect(page).toHaveURL(/\/profile/, { timeout: 10_000 });
    await expect(page.locator('[data-testid="profile-card"]')).toContainText('E2E');
  });

  test('invitación con token inexistente muestra mensaje claro', async ({ page }) => {
    await page.goto('/invitation?token=token-que-no-existe');
    await expect(page.locator('.error-msg')).toContainText('invitación válida', { ignoreCase: true });
  });

  test('contraseñas que no coinciden bloquean la activación', async ({ page, request }) => {
    const correo = `e2e_mismatch_${Date.now()}@example.com`;

    await login(page, SUPER_ADMIN.correo, SUPER_ADMIN.password);
    await expect(page).toHaveURL(/\/profile/, { timeout: 10_000 });

    await page.goto('/invite');
    await page.fill('[data-testid="invite-email"]', correo);
    await page.click('[data-testid="invite-submit"]');
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();

    const tokenResponse = await request.get(
      `${API_URL}/dev/test-helpers/invitations/latest?correo=${encodeURIComponent(correo)}`
    );
    const { token } = await tokenResponse.json();

    page.once('dialog', (dialog) => dialog.accept());
    await page.click('button:has-text("Cerrar sesión")');
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });

    await page.goto(`/invitation?token=${token}`);
    await page.fill('[data-testid="invitation-nombre"]', 'E2E');
    await page.fill('[data-testid="invitation-apellido"]', 'Tester');
    await page.fill('[data-testid="invitation-password"]', 'Test12345');
    await page.fill('[data-testid="invitation-password-confirm"]', 'Distinta12345');
    await page.click('[data-testid="invitation-submit"]');

    await expect(page.locator('[data-testid="error-message"]')).toContainText('no coinciden');
    await expect(page).toHaveURL(/\/invitation/);
  });
});

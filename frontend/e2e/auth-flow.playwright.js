const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const baseUrl = process.env.APP_URL || 'http://localhost:3000';
const uniqueId = Date.now();
const testUser = {
  nombre: 'Playwright',
  apellido: 'Tester',
  correo: `playwright.${uniqueId}@example.com`,
  password: 'Test12345',
};

const reportDir = path.join(__dirname, 'reports');
const reportPath = path.join(reportDir, 'playwright-auth-report.html');

function writeReport({ status, startedAt, finishedAt, details }) {
  fs.mkdirSync(reportDir, { recursive: true });

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Reporte Playwright - Auth Flow</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 32px; color: #111; }
    .card { max-width: 900px; border: 1px solid #ddd; border-radius: 12px; padding: 24px; }
    .ok { color: #0a7a2f; }
    .error { color: #b00020; }
    pre { background: #f6f8fa; padding: 16px; border-radius: 8px; overflow: auto; }
    table { border-collapse: collapse; width: 100%; }
    td { padding: 8px 0; vertical-align: top; }
    td:first-child { width: 180px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Reporte Playwright - Auth Flow</h1>
    <p class="${status === 'PASS' ? 'ok' : 'error'}"><strong>Estado:</strong> ${status}</p>
    <table>
      <tr><td>Inicio</td><td>${startedAt}</td></tr>
      <tr><td>Fin</td><td>${finishedAt}</td></tr>
      <tr><td>Frontend</td><td>${baseUrl}</td></tr>
      <tr><td>Usuario</td><td>${testUser.correo}</td></tr>
    </table>
    <h2>Detalles</h2>
    <pre>${details}</pre>
  </div>
</body>
</html>`;

  fs.writeFileSync(reportPath, html, 'utf8');
}

async function run() {
  const startedAt = new Date().toISOString();
  const browser = await chromium.launch({ headless: false, slowMo: 300 });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto(`${baseUrl}/register`, { waitUntil: 'networkidle' });

    await page.fill('[data-testid="register-name"]', testUser.nombre);
    await page.fill('[data-testid="register-lastname"]', testUser.apellido);
    await page.fill('[data-testid="register-email"]', testUser.correo);
    await page.fill('[data-testid="register-password"]', testUser.password);

    await page.click('[data-testid="register-submit"]');
    await page.waitForLoadState('networkidle');

    const afterRegisterUrl = page.url();
    if (afterRegisterUrl.includes('/login')) {
      await page.fill('[data-testid="login-email"]', testUser.correo);
      await page.fill('[data-testid="login-password"]', testUser.password);
      await page.click('[data-testid="login-submit"]');
      await page.waitForURL('**/user/profile', { timeout: 10000 });
    } else {
      await page.waitForURL('**/user/profile', { timeout: 10000 });
    }

    const profileText = await page.textContent('[data-testid="profile-card"]');

    if (!profileText.includes(testUser.nombre) || !profileText.includes(testUser.correo)) {
      throw new Error('El perfil no muestra los datos esperados después del login');
    }

    await page.click('[data-testid="logout-button"]');
    await page.waitForURL('**/login', { timeout: 10000 });

    const finishedAt = new Date().toISOString();
    writeReport({
      status: 'PASS',
      startedAt,
      finishedAt,
      details: [
        'Registro completado',
        'Login completado',
        'Redirección a /user/profile verificada',
        'Logout verificado',
      ].join('\n'),
    });

    console.log(`Reporte Playwright generado en ${reportPath}`);
  } catch (err) {
    const finishedAt = new Date().toISOString();
    writeReport({ status: 'FAIL', startedAt, finishedAt, details: err.stack || err.message });
    console.error(err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run();

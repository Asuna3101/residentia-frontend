const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');

const baseUrl = process.env.APP_URL || 'http://localhost:3000';
const uniqueId = Date.now();
const testUser = {
  nombre: 'Selenium',
  apellido: 'Tester',
  correo: `selenium.${uniqueId}@example.com`,
  password: 'Test12345',
};

const reportDir = path.join(__dirname, 'reports');
const reportPath = path.join(reportDir, 'auth-flow-report.html');

function writeReport({ status, startedAt, finishedAt, details }) {
  fs.mkdirSync(reportDir, { recursive: true });

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Reporte Selenium - Auth Flow</title>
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
    <h1>Reporte Selenium - Auth Flow</h1>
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

async function fillField(driver, selector, value) {
  const field = await driver.wait(until.elementLocated(By.css(selector)), 10000);
  await field.clear();
  await field.sendKeys(value);
}

async function waitForPath(driver, expectedPath) {
  await driver.wait(until.urlContains(expectedPath), 10000);
}

async function run() {
  const startedAt = new Date().toISOString();
  const options = new chrome.Options();
  // headless desactivado para grabar video del funcionamiento
  options.addArguments('--no-sandbox');
  options.addArguments('--disable-dev-shm-usage');
  options.addArguments('--window-size=1280,720');

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build();

  try {
    await driver.get(`${baseUrl}/register`);

    await fillField(driver, '[data-testid="register-name"]', testUser.nombre);
    await fillField(driver, '[data-testid="register-lastname"]', testUser.apellido);
    await fillField(driver, '[data-testid="register-email"]', testUser.correo);
    await fillField(driver, '[data-testid="register-password"]', testUser.password);

    await driver.findElement(By.css('[data-testid="register-submit"]')).click();
    // allow either redirect to /login (old flow) or /user/profile (autologin)
    await driver.sleep(1000);
    const currentUrl = await driver.getCurrentUrl();
    if (currentUrl.includes('/login')) {
      await fillField(driver, '[data-testid="login-email"]', testUser.correo);
      await fillField(driver, '[data-testid="login-password"]', testUser.password);
      await driver.findElement(By.css('[data-testid="login-submit"]')).click();
      await waitForPath(driver, '/user/profile');
    } else {
      await waitForPath(driver, '/user/profile');
    }

    const profileCard = await driver.wait(until.elementLocated(By.css('[data-testid="profile-card"]')), 10000);
    const profileText = await profileCard.getText();

    if (!profileText.includes(testUser.nombre) || !profileText.includes(testUser.correo)) {
      throw new Error('El perfil no muestra los datos esperados después del login');
    }

    await driver.findElement(By.css('[data-testid="logout-button"]')).click();
    await waitForPath(driver, '/login');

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

    console.log(`Reporte generado en ${reportPath}`);
  } finally {
    await driver.quit();
  }
}

run().catch((error) => {
  const finishedAt = new Date().toISOString();
  writeReport({
    status: 'FAIL',
    startedAt: finishedAt,
    finishedAt,
    details: error.stack || error.message || String(error),
  });
  console.error(error);
  process.exit(1);
});
import { test, expect } from '@playwright/test';

test('diagnose deployed website', async ({ page }) => {
  page.on('console', msg => {
    console.log(`BROWSER CONSOLE [${msg.type()}]: ${msg.text()}`);
  });

  page.on('pageerror', err => {
    console.error(`BROWSER ERROR: ${err.message}`);
    console.error(err.stack);
  });

  console.log("Navigating to https://gravity-glitch.vercel.app ...");
  await page.goto('https://gravity-glitch.vercel.app', { waitUntil: 'networkidle' });
  
  console.log("Waiting 4 seconds for preloader to finish...");
  await page.waitForTimeout(4000);

  console.log("Taking screenshot of load state...");
  await page.screenshot({ path: 'scratch_screenshot.png' });
  console.log("Diagnostics complete.");
});

test('diagnose local website', async ({ page }) => {
  page.on('console', msg => {
    console.log(`LOCAL CONSOLE [${msg.type()}]: ${msg.text()}`);
  });

  page.on('pageerror', err => {
    console.error(`LOCAL ERROR: ${err.message}`);
    console.error(err.stack);
  });

  console.log("Navigating to http://localhost:5173 ...");
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
  
  console.log("Waiting 4 seconds for preloader to finish...");
  await page.waitForTimeout(4000);

  console.log("Taking screenshot of local load state...");
  await page.screenshot({ path: 'localhost_screenshot.png' });
  console.log("Local diagnostics complete.");
});

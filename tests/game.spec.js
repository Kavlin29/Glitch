import { test, expect } from '@playwright/test';

test.describe('Gravity Glitch E2E Gameplay Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the local server with skipTutorial parameter
    await page.goto('/?skipTutorial=true');

    // Wait for the preloader to vanish
    await page.waitForSelector('#preloader', { state: 'detached', timeout: 5000 });

    // 1. Click "Enter Engine" on the Title screen
    const enterBtn = page.locator('text=Enter Engine');
    await expect(enterBtn).toBeVisible();
    await enterBtn.click({ force: true });

    // 2. Register user profile to enter instructions (AUTH screen is now shown first)
    const usernameInput = page.locator('input[placeholder="Enter alias..."]');
    const cipherInput = page.locator('input[placeholder="••••••••"]');
    const toggleLink = page.locator('text=No profile decrypt? Construct new profile');
    
    await expect(toggleLink).toBeVisible();
    await toggleLink.click({ force: true });

    await usernameInput.fill('E2E_TESTER');
    await cipherInput.fill('SECURE_PASSWORD');

    const registerBtn = page.locator('text=Register Profile');
    await expect(registerBtn).toBeVisible();
    await registerBtn.click({ force: true });

    // 3. Click proceed button on the instructions screen (INFO screen is now shown after AUTH)
    const proceedBtn = page.locator('text=PROCEED TO ENGINE DASHBOARD');
    await expect(proceedBtn).toBeVisible();
    await proceedBtn.click({ force: true });

    // 4. Click Level 1 "Secure Core" card to enter gameplay
    const secureCoreCard = page.locator('text=Secure Core');
    await expect(secureCoreCard).toBeVisible();
    await secureCoreCard.click({ force: true });
  });

  test('should load the home page and verify the main visual layout', async ({ page }) => {
    // Assert page title exists
    await expect(page).toHaveTitle(/Anti-Gravity/i);

    // Assert main header exists and contains NEURAL LIFT MATRIX
    await expect(page.locator('h1')).toContainText('NEURAL LIFT MATRIX');

    // Confirm that the canvas is visible
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();

    // Confirm stats items are visible
    await expect(page.locator('text=HARVEST SPEED')).toBeVisible();
    await expect(page.locator('text=CLOSE CALLS')).toBeVisible();
    await expect(page.locator('text=CURRENT LEVEL')).toBeVisible();
  });

  test('should handle gravity override activation and deactivation', async ({ page }) => {
    const overrideBtn = page.locator('button:has-text("OVERRIDE SECURITY"), button:has-text("ALTERING GRAVITY")');
    await expect(overrideBtn).toBeVisible();

    // Simulate mouse down on the override button
    await overrideBtn.dispatchEvent('mousedown');
    await expect(page.locator('text=ALTERING GRAVITY WAVES')).toBeVisible();

    // Simulate mouse up to release the override
    await overrideBtn.dispatchEvent('mouseup');
    await expect(page.locator('text=OVERRIDE SECURITY')).toBeVisible();
  });

  test('should dispatch touch events on mobile D-pad buttons without crashing', async ({ page }) => {
    const dpadUp = page.locator('.main-grid button:has-text("▲")');
    await expect(dpadUp).toBeVisible();

    // Simulate touchstart and touchend
    await dpadUp.dispatchEvent('touchstart');
    await dpadUp.dispatchEvent('touchend');
  });

  test('should trigger game over state upon collision and reset successfully', async ({ page }) => {
    // Click the canvas to focus the input listener
    await page.locator('canvas').click();

    // Verify initial game playing state
    await expect(page.locator('text=CONNECTION LOST // ACCESS DENIED')).not.toBeVisible();

    // Hold down the right arrow key to drive the drone into the center vertical laser gate (fence at x=300)
    await page.keyboard.down('ArrowRight');
    
    // Wait for the caught/game-over screen to appear (maximum 4 seconds timeout)
    const gameOverHeader = page.locator('text=CONNECTION LOST // ACCESS DENIED');
    await expect(gameOverHeader).toBeVisible({ timeout: 4000 });

    // Release key
    await page.keyboard.up('ArrowRight');

    // Verify reset button is shown
    const resetBtn = page.locator('text=🔄 SECURE NEW TUNNEL');
    await expect(resetBtn).toBeVisible();

    // Click the reset button to start a new tunnel
    await resetBtn.click({ force: true });

    // Verify game starts playing again and overlay is hidden
    await expect(gameOverHeader).not.toBeVisible();
    await expect(page.locator('button:has-text("OVERRIDE SECURITY")')).toBeVisible();
  });
});

test.describe('Preloader and Interactive Tutorial E2E Tests', () => {
  test('should show the preloader and then run through the interactive tutorial step-by-step', async ({ page }) => {
    await page.goto('/');

    // 1. Verify preloader is visible (if not already detached) and then wait for it to detach
    const preloader = page.locator('#preloader');
    const isPresent = await preloader.count() > 0;
    if (isPresent) {
      await expect(preloader).toContainText('GRAVITY GLITCH');
    }
    await page.waitForSelector('#preloader', { state: 'detached', timeout: 5000 });

    // 2. Click "Enter Engine" on the Title screen
    await page.locator('text=Enter Engine').click({ force: true });

    // 3. Register user profile to enter instructions (AUTH is shown first)
    const usernameInput = page.locator('input[placeholder="Enter alias..."]');
    const cipherInput = page.locator('input[placeholder="••••••••"]');
    const toggleLink = page.locator('text=No profile decrypt? Construct new profile');
    
    await expect(toggleLink).toBeVisible();
    await toggleLink.click({ force: true });

    await usernameInput.fill('TUTORIAL_TESTER');
    await cipherInput.fill('TUTORIAL_PASSWORD');
    await page.locator('text=Register Profile').click({ force: true });

    // 4. Click proceed button on the instructions screen (INFO is shown after AUTH)
    const proceedBtn = page.locator('text=PROCEED TO ENGINE DASHBOARD');
    await expect(proceedBtn).toBeVisible();
    await proceedBtn.click({ force: true });

    // 5. Click Level 1 "Secure Core" card to enter gameplay
    await page.locator('text=Secure Core').click({ force: true });

    // 6. Verify Tutorial Step 1 overlay is visible
    const tutorialHeader = page.locator('text=SYSTEM INSTRUCTION // STEP 1 OF 3');
    await expect(tutorialHeader).toBeVisible();
    await expect(page.locator('text=Press & HOLD Spacebar')).toBeVisible();

    // 7. Click Next to go to Step 2
    const nextBtn = page.locator('#tutorial-next-btn');
    await page.waitForTimeout(500);
    await nextBtn.click();

    // 8. Verify Tutorial Step 2 overlay is visible
    await expect(page.locator('text=SYSTEM INSTRUCTION // STEP 2 OF 3')).toBeVisible();
    await expect(page.locator('text=Track your real-time score')).toBeVisible();

    // 9. Click Next to go to Step 3
    await page.waitForTimeout(500);
    await page.locator('#tutorial-next-btn').click();

    // 10. Verify Tutorial Step 3 overlay is visible
    await expect(page.locator('text=SYSTEM INSTRUCTION // STEP 3 OF 3')).toBeVisible();
    await expect(page.locator('text=Enable Motion Control')).toBeVisible();

    // 11. Click Finish
    await page.waitForTimeout(500);
    await page.locator('#tutorial-next-btn').click();

    // 12. Verify tutorial overlay is hidden
    await expect(page.locator('text=SYSTEM INSTRUCTION')).not.toBeVisible();

    // 13. Verify localStorage has tutorialSeen flag set to true
    const seen = await page.evaluate(() => localStorage.getItem('tutorialSeen'));
    expect(seen).toBe('true');
  });
});

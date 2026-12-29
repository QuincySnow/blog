import { expect, test } from '@playwright/test';

const postUrl = '/blog/posts/zh/2025-03-01-zsh/';

test('文章详情页可访问且含标题', async ({ page }) => {
	await page.goto(postUrl);
	await expect(page).toHaveURL(/posts\/zh\/2025-03-01-zsh/);
	await expect(page).toHaveTitle(/QuincySnow|zsh/);
	const heading = page.locator('main h1').first();
	await expect(heading).toBeVisible();
	await expect(heading).toContainText(/zsh/i);
});

test('文章页有目录或正文', async ({ page }) => {
	await page.goto(postUrl);
	await expect(page.locator('main .prose-content')).toBeVisible();
});

test('文章页可返回博客列表', async ({ page }) => {
	await page.goto(postUrl);
	await page.locator('nav .internal-links a').filter({ hasText: /Articles|文章/ }).click();
	await expect(page).toHaveURL(/\/blog\/posts\/?$/);
});

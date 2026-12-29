import { expect, test } from '@playwright/test';

test('博客首页可访问且标题正确', async ({ page }) => {
	await page.goto('/blog/');
	await expect(page).toHaveTitle(/QuincySnow/);
});

test('博客首页包含导航链接', async ({ page }) => {
	await page.goto('/blog/');
	const links = page.locator('nav .internal-links a');
	await expect(links).toHaveCount(4);
	for (const name of [/Home|首页/, /Articles|文章/, /Tags|标签/, /About|关于/]) {
		await expect(links.filter({ hasText: name }).first()).toBeVisible();
	}
});

test('首页导航链接带 base 前缀', async ({ page }) => {
	await page.goto('/blog/');
	const about = page.locator('nav .internal-links a').filter({ hasText: /About|关于/ }).first();
	await expect(about).toHaveAttribute('href', /\/blog\/about/);
});

test('主题切换与语言切换按钮存在', async ({ page }) => {
	await page.goto('/blog/');
	await expect(page.locator('.theme-toggle')).toBeVisible();
	await expect(page.locator('.lang-toggle')).toBeVisible();
});

test('文章列表页可访问', async ({ page }) => {
	await page.goto('/blog/posts');
	await expect(page).toHaveURL(/\/blog\/posts\/?$/);
	await expect(page).toHaveTitle(/QuincySnow|文章|Articles/);
});

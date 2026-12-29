import { expect, test } from '@playwright/test';

const postUrl = '/blog/posts/zh/2025-03-01-zsh/';

test('文章详情页可访问且含标题', async ({ page }) => {
	await page.goto(postUrl);
	await expect(page).toHaveURL(/posts\/zh\/2025-03-01-zsh/);
	await expect(page).toHaveTitle(/QuincySnow|zsh/);
	const heading = page.locator('main h1').first();
	await expect(heading).toBeVisible();
	await expect(heading).toContainText(/zsh/i);
	await expect(page.locator('main .date')).toContainText('创建于');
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

test('2K 大屏按比例放大正文与首页，并同步 TOC 高亮', async ({ page }) => {
	await page.setViewportSize({ width: 2560, height: 1440 });
	await page.goto('/blog/');
	const homeWidth = await page
		.locator('.home-main')
		.evaluate((el) => el.getBoundingClientRect().width);
	expect(homeWidth).toBeGreaterThan(960);

	await page.goto('/blog/posts/zh/2026-12-28-flatpak-bazaar-flatseal-guide/');
	const rootSize = await page
		.locator('html')
		.evaluate((el) => getComputedStyle(el).fontSize);
	expect(rootSize).toBe('18px');
	const proseWidth = await page
		.locator('.prose')
		.evaluate((el) => el.getBoundingClientRect().width);
	expect(proseWidth).toBeGreaterThan(840);
	expect(proseWidth).toBeLessThan(870);

	const tocLinks = page.locator('.toc-nav a');
	await expect(tocLinks).toHaveCount(3);
	await tocLinks.nth(1).click();
	await expect(tocLinks.nth(1)).toHaveClass(/active/);
});

test('1100px 以下隐藏 TOC 且正文不被侧栏挤压', async ({ page }) => {
	await page.setViewportSize({ width: 1024, height: 900 });
	await page.goto('/blog/posts/zh/2026-12-28-flatpak-bazaar-flatseal-guide/');
	await expect(page.locator('.toc-sidebar')).toBeHidden();
	const proseWidth = await page
		.locator('.prose')
		.evaluate((el) => el.getBoundingClientRect().width);
	expect(proseWidth).toBeGreaterThan(720);
});

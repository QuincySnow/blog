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

test('首页精选最多两篇且不与最近文章重复', async ({ page }) => {
	await page.goto('/blog/');
	const featured = page.locator('.home-featured:visible .featured-list a');
	const count = await featured.count();
	expect(count).toBeGreaterThan(0);
	expect(count).toBeLessThanOrEqual(2);
	const featuredHrefs = await featured.evaluateAll((els) =>
		els.map((el) => el.getAttribute('href') ?? ''),
	);
	expect(new Set(featuredHrefs).size).toBe(featuredHrefs.length);
	const recentHrefs = await page
		.locator('.post-list:visible a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
	expect(recentHrefs.length).toBeGreaterThan(0);
	for (const href of featuredHrefs) {
		expect(recentHrefs).not.toContain(href);
	}
});

test('首页精选标题随语言切换', async ({ page }) => {
	await page.goto('/blog/?lang=zh');
	await expect(page.locator('.home-featured:visible .home-section-title')).toHaveText('精选');
	await page.goto('/blog/?lang=en');
	await expect(page.locator('.home-featured:visible .home-section-title')).toHaveText('Featured');
});

test('首页 hero 终端标记与列表日期等宽数字', async ({ page }) => {
	await page.goto('/blog/');
	const h1 = page.locator('.home-intro h1');
	await expect(h1).toHaveText('QuincySnow');
	const prompt = await h1.evaluate((el) => getComputedStyle(el, '::before').content);
	expect(prompt).toContain('$');
	for (const path of ['/blog/', '/blog/posts', '/blog/tags/Linux']) {
		await page.goto(path);
		const tabular = await page
			.locator('time')
			.first()
			.evaluate((el) => getComputedStyle(el).fontVariantNumeric);
		expect(tabular, path).toContain('tabular-nums');
	}
});

test('首页与列表页窄窗无横向溢出', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 812 });
	for (const path of ['/blog/', '/blog/posts', '/blog/tags/Linux']) {
		await page.goto(path);
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
		);
		expect(overflow, path).toBeLessThanOrEqual(1);
	}
});

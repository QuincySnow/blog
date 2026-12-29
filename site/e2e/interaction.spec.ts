import { expect, test } from '@playwright/test';

test.describe('搜索弹窗', () => {
	test('点击搜索按钮可打开弹窗', async ({ page }) => {
		await page.goto('/blog/');
		const overlay = page.locator('#search-overlay');
		await expect(overlay).toHaveAttribute('aria-hidden', 'true');
		await page.locator('#search-trigger').click();
		await expect(overlay).toHaveAttribute('aria-hidden', 'false');
		await expect(page.locator('#search-overlay-input')).toBeVisible();
	});

	test('弹窗内可输入并显示搜索框', async ({ page }) => {
		await page.goto('/blog/');
		await page.locator('#search-trigger').click();
		const input = page.locator('#search-overlay-input');
		await input.fill('zsh');
		await expect(input).toHaveValue('zsh');
	});

	test('按 Escape 可关闭弹窗', async ({ page }) => {
		await page.goto('/blog/');
		await page.locator('#search-trigger').click();
		await expect(page.locator('#search-overlay')).toHaveAttribute('aria-hidden', 'false');
		await page.keyboard.press('Escape');
		await expect(page.locator('#search-overlay')).toHaveAttribute('aria-hidden', 'true');
	});
});

test.describe('主题切换', () => {
	test('点击主题按钮后 data-theme 切换', async ({ page }) => {
		await page.goto('/blog/');
		const html = page.locator('html');
		const before = (await html.getAttribute('data-theme')) || 'light';
		await page.locator('.theme-toggle').click();
		await expect(html).toHaveAttribute('data-theme', before === 'dark' ? 'light' : 'dark');
	});
});

test.describe('语言切换', () => {
	test('点击语言按钮后 document lang 变化', async ({ page }) => {
		await page.goto('/blog/');
		const html = page.locator('html');
		const before = (await html.getAttribute('lang')) ?? '';
		await page.locator('.lang-toggle').click();
		await expect(html).not.toHaveAttribute('lang', before);
		const after = (await html.getAttribute('lang')) ?? '';
		expect(['zh-CN', 'en']).toContain(after);
	});

	test('切换语言后首页导航链接文案在中英文间变化', async ({ page }) => {
		await page.goto('/blog/');
		const firstLink = page.locator('nav .internal-links a').first();
		const before = (await firstLink.textContent())?.trim() ?? '';
		await page.locator('.lang-toggle').click();
		await expect
			.poll(async () => (await firstLink.textContent())?.trim() ?? '')
			.not.toBe(before);
		const after = (await firstLink.textContent())?.trim() ?? '';
		expect(new Set([before, after]).has('Home') || new Set([before, after]).has('首页')).toBe(true);
	});

	test('?lang=en 深連結套用英文並在切換後更新網址', async ({ page }) => {
		await page.goto('/blog/?lang=en');
		await expect(page).toHaveURL(/lang=en/);
		const html = page.locator('html');
		await expect(html).toHaveAttribute('lang', 'en');
		await expect(page.locator('nav .internal-links a').filter({ hasText: 'Home' }).first()).toBeVisible();
		await page.locator('.lang-toggle').click();
		await expect(html).toHaveAttribute('lang', 'zh-CN');
		await expect(page).toHaveURL(/lang=zh/);
	});

	test('文章页切换语言会跳到对应语言版本', async ({ page }) => {
		await page.goto('/blog/posts/en/2026-12-28-flatpak-bazaar-flatseal-guide-en/?lang=en');
		await expect(page).toHaveURL(/\/posts\/en\//);
		await page.locator('.lang-toggle').click();
		await expect(page).toHaveURL(
			/\/blog\/posts\/zh\/2026-12-28-flatpak-bazaar-flatseal-guide\/\?lang=zh$/,
		);
		await expect(page.locator('main h1')).toContainText('Flatpak 怎么装');
	});
});

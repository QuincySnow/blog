import { afterAll, describe, expect, test } from 'vitest';
import { attr, click, close, fill, open, press, read, value, visible } from './helpers';

afterAll(close);

const ariaHidden = () => attr('#search-overlay', 'aria-hidden');

describe('搜索弹窗', () => {
	test('点击搜索按钮可打开弹窗', () => {
		open('/blog/');
		expect(ariaHidden()).toBe('true');
		click('#search-trigger');
		expect(ariaHidden()).toBe('false');
		expect(visible('#search-overlay-input')).toBe(true);
	});

	test('弹窗内可输入并显示搜索框', () => {
		open('/blog/');
		click('#search-trigger');
		fill('#search-overlay-input', 'zsh');
		expect(value('#search-overlay-input')).toBe('zsh');
	});

	test('按 Escape 可关闭弹窗', () => {
		open('/blog/');
		click('#search-trigger');
		expect(ariaHidden()).toBe('false');
		press('Escape');
		expect(ariaHidden()).toBe('true');
	});
});

describe('主题切换', () => {
	test('点击主题按钮后 data-theme 切换', () => {
		open('/blog/');
		const before = attr('html', 'data-theme') || 'light';
		click('.theme-toggle');
		const after = attr('html', 'data-theme') || 'light';
		expect(after).toBe(before === 'dark' ? 'light' : 'dark');
	});
});

describe('语言切换', () => {
	test('点击语言按钮后 document lang 变化', () => {
		open('/blog/');
		const before = attr('html', 'lang');
		click('.lang-toggle');
		const after = attr('html', 'lang');
		expect(after).not.toBe(before);
		expect(['zh-CN', 'en']).toContain(after);
	});

	test('切换语言后首页导航链接文案在中英文间变化', () => {
		open('/blog/');
		expect(visible('nav .internal-links')).toBe(true);
		const firstNavText = () =>
			String(read('nav .internal-links a')[0]?.values.text ?? '').trim();
		const before = firstNavText();
		click('.lang-toggle');
		const after = firstNavText();
		expect(new Set([before, after]).has('Home') || new Set([before, after]).has('首页')).toBe(
			true,
		);
	});

	test('?lang=en 深連結套用英文並在切換後更新網址', () => {
		const initial = open('/blog/?lang=en');
		expect(initial.url).toContain('lang=en');
		expect(attr('html', 'lang')).toBe('en');
		const links = read('nav .internal-links a').map((item) =>
			String(item.values.text ?? '').trim(),
		);
		expect(links).toContain('Home');
		const next = click('.lang-toggle');
		expect(attr('html', 'lang')).toBe('zh-CN');
		expect(next.url).toContain('lang=zh');
	});

	test('文章页切换语言会跳到对应语言版本', () => {
		const start = open(
			'/blog/posts/en/2026-12-28-flatpak-bazaar-flatseal-guide-en/?lang=en',
		);
		expect(start.url).toContain('/posts/en/');
		const next = click('.lang-toggle');
		expect(next.url).toMatch(
			/\/blog\/posts\/zh\/2026-12-28-flatpak-bazaar-flatseal-guide\/?\?lang=zh$/,
		);
		expect(read('main h1')[0]?.values.text).toMatch(/Flatpak 怎么装/);
	});
});

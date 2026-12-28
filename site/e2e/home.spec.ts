import { expect, test, afterAll } from 'vitest';
import { close, open, read, text, visible } from './helpers';

afterAll(close);

test('博客首页可访问且标题正确', () => {
	const page = open('/blog/');
	expect(page.title).toMatch(/QuincySnow/);
});

test('博客首页包含导航链接', () => {
	open('/blog/');
	const links = read('nav .internal-links a').map((item) =>
		String(item.values.text ?? '').trim(),
	);
	expect(links).toHaveLength(4);
	for (const name of [/Home|首页/, /Articles|文章/, /Tags|标签/, /About|关于/]) {
		expect(links.some((link) => name.test(link))).toBe(true);
	}
});

test('首页导航链接带 base 前缀', () => {
	open('/blog/');
	const links = read('nav .internal-links a', [
		{ key: 'text', read: 'text' },
		{ key: 'href', read: 'attribute', attribute: 'href' },
	]);
	const about = links.find((item) => /About|关于/.test(String(item.values.text ?? '')));
	expect(about?.values.href).toMatch(/\/blog\/about/);
});

test('主题切换与语言切换按钮存在', () => {
	open('/blog/');
	expect(visible('.theme-toggle')).toBe(true);
	expect(visible('.lang-toggle')).toBe(true);
});

test('文章列表页可访问', () => {
	const page = open('/blog/posts');
	expect(page.url).toMatch(/\/blog\/posts\/?$/);
	expect(page.title).toMatch(/QuincySnow|文章|Articles/);
});

import { expect, test, afterAll } from 'vitest';
import { close, open, text, visible } from './helpers';

afterAll(close);

test('关于页可访问且标题正确', () => {
	const page = open('/blog/about');
	expect(page.url).toMatch(/\/blog\/about\/?/);
	expect(page.title).toMatch(/QuincySnow|关于/);
});

test('关于页包含作品集标题', () => {
	open('/blog/about');
	expect(text('main')).toMatch(/Open source projects|开源作品集/);
});

test('关于页包含 GitHub 链接', () => {
	open('/blog/about');
	expect(visible('main a[href*="github.com"]')).toBe(true);
});

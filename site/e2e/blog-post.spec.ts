import { expect, test, afterAll } from 'vitest';
import { click, close, open, text, visible } from './helpers';

const postUrl = '/blog/posts/zh/2025-03-01-zsh/';

afterAll(close);

test('文章详情页可访问且含标题', () => {
	const page = open(postUrl);
	expect(page.url).toMatch(/posts\/zh\/2025-03-01-zsh/);
	expect(page.title).toMatch(/QuincySnow|zsh/);
	expect(visible('main h1')).toBe(true);
	expect(text('main h1')).toMatch(/zsh|Zsh/);
});

test('文章页有目录或正文', () => {
	open(postUrl);
	expect(visible('main .prose-content')).toBe(true);
});

test('文章页可返回博客列表', () => {
	open(postUrl);
	const page = click('nav .internal-links a[href="/blog/posts"]');
	expect(page.url).toMatch(/\/blog\/posts\/?$/);
});

import { expect, test, afterAll } from 'vitest';
import { close, open, text, visible } from './helpers';

afterAll(close);

test('标签列表页可访问', () => {
	const page = open('/blog/tags');
	expect(page.url).toMatch(/\/blog\/tags\/?$/);
	expect(page.title).toMatch(/QuincySnow|标签|Tags/);
});

test('标签页有标签标题', () => {
	open('/blog/tags');
	expect(visible('main h1')).toBe(true);
	expect(text('main h1')).toMatch(/标签|Tags/);
});

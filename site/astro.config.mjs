// @ts-check

import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import pagefind from 'astro-pagefind';
import { defineConfig } from 'astro/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import rehypeCallouts from 'rehype-callouts';
import rehypeExternalLinks from 'rehype-external-links';
import sharp from 'sharp';

const PUBLIC_DIR = fileURLToPath(new URL('./public', import.meta.url));
const BASE_PATH = '/blog';

// 给本地 public 图片补 width/height 防 CLS；读不到尺寸时保持原样，不阻断构建
function rehypeImageDimensions() {
	const cache = new Map();
	const readSize = (file) => {
		if (!cache.has(file)) {
			cache.set(
				file,
				sharp(file)
					.metadata()
					.then(({ width, height }) => ({ width, height }))
					.catch(() => null),
			);
		}
		return cache.get(file);
	};
	return async (tree) => {
		const images = [];
		const walk = (node) => {
			if (node.type === 'element' && node.tagName === 'img') images.push(node);
			if (node.children) node.children.forEach(walk);
		};
		walk(tree);
		await Promise.all(
			images.map(async (node) => {
				const src = node.properties?.src;
				if (typeof src !== 'string' || !src.startsWith(`${BASE_PATH}/`)) return;
				if (node.properties.width && node.properties.height) return;
				let pathname = src.slice(BASE_PATH.length).split(/[?#]/)[0];
				try {
					pathname = decodeURIComponent(pathname);
				} catch {}
				const file = path.resolve(PUBLIC_DIR, `.${pathname}`);
				if (!file.startsWith(PUBLIC_DIR + path.sep)) return;
				const size = await readSize(file);
				if (!size?.width || !size?.height) return;
				node.properties.width = size.width;
				node.properties.height = size.height;
			}),
		);
	};
}

function rehypeTableWrapper() {
	return (tree) => {
		const walk = (node) => {
			if (!node.children) return;
			node.children = node.children.map((child) => {
				if (child.type === 'element' && child.tagName === 'table') {
					return {
						type: 'element',
						tagName: 'div',
						properties: { className: ['table-scroll'] },
						children: [child],
					};
				}
				walk(child);
				return child;
			});
		};
		walk(tree);
	};
}

// https://astro.build/config
export default defineConfig({
	site: 'https://quincysnow.github.io',
	base: '/blog',
	compressHTML: true,
	integrations: [mdx(), sitemap(), pagefind()],
	markdown: {
		processor: unified({
			rehypePlugins: [
				rehypeCallouts,
				[rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
				rehypeTableWrapper,
				rehypeImageDimensions,
			],
		}),
	},
	vite: {
		plugins: [tailwindcss()],
	},
});

import { readdir, readFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const siteRoot = fileURLToPath(new URL('..', import.meta.url));
const contentRoot = join(siteRoot, 'src', 'content', 'blog');
const outRoot = join(siteRoot, 'public', 'og');

const WIDTH = 1200;
const HEIGHT = 630;
const PAD = 80;
const TITLE_SIZE = 62;
const LINE_HEIGHT = 80;
const MAX_LINES = 3;
const MAX_UNITS = 16;

function unitWidth(ch) {
	const code = ch.codePointAt(0) ?? 0;
	const wide =
		code >= 0x1100 &&
		(code <= 0x115f ||
			code === 0x2329 ||
			code === 0x232a ||
			(code >= 0x2e80 && code <= 0xa4cf && code !== 0x303f) ||
			(code >= 0xac00 && code <= 0xd7a3) ||
			(code >= 0xf900 && code <= 0xfaff) ||
			(code >= 0xfe30 && code <= 0xfe6f) ||
			(code >= 0xff00 && code <= 0xff60) ||
			(code >= 0xffe0 && code <= 0xffe6));
	return wide ? 1 : 0.55;
}

function wrapTitle(title) {
	const lines = [];
	let line = '';
	let used = 0;
	for (const ch of title) {
		if (ch === '\n') {
			lines.push(line.trimEnd());
			line = '';
			used = 0;
			continue;
		}
		const w = unitWidth(ch);
		if (used + w > MAX_UNITS && line.trim()) {
			lines.push(line.trimEnd());
			line = '';
			used = 0;
			if (ch === ' ') continue;
		}
		line += ch;
		used += w;
	}
	if (line.trim()) lines.push(line.trimEnd());
	if (lines.length > MAX_LINES) {
		const kept = lines.slice(0, MAX_LINES);
		kept[MAX_LINES - 1] = kept[MAX_LINES - 1].replace(/[\s,，.。:：;；-]+$/, '') + '…';
		return kept;
	}
	return lines;
}

function escapeXml(value) {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function frontmatterValue(front, key) {
	const match = front.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
	if (!match) return null;
	let value = match[1].trim();
	if (
		(value.startsWith('"') && value.endsWith('"')) ||
		(value.startsWith("'") && value.endsWith("'"))
	) {
		value = value.slice(1, -1);
	}
	return value.replace(/\\"/g, '"');
}

function cardSvg({ title, date, lang }) {
	const lines = wrapTitle(title);
	const langLabel = lang === 'en' ? 'EN' : '中文';
	const titleEls = lines
		.map(
			(line, index) =>
				`<text x="${PAD}" y="${252 + index * LINE_HEIGHT}" font-family="'Noto Sans CJK SC','Microsoft YaHei','PingFang SC',sans-serif" font-size="${TITLE_SIZE}" font-weight="700" fill="#f2f4fa">${escapeXml(line)}</text>`,
		)
		.join('');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
	<rect width="${WIDTH}" height="${HEIGHT}" fill="#16181d"/>
	<rect x="0" y="0" width="${WIDTH}" height="6" fill="#8b9bff"/>
	<text x="${PAD}" y="112" font-family="Atkinson, Arial, sans-serif" font-size="30" font-weight="700" fill="#8b9bff">QuincySnow</text>
	<rect x="${PAD}" y="148" width="72" height="6" rx="3" fill="#8b9bff"/>
	${titleEls}
	<text x="${PAD}" y="548" font-family="Atkinson, Arial, sans-serif" font-size="28" fill="#a8b0c2">${date}</text>
	<text x="${WIDTH - PAD}" y="548" text-anchor="end" font-family="'Noto Sans CJK SC','Microsoft YaHei','PingFang SC',sans-serif" font-size="26" fill="#a8b0c2">${langLabel}</text>
</svg>`;
}

await rm(outRoot, { recursive: true, force: true });
await mkdir(outRoot, { recursive: true });

let count = 0;
for (const lang of ['zh', 'en']) {
	const dir = join(contentRoot, lang);
	const files = (await readdir(dir)).filter((name) => name.endsWith('.md'));
	for (const file of files) {
		const raw = await readFile(join(dir, file), 'utf8');
		const front = (raw.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1];
		if (!front) continue;
		if (frontmatterValue(front, 'draft') === 'true') continue;
		const title = frontmatterValue(front, 'title');
		if (!title) continue;
		const pub = frontmatterValue(front, 'pubDatetime') || '';
		const date = pub.slice(0, 10);

		const png = await sharp(Buffer.from(cardSvg({ title, date, lang }))).png().toBuffer();
		const outDir = join(outRoot, lang);
		await mkdir(outDir, { recursive: true });
		await writeFile(join(outDir, file.replace(/\.md$/, '.png')), png);
		count += 1;
	}
}

console.log(`Generated ${count} OG cards in site/public/og`);

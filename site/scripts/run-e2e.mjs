import { spawnSync } from 'node:child_process';

const url = 'http://localhost:4323/blog/';

function run(args) {
	const result = spawnSync('bun', args, { stdio: 'inherit' });
	return result.status ?? 1;
}

async function isRunning() {
	try {
		const response = await fetch(url);
		return response.ok;
	} catch {
		return false;
	}
}

const wasRunning = await isRunning();
if (!wasRunning) {
	if (run(['run', 'preview', '--', '--port', '4323']) !== 0) process.exit(1);
	for (let i = 0; i < 50 && !(await isRunning()); i++) {
		await new Promise((resolve) => setTimeout(resolve, 200));
	}
}

const status = run(['run', 'test:e2e:run']);

if (!wasRunning) {
	run(['x', 'astro', 'preview', 'stop']);
}
process.exit(status);

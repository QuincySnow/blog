import { execFileSync } from 'node:child_process';

export const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:4323';
const scope = 'blog-e2e';

let session = '';
let context = '';
let observation = '';

export type State = {
	session_id: string;
	context_id: string;
	observation_id: string;
	url: string;
	title: string;
};

export type Field = {
	key: string;
	read: 'text' | 'attribute' | 'value' | 'checked' | 'exists';
	attribute?: string;
};

export type Item = {
	ref?: string;
	values: Record<string, string | boolean | null>;
};

function run(args: string[]): string {
	try {
		return execFileSync('bsk', args, { encoding: 'utf8', timeout: 45000 });
	} catch (error) {
		const err = error as { stdout?: string; stderr?: string; message: string };
		throw new Error(`bsk ${args[0]} failed: ${err.stdout || err.stderr || err.message}`);
	}
}

function json<T>(args: string[]): T {
	const out = run(args);
	try {
		return JSON.parse(out) as T;
	} catch {
		throw new Error(`bsk ${args[0]} returned non-JSON: ${out.slice(0, 500)}`);
	}
}

function remember(state: State) {
	session = state.session_id;
	context = state.context_id;
	observation = state.observation_id;
}

export function open(path: string): State {
	// Background Agent Window clicks fail with input_not_ready on long pages.
	const args = ['open', baseUrl + path, '--focus', '--json'];
	if (session) {
		args.push('--session', session);
	} else {
		try {
			run(['close', '--scope', scope, '--json']);
		} catch {}
		args.push('--scope', scope);
	}
	const state = json<State>(args);
	remember(state);
	return state;
}

export function sync(): State {
	const state = json<State>(['sync', '--session', session, '--json']);
	remember(state);
	return state;
}

function act(command: string, args: string[], needsObservation = false): State {
	const commandArgs = [command, ...args, '--session', session, '--context', context];
	if (needsObservation) commandArgs.push('--observation', observation);
	commandArgs.push('--json');
	run(commandArgs);
	return sync();
}

export function click(selector: string): State {
	return act('click', [selector]);
}

export function fill(selector: string, value: string): State {
	return act('fill', [selector, value]);
}

export function press(key: string): State {
	return act('press', [key], true);
}

export function read(
	selector: string,
	fields: Field[] = [{ key: 'text', read: 'text' }],
): Item[] {
	const result = json<{ items?: Item[] }>([
		'read',
		'--selector',
		selector,
		'--fields-json',
		JSON.stringify(fields),
		'--session',
		session,
		'--json',
	]);
	return result.items ?? [];
}

export function text(selector: string): string {
	return read(selector)
		.map((item) => item.values.text ?? '')
		.join('\n');
}

export function attr(selector: string, attribute: string): string {
	const items = read(selector, [{ key: 'value', read: 'attribute', attribute }]);
	return String(items[0]?.values.value ?? '');
}

export function value(selector: string): string {
	const items = read(selector, [{ key: 'value', read: 'value' }]);
	return String(items[0]?.values.value ?? '');
}

export function visible(selector: string): boolean {
	const result = json<{ satisfied?: boolean }>([
		'wait-for-element',
		selector,
		'--state',
		'visible',
		'--timeout',
		'5s',
		'--session',
		session,
		'--json',
	]);
	return result.satisfied === true;
}

export function close() {
	if (!session) return;
	try {
		run(['close', '--session', session, '--json']);
	} catch {}
	session = '';
	context = '';
	observation = '';
}

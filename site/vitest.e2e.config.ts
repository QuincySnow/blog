/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		include: ['e2e/**/*.spec.ts'],
		environment: 'node',
		fileParallelism: false,
		testTimeout: 30000,
		hookTimeout: 30000,
	},
});

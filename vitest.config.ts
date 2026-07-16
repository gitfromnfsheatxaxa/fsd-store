import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: {
        // Resolves the `@/*` alias from tsconfig natively (Vite 7+), so tests import modules by
        // the same specifier the app uses rather than a parallel set of relative paths that rot
        // on the first move. Supersedes the vite-tsconfig-paths plugin.
        tsconfigPaths: true,
    },
    test: {
        environment: 'node',
        include: ['src/**/*.test.ts'],
    },
});

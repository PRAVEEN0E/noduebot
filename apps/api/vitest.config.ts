import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    testTimeout: 60_000,
    hookTimeout: 60_000,
    // The recommendation suite deliberately writes real logs via the
    // pipeline under test; keep it explicit and sequential.
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
    },
  },
});
